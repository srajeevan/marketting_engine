import React, { useState, useMemo, useEffect } from 'react';
import { generateMemeCaption, generateMemeImage, generateMemeConceptWithTemplate } from '../services/gemini';
import { fetchRemoteMemeTemplates, generateMemeUrl, RemoteMemeTemplate } from '../services/memeService';
import { ProductBrief, ScheduledPost } from '../types';

interface MemeProps {
  brief: ProductBrief;
  addPost: (p: ScheduledPost) => void;
}

const MemeEngine: React.FC<MemeProps> = ({ brief, addPost }) => {
  const [activeTab, setActiveTab] = useState<'LIBRARY' | 'SYNTHETIC' | 'CUSTOM'>('LIBRARY');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [templates, setTemplates] = useState<RemoteMemeTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('doge');
  const [topic, setTopic] = useState('');
  const [captions, setCaptions] = useState({ top: 'Indie Builder', bottom: 'Writing Specs' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [syntheticImage, setSyntheticImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchRemoteMemeTemplates()
      .then(rawTemplates => {
        // Dedup by ID
        const unique = Array.from(new Map(rawTemplates.map(t => [t.id, t])).values());
        setTemplates(unique);
      })
      .catch(console.error);
  }, []);

  const filteredTemplates = useMemo(() => {
    return templates.filter(t =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [templates, searchQuery]);

  const previewUrl = useMemo(() => {
    if (activeTab === 'SYNTHETIC' && syntheticImage) return syntheticImage;
    if (activeTab === 'CUSTOM' && customImageUrl) return generateMemeUrl('custom', captions.top, captions.bottom, customImageUrl);
    return generateMemeUrl(selectedTemplateId, captions.top, captions.bottom);
  }, [selectedTemplateId, captions, activeTab, syntheticImage, customImageUrl]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      if (activeTab === 'LIBRARY') {
        const templateIds = templates.map(t => t.id);
        const concept = await generateMemeConceptWithTemplate(brief, templateIds);

        setSelectedTemplateId(concept.templateId);
        setCaptions({ top: concept.top, bottom: concept.bottom });
        setTopic("Product Vibe"); // Reset topic as it was auto-determined
      } else {
        // Synthetic Image Mode
        const caps = await generateMemeCaption(brief, topic || "Building in Public");
        setCaptions(caps);
        const img = await generateMemeImage(topic || brief.name + " development");
        if (img) setSyntheticImage(img);
      }
    } catch (e) {
      console.error("Failed to generate meme:", e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddToQueue = () => {
    const post: ScheduledPost = {
      id: Math.random().toString(36).substr(2, 9),
      platform: 'X',
      content: `${captions.top}\n\n---\n\n${captions.bottom}\n\n#${brief.name.replace(/\s+/g, '')} #indiehacking #marketing`,
      time: new Date().toISOString(),
      status: 'READY',
      imageUrl: previewUrl
    };
    addPost(post);
    window.location.hash = '#queue';
  };

  return (
    <div className="flex h-full overflow-hidden bg-background-dark">
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="p-8 border-b border-white/5 bg-surface/30 backdrop-blur-md flex flex-wrap justify-between items-center gap-6">
          <div className="space-y-1">
            <h2 className="text-white text-3xl font-black italic tracking-tighter uppercase">Meme Factory</h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Programmable Culture via memegen.link</p>
          </div>

          <div className="flex bg-background-dark border border-border p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('LIBRARY')}
              className={`px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'LIBRARY' ? 'bg-primary text-background-dark shadow-lg shadow-primary/20' : 'text-slate-500 hover:text-white'}`}
            >
              Meme Library
            </button>
            <button
              onClick={() => setActiveTab('SYNTHETIC')}
              className={`px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'SYNTHETIC' ? 'bg-primary text-background-dark shadow-lg shadow-primary/20' : 'text-slate-500 hover:text-white'}`}
            >
              AI Synthetic
            </button>
            <button
              onClick={() => setActiveTab('CUSTOM')}
              className={`px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'CUSTOM' ? 'bg-primary text-background-dark shadow-lg shadow-primary/20' : 'text-slate-500 hover:text-white'}`}
            >
              My Product
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-10">
            {activeTab === 'LIBRARY' ? (
              <div className="space-y-8">
                <div className="flex items-center gap-4 bg-surface border border-border p-4 rounded-xl shadow-inner">
                  <span className="material-symbols-outlined text-primary">search</span>
                  <input
                    className="bg-transparent border-none text-white focus:ring-0 outline-none flex-1 font-mono text-xs uppercase tracking-widest"
                    placeholder="Search memegen formats (doge, drake, fine...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <div className="h-4 w-px bg-border"></div>
                  <span className="text-[9px] font-black text-slate-700 uppercase">{filteredTemplates.length} Ready</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 pb-20">
                  {filteredTemplates.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => { setSelectedTemplateId(t.id); setSyntheticImage(null); }}
                      className={`group relative bg-surface border rounded-xl overflow-hidden aspect-square cursor-pointer transition-all ${selectedTemplateId === t.id ? 'border-primary ring-2 ring-primary/20 scale-105 z-10' : 'border-white/5 hover:border-white/20'}`}
                    >
                      <img src={t.blank} className={`w-full h-full object-cover transition-all ${selectedTemplateId === t.id ? 'opacity-100' : 'opacity-40 grayscale group-hover:grayscale-0 group-hover:opacity-80'}`} loading="lazy" />
                      <div className="absolute inset-x-0 bottom-0 bg-background-dark/80 p-2 border-t border-white/5">
                        <p className="text-[9px] font-black uppercase text-white truncate">{t.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeTab === 'CUSTOM' ? (
              <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-border rounded-3xl gap-6">
                <span className="material-symbols-outlined text-6xl text-slate-700">add_photo_alternate</span>
                <div className="text-center space-y-2">
                  <h3 className="text-white text-xl font-black uppercase italic">Custom Product Source</h3>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Paste a URL to your product screenshot or logo.</p>
                </div>
                <input
                  className="w-full max-w-md bg-background-dark border border-white/5 p-4 rounded-xl text-center text-white text-sm focus:ring-1 focus:ring-primary outline-none"
                  placeholder="https://mysite.com/screenshot.png"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                />
              </div>
            ) : (
              <div className="h-[500px] border-2 border-dashed border-primary/20 rounded-3xl flex flex-col items-center justify-center gap-6 bg-primary/5 group hover:border-primary/40 transition-all">
                <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-primary text-4xl">neurology</span>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-white text-xl font-black italic uppercase">Synthetic Engine</h3>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed">Generates unique, product-native illustrations to use as meme backgrounds.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main >

      <aside className="w-[450px] bg-surface border-l border-border flex flex-col shadow-2xl z-20 overflow-hidden">
        <div className="p-8 border-b border-white/5 space-y-1">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white">Production Node</h2>
          <p className="text-[10px] text-primary font-black tracking-widest uppercase italic">Vibe Check: {brief.name}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
          <div>
            <label className="text-[10px] font-black text-slate-500 tracking-[0.3em] uppercase mb-4 block">Render Preview</label>
            <div className="relative rounded-2xl overflow-hidden border-4 border-background-dark shadow-2xl aspect-square bg-black flex items-center justify-center group">
              <img src={previewUrl} className="absolute inset-0 w-full h-full object-contain" />

              {isGenerating && (
                <div className="absolute inset-0 bg-background-dark/80 backdrop-blur-md flex flex-col items-center justify-center gap-6 z-20 text-center">
                  <div className="size-16 border-t-4 border-primary rounded-full animate-spin"></div>
                  <p className="text-primary text-xs font-black uppercase tracking-[0.4em]">Synthesizing Wit...</p>
                </div>
              )}
            </div>
            <p className="mt-4 text-[9px] font-mono text-slate-600 break-all uppercase text-center">{previewUrl}</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 tracking-widest uppercase block">AI Topic Tuning</label>
              <input
                className="w-full bg-background-dark border border-white/5 rounded-xl p-4 text-xs text-white focus:ring-1 focus:ring-primary/50 outline-none font-medium"
                placeholder="Target Topic (e.g. Developer burnout)"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-primary text-background-dark font-black py-4 rounded-xl text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:glow-primary transition-all active:scale-[0.98] disabled:opacity-50"
            >
              <span className="material-symbols-outlined font-bold">bolt</span>
              {activeTab === 'LIBRARY' ? 'Auto-Pick Template & Write' : 'Generate Concept'}
            </button>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Line 1</label>
                <input className="w-full bg-background-dark border border-white/5 rounded p-3 text-xs text-white outline-none" value={captions.top} onChange={e => setCaptions({ ...captions, top: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Line 2</label>
                <input className="w-full bg-background-dark border border-white/5 rounded p-3 text-xs text-white outline-none" value={captions.bottom} onChange={e => setCaptions({ ...captions, bottom: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/5">
            <button
              onClick={handleAddToQueue}
              className="w-full bg-white/5 text-slate-400 border border-white/5 py-4 rounded-xl text-[9px] font-black uppercase tracking-[0.3em] transition-all hover:bg-white/10 hover:text-white"
            >
              Commit to Deployment
            </button>
          </div>
        </div>
      </aside>
    </div >
  );
};

export default MemeEngine;
