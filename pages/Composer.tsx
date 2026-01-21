
import React, { useState, useEffect } from 'react';
import { generateMarketingCopy } from '../services/gemini';
import { ProductBrief, ScheduledPost, Platform, ContentPillar } from '../types';

interface ComposerProps {
  brief: ProductBrief;
  pillars: ContentPillar[];
  addPost: (p: ScheduledPost) => void;
  initialDate?: string;
}

const Composer: React.FC<ComposerProps> = ({ brief, pillars, addPost, initialDate }) => {
  const safeBrief: ProductBrief = brief || {
    name: 'Indie Product',
    url: '#',
    valueProp: '',
    painPoints: [],
    personas: [],
    features: []
  };

  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState<Platform>('X');
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [scheduledTime, setScheduledTime] = useState(initialDate || new Date(Date.now() + 3600000).toISOString().slice(0, 16));
  const [lastSyncedPlatform, setLastSyncedPlatform] = useState<Platform | null>(null);
  const [imageUrl, setImageUrl] = useState('');

  const [showRedditSearch, setShowRedditSearch] = useState(false);
  const [redditQuery, setRedditQuery] = useState('');
  const [redditResults, setRedditResults] = useState<any[]>([]);
  const [isSearchingReddit, setIsSearchingReddit] = useState(false);

  const [metadata, setMetadata] = useState<any>({});

  const handleGenerateDraft = async (targetPlatform: Platform) => {
    setIsGenerating(true);
    try {
      const activeAngles = pillars.filter(p => p.active).flatMap(p => p.angles).filter(a => a.active).map(a => a.text);
      const result = await generateMarketingCopy(
        targetPlatform,
        safeBrief,
        activeAngles,
        `Draft a platform-perfect post for ${targetPlatform}. Focus on ${targetPlatform === 'TikTok' || targetPlatform === 'Instagram' ? 'Visual storytelling and short captions.' : 'Context and value.'}`
      );

      // Handle legacy string return (just in case) or new object return
      if (typeof result === 'string') {
        setContent(result);
        setMetadata({});
      } else {
        setContent(result.content);
        setMetadata(result.metadata);
      }

      setLastSyncedPlatform(targetPlatform);
    } catch (error) {
      console.error("Draft failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (!content || platform !== lastSyncedPlatform) {
      handleGenerateDraft(platform);
    }
  }, [platform]);

  // Debounced Auto-Search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (redditQuery.length >= 2) {
        searchSubreddits(redditQuery);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [redditQuery]);

  const searchSubreddits = async (q: string) => {
    if (!q.trim()) return;
    setIsSearchingReddit(true);
    try {
      const SUPABASE_URL = process.env.SUPABASE_URL || 'https://rhgkzburharyjrfxtwzr.supabase.co';
      const SUPABASE_KEY = process.env.SUPABASE_KEY || '';

      const response = await fetch(`${process.env.SUPABASE_URL}/functions/v1/reddit-search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SUPABASE_KEY}`
        },
        body: JSON.stringify({ query: q })
      });

      const data = await response.json();
      if (data.results) {
        setRedditResults(data.results);
      }
    } catch (e) {
      console.error("Search failed", e);
    } finally {
      setIsSearchingReddit(false);
    }
  };

  const handleSelectSubreddit = (sub: string) => {
    setMetadata({ ...metadata, subreddit: sub });
    setShowRedditSearch(false);
    setRedditQuery('');
    setRedditResults([]);
  };

  const handleCommit = (status: 'READY' | 'DRAFT' = 'READY') => {
    const newPost: ScheduledPost = {
      id: Math.random().toString(36).substr(2, 9),
      platform,
      content,
      time: new Date(scheduledTime).toISOString(),
      status,
      imageUrl,
      metadata // Include the generated metadata
    };
    addPost(newPost);
    window.location.hash = '#queue';
  };

  const platformList: Platform[] = ['X', 'Reddit', 'LinkedIn', 'Threads', 'Instagram', 'TikTok'];

  return (
    <div className="flex-1 flex flex-col h-full bg-background-dark overflow-hidden relative">
      <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-surface/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <h2 className="text-white text-xl font-black italic tracking-tighter uppercase">Composer</h2>
          <div className="h-4 w-px bg-border"></div>
          <div className="flex bg-background-dark border border-border rounded p-1 gap-1">
            {platformList.map(p => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded transition-all ${platform === p ? 'bg-primary text-background-dark shadow-lg shadow-primary/10' : 'text-slate-400 hover:text-white'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => handleCommit('DRAFT')}
              className="px-4 py-2 border border-border text-slate-400 rounded-lg font-black text-xs hover:text-white transition-all uppercase tracking-widest"
            >
              Save Draft
            </button>
            <button
              onClick={() => handleCommit('READY')}
              className="bg-primary text-background-dark px-6 py-2 rounded-lg font-black text-xs hover:glow-primary transition-all uppercase tracking-widest flex items-center gap-2 h-10"
            >
              <span className="material-symbols-outlined text-sm font-bold">schedule_send</span> Commit Schedule
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <section className="flex-1 flex flex-col border-r border-border relative bg-surface-dark">
          {isGenerating && (
            <div className="absolute inset-0 bg-background-dark/60 backdrop-blur-md z-20 flex flex-col items-center justify-center gap-4">
              <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-primary text-xs font-black uppercase tracking-[0.3em]">Vibe Syncing...</p>
            </div>
          )}

          <div className="flex-1 flex font-mono text-xs leading-relaxed p-8 overflow-hidden">
            <div className="pr-4 text-white/5 text-right select-none border-r border-white/5 mr-6 flex flex-col gap-1">
              {Array.from({ length: 30 }).map((_, i) => <span key={i} className="h-5">{i + 1 < 10 ? `0${i + 1}` : i + 1}</span>)}
            </div>
            <textarea
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 outline-none resize-none custom-scrollbar text-sm font-sans leading-relaxed"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              spellCheck={false}
              placeholder="System ready..."
            />
          </div>

          <div className="p-4 border-t border-border bg-surface/80 backdrop-blur-md">
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-4 text-primary text-xl">auto_fix_high</span>
              <input
                className="w-full bg-background-dark border border-border rounded-xl pl-12 pr-4 py-4 text-xs text-white placeholder-slate-600 focus:border-primary/50 transition-colors focus:outline-none focus:ring-0 uppercase tracking-widest font-black"
                placeholder="Iterate with AI (e.g., 'make it punchier')..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>
          </div>
        </section>

        <aside className="w-[400px] bg-background-dark flex flex-col p-8 overflow-y-auto custom-scrollbar border-l border-border">
          <div className="space-y-8">
            <section>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4">Deployment Slot</h3>
              <div className="p-4 bg-surface border border-border rounded-xl space-y-4">
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">ISO Timestamp</label>
                  <input
                    type="datetime-local"
                    className="w-full bg-background-dark border border-border rounded p-2 text-xs text-white uppercase focus:border-primary outline-none"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
                <button
                  onClick={() => setScheduledTime(new Date(Date.now() + 86400000).toISOString().slice(0, 16))}
                  className="w-full py-2 bg-primary/10 border border-primary/20 text-primary text-[9px] font-black uppercase tracking-[0.2em] rounded hover:bg-primary hover:text-background-dark transition-all"
                >
                  Find Peak Engagement
                </button>
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4">Visual Context</h3>
              <div className={`bg-surface border border-border rounded-2xl p-6 shadow-2xl relative overflow-hidden group ${platform === 'Instagram' || platform === 'TikTok' ? 'aspect-[9/16]' : 'aspect-video'}`}>
                {imageUrl ? (
                  <div className="absolute inset-0">
                    <img src={imageUrl} className="w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity" />
                    <div className="absolute inset-0 flex flex-col justify-end p-6">
                      <p className="text-white text-xs font-sans leading-relaxed drop-shadow-md font-medium">{content}</p>
                    </div>
                  </div>
                ) : (
                  platform === 'Instagram' || platform === 'TikTok' ? (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                      <p className="text-white text-xs font-sans leading-relaxed mb-4">{content}</p>
                      <div className="flex items-center gap-2">
                        <div className="size-6 bg-slate-800 rounded-full"></div>
                        <span className="text-[10px] text-white font-bold">@builder_node</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-4 relative z-10">
                      <div className="size-10 rounded-full bg-slate-800 shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-sm italic uppercase">Dev Node</p>
                        <div className="mt-3 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                          {content || "Analyzing strategy..."}
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* Media Controls */}
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button
                    onClick={() => {
                      const url = prompt("Enter Image URL (or use /generate to create one):");
                      if (url) setImageUrl(url);
                    }}
                    className="bg-black/50 backdrop-blur text-white p-2 rounded-lg hover:bg-primary hover:text-black transition-colors"
                    title="Add Media"
                  >
                    <span className="material-symbols-outlined text-sm">add_photo_alternate</span>
                  </button>
                  {imageUrl && (
                    <button
                      onClick={() => setImageUrl('')}
                      className="bg-black/50 backdrop-blur text-red-400 p-2 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                      title="Remove Media"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Metadata Display */}
              <div className="mt-4">
                {metadata && Object.keys(metadata).length > 0 && (
                  <div className="p-4 bg-surface border border-border rounded-xl space-y-2">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Platform Metadata</h4>
                    {metadata.hashtags && (
                      <div className="text-xs text-primary font-mono">{metadata.hashtags.map((h: string) => h.startsWith('#') ? h : `#${h}`).join(' ')}</div>
                    )}
                    {metadata.subreddit && (
                      <div className="text-xs text-white font-mono flex items-center justify-between">
                        <span><span className="text-slate-500">Subreddit:</span> {metadata.subreddit}</span>
                      </div>
                    )}
                    {metadata.title && (
                      <div className="text-xs text-white font-mono"><span className="text-slate-500">Title:</span> {metadata.title}</div>
                    )}
                    {metadata.sound && (
                      <div className="text-xs text-white font-mono"><span className="text-slate-500">Sound:</span> {metadata.sound}</div>
                    )}
                  </div>
                )}

                {/* Search Trigger */}
                {platform === 'Reddit' && (
                  <button
                    onClick={() => setShowRedditSearch(true)}
                    className="w-full mt-2 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-bold text-slate-300 uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
                  >
                    <span className="material-symbols-outlined text-sm">search</span> Search Subreddits
                  </button>
                )}
              </div>

              <p className="text-[9px] font-mono text-slate-500 mt-4 uppercase text-center italic tracking-widest">Platform Preview: {platform}</p>
            </section>
          </div>
        </aside>
      </div>

      {/* Reddit Search Modal */}
      {showRedditSearch && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-xl w-full max-w-lg shadow-2xl flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-white font-black uppercase italic tracking-tighter">Target Protocol</h3>
              <button onClick={() => setShowRedditSearch(false)} className="text-slate-500 hover:text-white"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="p-4 border-b border-border">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-3 text-slate-500">search</span>
                <input
                  autoFocus
                  className="w-full bg-background-dark border border-border rounded-lg pl-10 pr-4 py-3 text-sm text-white focus:border-primary outline-none font-mono"
                  placeholder="Search communities (e.g. 'marketing', 'saas')..."
                  value={redditQuery}
                  onChange={(e) => setRedditQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchSubreddits(redditQuery)}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              {isSearchingReddit ? (
                <div className="flex justify-center p-8"><div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>
              ) : (
                <div className="space-y-1">
                  {redditResults.map((sub: any) => (
                    <button
                      key={sub.name}
                      onClick={() => handleSelectSubreddit(sub.name)}
                      className="w-full text-left p-3 hover:bg-white/5 rounded-lg group transition-colors flex items-start gap-3"
                    >
                      {sub.icon ? <img src={sub.icon} className="size-8 rounded-full bg-slate-800" /> : <div className="size-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">r/</div>}
                      <div>
                        <div className="text-sm font-bold text-white group-hover:text-primary transition-colors">{sub.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{sub.subscribers.toLocaleString()} members</div>
                        {sub.description && <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{sub.description}</p>}
                      </div>
                    </button>
                  ))}
                  {redditResults.length === 0 && redditQuery && !isSearchingReddit && (
                    <div className="text-center p-8 text-slate-500 text-xs uppercase tracking-widest">No signals found.</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Composer;
