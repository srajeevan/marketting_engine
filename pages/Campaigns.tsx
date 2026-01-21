import React, { useState, useEffect } from 'react';
import { Project, ContentPillar, ProductBrief, ScheduledPost, AutomationSettings, MediaAsset, NarrativeStyle } from '../types';
import { db } from '../services/supabase';
import { extractProductIntel, generateStrategyFromDNA, generateCampaignSchedule } from '../services/gemini';
import { generateMemeUrl } from '../services/memeService';

interface CampaignsProps {
  brief: ProductBrief;
  setBrief: (b: ProductBrief) => void;
  setPillars: (p: ContentPillar[]) => void;
  addPosts: (posts: ScheduledPost[]) => void;
  onProjectSwitch: (p: Project) => void;
  queue: ScheduledPost[];
  automationSettings: AutomationSettings;
}

const Campaigns: React.FC<CampaignsProps> = ({ brief, setBrief, setPillars, addPosts, onProjectSwitch, queue, automationSettings }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // New Campaign Form State
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('new');

  // New Project Fields
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectUrl, setNewProjectUrl] = useState('');
  const [isBuildInPublic, setIsBuildInPublic] = useState(false);
  const [manualContext, setManualContext] = useState('');

  // Campaign Settings
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState(7);
  const [narrativeStyle, setNarrativeStyle] = useState<NarrativeStyle>('BUILDER');
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Asset Bank State
  const [newAssetUrl, setNewAssetUrl] = useState('');
  const [newAssetDesc, setNewAssetDesc] = useState('');
  const [newProjectAssets, setNewProjectAssets] = useState<MediaAsset[]>([]);

  const activeProjectForModal = projects.find(p => p.id === selectedProjectId);

  const handleAddAsset = async () => {
    if (!newAssetUrl || !newAssetDesc) return;

    const newAsset: MediaAsset = {
      id: Math.random().toString(36).substr(2, 9),
      url: newAssetUrl,
      description: newAssetDesc,
      type: 'IMAGE'
    };

    if (selectedProjectId === 'new') {
      setNewProjectAssets(prev => [...prev, newAsset]);
      setNewAssetUrl('');
      setNewAssetDesc('');
      return;
    }

    if (!activeProjectForModal) return;

    const updatedAssets = [...(activeProjectForModal.assets || []), newAsset];

    // update local state
    setProjects(prev => prev.map(p => p.id === selectedProjectId ? { ...p, assets: updatedAssets } : p));

    // save to db
    await db.updateProjectAssets(activeProjectForModal.id, updatedAssets);

    setNewAssetUrl('');
    setNewAssetDesc('');
  };

  // Group queue items into "Campaigns"
  const activeCampaigns = React.useMemo(() => {
    // Only look at campaign posts
    const campaignPosts = queue.filter(p => p.isCampaign);

    // Group by generatedAt timestamp (approximate groupings)
    const campaigns: Record<string, ScheduledPost[]> = {};

    campaignPosts.forEach(post => {
      // Use generatedAt as key, or fallback to 'unknown'
      const key = post.generatedAt || 'manual_campaign';
      if (!campaigns[key]) campaigns[key] = [];
      campaigns[key].push(post);
    });

    return Object.entries(campaigns)
      .map(([id, posts]) => ({
        id,
        posts: posts.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()),
        createdAt: posts[0].generatedAt ? new Date(posts[0].generatedAt) : new Date(),
        status: posts.every(p => p.status === 'SENT') ? 'COMPLETED' : 'ACTIVE',
        progress: Math.round((posts.filter(p => p.status === 'SENT').length / posts.length) * 100)
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [queue]);

  useEffect(() => {
    if (showModal) {
      loadProjects();
    }
  }, [showModal]);

  // ... (rest of functions) ...

  const loadProjects = async () => {
    try {
      const data = await db.getProjects();
      setProjects(data);
      if (data.length > 0) setSelectedProjectId(data[0].id);
      else setSelectedProjectId('new');
    } catch (e) {
      console.error(e);
    }
  };

  const addLog = (msg: string) => setLogs(p => [...p, msg]);

  const handleCreate = async () => {
    setIsGenerating(true);
    setLogs(['Initializing Campaign Sequence...']);
    setError(null);

    try {
      let currentBrief = brief;
      let projectId = selectedProjectId;
      let activeProjObj: Project | undefined;

      // 1. Handle New Project Creation
      if (selectedProjectId === 'new') {
        let newBrief: ProductBrief;

        if (isBuildInPublic) {
          addLog('Creating Build-in-Public Node...');
          newBrief = {
            name: newProjectName || 'Untitled Project',
            url: '',
            valueProp: manualContext || 'Building a new product in public.',
            painPoints: ['Unknown Audience', 'Technical Challenges', 'Growth'],
            personas: ['Indie Hackers', 'Developers', 'Early Adopters'],
            features: ['Building in Public', 'Devlog', 'Progress Updates']
          };
        } else {
          addLog(`Extracting DNA from ${newProjectUrl}...`);
          if (!newProjectUrl) throw new Error("URL is required for Growth Mode");

          // Extract Intel
          try {
            const { brief: extracted } = await extractProductIntel(newProjectUrl);
            newBrief = extracted;
            newBrief.url = newProjectUrl;
          } catch (err: any) {
            throw new Error(`Extraction Failed: ${err.message}. Try Build-in-Public mode instead.`);
          }
        }

        // Save to DB
        addLog('Committing Node to Database...');
        const project = await db.createProject(newBrief.name, newBrief.url || '', newBrief);
        projectId = project.id;

        // Save Assets for New Project
        if (newProjectAssets.length > 0) {
          addLog(`linking ${newProjectAssets.length} assets...`);
          await db.updateProjectAssets(projectId, newProjectAssets);
          project.assets = newProjectAssets; // Update local ref
        }

        activeProjObj = project;
        currentBrief = newBrief;
        addLog('Node Initialized & Linked.');
      } else {
        // Using Existing Project
        const proj = projects.find(p => p.id === selectedProjectId);
        if (proj) {
          projectId = proj.id;
          activeProjObj = proj;
          currentBrief = proj.brief;
          addLog(`Using DNA from Node: ${proj.name}`);
        } else {
          throw new Error("Selected project not found.");
        }
      }

      // 2. Generate Strategy
      addLog('Synthesizing Strategy Pillars...');
      const newPillars = await generateStrategyFromDNA(currentBrief);

      // Persist Pillars to DB immediately
      await db.updateProjectPillars(projectId, newPillars);
      setPillars(newPillars);

      // 3. Generate Schedule
      addLog(`Generating ${duration}-Day Content Matrix...`);
      const cadenceMap: Record<string, number> = { 'LOW': 1, 'STANDARD': 2, 'HIGH': 3 };
      const postsPerDay = cadenceMap[automationSettings.globalCadence] || 2;

      const projectAssets = selectedProjectId === 'new' ? newProjectAssets : (activeProjectForModal?.assets || []);
      addLog(`Injecting ${projectAssets.length} Assets from Bank...`);
      addLog(`Applying Narrative Style: ${narrativeStyle}`);
      const schedule = await generateCampaignSchedule(currentBrief, newPillars, duration, postsPerDay, projectAssets, narrativeStyle);

      // 4. Save to Queue DIRECTLY (Bypassing App state for reliability)
      addLog('Writing to Content Queue...');
      // Process posts for Assets and Memes
      const processedPosts = await Promise.all(schedule.map(async (post) => {
        let finalPost = { ...post, project_id: projectId };

        // Handle MEME auto-generation
        if (finalPost.format === 'MEME') {
          try {
            const json = JSON.parse(finalPost.content);
            if (json.templateId && json.top !== undefined && json.bottom !== undefined) {
              finalPost.imageUrl = generateMemeUrl(json.templateId, json.top, json.bottom);
              finalPost.content = json.caption || finalPost.content; // Use caption or fallback (though fallback is the JSON string which is bad)
              if (!json.caption) finalPost.content = " Meme Incoming... "; // fallback caption
            }
          } catch (e) {
            console.warn("Retaining raw content for malformed Meme JSON");
          }
        }

        // Handle Selected Assets from Library
        if (finalPost.metadata?.selectedAssetUrl) {
          finalPost.imageUrl = finalPost.metadata.selectedAssetUrl as string;
        }

        // Feature: Append Hashtags to Content explicitly for visibility
        if (finalPost.metadata?.hashtags && Array.isArray(finalPost.metadata.hashtags) && finalPost.metadata.hashtags.length > 0) {
          const tags = finalPost.metadata.hashtags.map(t => t.startsWith('#') ? t : `#${t}`).join(' ');
          // Only append if not already in content to avoid dupes
          if (!finalPost.content.includes(tags)) {
            finalPost.content = `${finalPost.content}\n\n${tags}`;
          }
        }

        return finalPost;
      }));

      for (const post of processedPosts) {
        await db.savePost(post);
      }

      addLog('SUCCESS: Campaign Deployed.');

      // 5. Final Switch
      setTimeout(() => {
        if (activeProjObj) {
          onProjectSwitch(activeProjObj);
        }
        setShowModal(false);
        setIsGenerating(false);
        setLogs([]);
      }, 1000);

    } catch (error: any) {
      console.error(error);
      setError(error.message);
      addLog(`CRITICAL FAIL: ${error.message}`);
      // Do NOT set isGenerating to false immediately so user can see error
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto custom-scrollbar">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black italic uppercase text-white tracking-tighter">Active Campaigns</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
            Manage Autonomous Content Cycles
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary text-background-dark px-6 py-3 rounded-xl font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,255,85,0.3)]"
        >
          <span className="material-symbols-outlined">add</span> New Campaign
        </button>
      </header>

      {/* Campaign List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeCampaigns.map(camp => (
          <div key={camp.id} className="bg-surface border border-border p-6 rounded-2xl group hover:border-primary/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded border ${camp.status === 'COMPLETED' ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-primary text-background-dark border-primary'
                }`}>
                {camp.status}
              </span>
              <span className="text-xs font-mono text-slate-500">
                {camp.createdAt.toLocaleDateString()}
              </span>
            </div>

            <h3 className="text-xl font-black italic uppercase text-white mb-2">
              {camp.posts.length} Post Sequence
            </h3>

            <p className="text-xs text-slate-500 mb-6 font-mono">
              Platforms: {Array.from(new Set(camp.posts.map(p => p.platform))).join(', ')}
            </p>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] items-end">
                <span className="font-bold text-white uppercase tracking-widest">Progress</span>
                <span className="font-mono text-primary">{camp.progress}%</span>
              </div>
              <div className="h-1 bg-background-dark rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${camp.progress}%` }}></div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/5 flex gap-2">
              <button onClick={() => window.location.hash = '#queue'} className="flex-1 bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-2 rounded-lg uppercase tracking-widest transition-colors">
                View Queue
              </button>
            </div>
          </div>
        ))}

        {activeCampaigns.length === 0 && (
          <div className="bg-surface border border-border p-6 rounded-2xl opacity-50 border-dashed flex items-center justify-center min-h-[200px]">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">No Active Campaigns History</p>
          </div>
        )}
      </div>

      {/* NEW CAMPAIGN MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-8 border-b border-border flex justify-between items-start bg-background-dark/50 sticky top-0 backdrop-blur-md z-10">
              <div>
                <h2 className="text-2xl font-black italic uppercase text-white tracking-tighter">Initialize Campaign</h2>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Select Target Node & Configuration</p>
              </div>
              <button onClick={() => !isGenerating && setShowModal(false)} className="text-slate-500 hover:text-white transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 space-y-8">
              {/* 1. Project Selection */}
              <div className="space-y-4">
                <label className="text-xs font-black text-primary uppercase tracking-widest">Target Product (Node)</label>
                <select
                  className="w-full bg-background-dark border border-border p-4 rounded-xl text-white outline-none focus:border-primary font-mono text-sm appearance-none"
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  disabled={isGenerating}
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.url || 'No URL'})</option>
                  ))}
                  <option value="new">+ Initialize New Product Node</option>
                </select>
              </div>

              {/* 2. New Project Inputs */}
              {selectedProjectId === 'new' && (
                <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">New Node Setup</h3>
                    <button
                      onClick={() => setIsBuildInPublic(!isBuildInPublic)}
                      className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${isBuildInPublic ? 'bg-primary text-background-dark border-primary' : 'text-slate-400 border-border hover:text-white'}`}
                      disabled={isGenerating}
                    >
                      {isBuildInPublic ? 'Mode: Build-in-Public' : 'Mode: Growth (URL)'}
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <input
                        type="text"
                        placeholder="Product Name"
                        className="w-full bg-background-dark border border-border p-3 rounded-xl text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-slate-600 font-mono"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        disabled={isGenerating}
                      />
                    </div>

                    {isBuildInPublic ? (
                      <textarea
                        placeholder="Describe what you are building, your tech stack, and current challenges (Context for AI)..."
                        className="w-full bg-background-dark border border-border p-3 rounded-xl text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-slate-600 font-mono h-32 resize-none"
                        value={manualContext}
                        onChange={(e) => setManualContext(e.target.value)}
                        disabled={isGenerating}
                      />
                    ) : (
                      <input
                        type="url"
                        placeholder="https://product-url.com"
                        className="w-full bg-background-dark border border-border p-3 rounded-xl text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-slate-600 font-mono"
                        value={newProjectUrl}
                        onChange={(e) => setNewProjectUrl(e.target.value)}
                        disabled={isGenerating}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* 3. Media Assets (For both New and Existing) */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h3 className="text-xs font-black text-primary uppercase tracking-widest">Media Bank (Assets)</h3>
                <div className="bg-background-dark border border-border rounded-xl p-4 space-y-4">
                  {/* List */}
                  <div className="space-y-2">
                    {(selectedProjectId === 'new' ? (newProjectAssets || []) : (activeProjectForModal?.assets || [])).length === 0 && (
                      <p className="text-[10px] text-slate-500 italic">No assets linked yet.</p>
                    )}
                    {(selectedProjectId === 'new' ? (newProjectAssets || []) : (activeProjectForModal?.assets || [])).map((asset, i) => (
                      <div key={asset.id} className="flex items-center gap-3 bg-white/5 p-2 rounded-lg">
                        <img src={asset.url} className="size-8 rounded object-cover bg-slate-800" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate">{asset.description}</p>
                          <p className="text-[9px] text-slate-500 font-mono truncate">{asset.url}</p>
                        </div>
                        <span className="text-[9px] text-primary border border-primary/20 px-1 rounded uppercase">{asset.type}</span>
                      </div>
                    ))}
                  </div>

                  {/* Add New */}
                  <div className="flex gap-2 items-end">
                    <div className="flex-1 space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Image URL</label>
                      <input
                        className="w-full bg-white/5 border border-border rounded p-2 text-xs text-white outline-none focus:border-primary"
                        placeholder="https://..."
                        value={newAssetUrl}
                        onChange={e => setNewAssetUrl(e.target.value)}
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Description (Context)</label>
                      <input
                        className="w-full bg-white/5 border border-border rounded p-2 text-xs text-white outline-none focus:border-primary"
                        placeholder="e.g. Dashboard Dark Mode"
                        value={newAssetDesc}
                        onChange={e => setNewAssetDesc(e.target.value)}
                      />
                    </div>
                    <button
                      onClick={handleAddAsset}
                      disabled={!newAssetUrl || !newAssetDesc}
                      className="bg-primary text-background-dark py-2 px-4 rounded font-black text-xs uppercase tracking-widest hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Campaign Inputs */}
              <div className="space-y-4 border-t border-border pt-8">
                <h3 className="text-xs font-black text-primary uppercase tracking-widest">Campaign Parameters</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2">Duration</label>
                    <div className="flex bg-background-dark rounded-xl border border-border p-1">
                      {[7, 15, 30].map(d => (
                        <button
                          key={d}
                          onClick={() => setDuration(d)}
                          className={`flex-1 text-xs font-bold py-2 rounded-lg transition-all ${duration === d ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}
                          disabled={isGenerating}
                        >
                          {d} Days
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2">Topic / Focus</label>
                    <input
                      type="text"
                      placeholder="e.g. Launch Week, Features"
                      className="w-full bg-background-dark border border-border p-3 rounded-xl text-white text-xs outline-none focus:border-primary font-mono"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      disabled={isGenerating}
                    />
                  </div>
                </div>

                {/* Style Selector */}
                <div className="mt-4">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2">Narrative Style (Voice)</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setNarrativeStyle('PHILOSOPHER')}
                      className={`p-4 rounded-xl border text-left transition-all ${narrativeStyle === 'PHILOSOPHER' ? 'bg-primary/10 border-primary' : 'bg-background-dark border-border hover:border-white/20'}`}
                      disabled={isGenerating}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-sm">psychology</span>
                        <span className={`text-xs font-black uppercase ${narrativeStyle === 'PHILOSOPHER' ? 'text-primary' : 'text-white'}`}>Philosopher</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed">Thought Leadership. High-level concepts. "Why" focused.</p>
                    </button>

                    <button
                      onClick={() => setNarrativeStyle('BUILDER')}
                      className={`p-4 rounded-xl border text-left transition-all ${narrativeStyle === 'BUILDER' ? 'bg-primary/10 border-primary' : 'bg-background-dark border-border hover:border-white/20'}`}
                      disabled={isGenerating}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-sm">construction</span>
                        <span className={`text-xs font-black uppercase ${narrativeStyle === 'BUILDER' ? 'text-primary' : 'text-white'}`}>Builder</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed">Origin Stories. Transparency. "Process" focused.</p>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-8 border-t border-border bg-background-dark/50 sticky bottom-0 backdrop-blur-md">
              {isGenerating || error ? (
                <div className="font-mono text-xs space-y-2">
                  {logs.map((log, i) => (
                    <div key={i} className={`${log.includes('FAIL') ? 'text-red-500 font-bold' : 'text-primary'}`}>{log}</div>
                  ))}
                  {!error && (
                    <div className="h-1 bg-primary/20 rounded-full overflow-hidden mt-4">
                      <div className="h-full bg-primary animate-[shimmer_1s_infinite] w-full origin-left"></div>
                    </div>
                  )}
                  {error && (
                    <div className="mt-4">
                      <button
                        onClick={() => setIsGenerating(false)}
                        className="text-white bg-slate-700 px-4 py-2 rounded-lg text-xs font-bold uppercase"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-4">
                  <button onClick={() => setShowModal(false)} className="flex-1 text-slate-500 font-bold uppercase tracking-widest hover:text-white text-sm">Cancel</button>
                  <button
                    onClick={handleCreate}
                    className="flex-[2] bg-primary text-background-dark py-4 rounded-xl font-black uppercase tracking-widest hover:brightness-110 shadow-[0_0_20px_rgba(0,255,85,0.3)] transition-all"
                  >
                    Launch Sequence
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Campaigns;
