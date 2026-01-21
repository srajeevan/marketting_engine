
import React, { useState } from 'react';
import { ScheduledPost, Platform } from '../types';
import { CONTENT_BUCKETS } from '../constants';
import { db } from '../services/supabase';

interface QueueProps {
  queue: ScheduledPost[];
  setQueue: (q: ScheduledPost[]) => void;
  apiConnected: boolean;
}

const Queue: React.FC<QueueProps> = ({ queue, setQueue, apiConnected }) => {
  const [activeTab, setActiveTab] = useState<'UPCOMING' | 'APPROVAL' | 'ARCHIVED'>('UPCOMING');
  const [editingPost, setEditingPost] = useState<ScheduledPost | null>(null);

  const deletePost = async (id: string) => {
    try {
      await db.deletePost(id);
      setQueue(queue.filter(p => p.id !== id));
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  const approvePost = async (id: string) => {
    try {
      await db.updatePostStatus(id, 'READY');
      setQueue(queue.map(p => p.id === id ? { ...p, status: 'READY' } : p));
    } catch (error) {
      console.error('Failed to approve post:', error);
    }
  };

  // Fix: Added missing Instagram and TikTok properties to satisfy Record<Platform, string>
  const platformIcons: Record<Platform, string> = {
    'X': 'alternate_email',
    'Reddit': 'forum',
    'LinkedIn': 'work',
    'Threads': 'dynamic_feed',
    'Instagram': 'photo_camera',
    'TikTok': 'music_video'
  };

  // Fix: Added missing Instagram and TikTok properties to satisfy Record<Platform, string>
  const platformColors: Record<Platform, string> = {
    'X': 'text-primary border-primary/20',
    'Reddit': 'text-orange-500 border-orange-500/20',
    'LinkedIn': 'text-blue-400 border-blue-400/20',
    'Threads': 'text-purple-400 border-purple-400/20',
    'Instagram': 'text-pink-500 border-pink-500/20',
    'TikTok': 'text-cyan-400 border-cyan-400/20'
  };

  const bucketColors: Record<string, string> = {
    'DEMAND_CAPTURE': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'DEMAND_CREATION': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    'PROOF': 'bg-green-500/10 text-green-400 border-green-500/20',
    'CONVERSION': 'bg-purple-500/10 text-purple-400 border-purple-500/20'
  };

  const saveEditedPost = async () => {
    if (!editingPost) return;
    try {
      await db.updatePost(editingPost);
      setQueue(queue.map(p => p.id === editingPost.id ? editingPost : p));
      setEditingPost(null);
    } catch (error) {
      console.error('Failed to save post:', error);
    }
  };

  // Grouping logic
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const grouped = queue.reduce((acc, post) => {
    const date = post.time.split('T')[0];
    let group = 'UPCOMING';
    if (date === todayStr) group = 'TODAY';
    else if (date === tomorrowStr) group = 'TOMORROW';

    if (!acc[group]) acc[group] = [];
    acc[group].push(post);
    return acc;
  }, {} as Record<string, ScheduledPost[]>);

  const renderTimelineGroup = (label: string, posts: ScheduledPost[]) => {
    if (!posts || posts.length === 0) return null;
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <h3 className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">{label} • {posts[0].time.split('T')[0]}</h3>
          <div className="h-px flex-1 bg-border/40 border-t border-dashed"></div>
        </div>
        <div className="space-y-4 pl-4 border-l border-border/30 ml-2">
          {posts.map(post => (
            <div key={post.id} className="relative group">
              {/* Connector Dot */}
              <div className="absolute -left-[21px] top-6 size-2.5 rounded-full bg-background-dark border-2 border-primary group-hover:scale-125 transition-transform z-10"></div>

              <div className="bg-surface border border-border rounded-xl p-6 hover:border-primary/50 transition-all flex gap-6 relative shadow-2xl">
                <div className={`shrink-0 size-12 rounded-xl bg-background-dark border border-border flex items-center justify-center ${platformColors[post.platform]}`}>
                  <span className="material-symbols-outlined">{platformIcons[post.platform]}</span>
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      {post.platform} PROTOCOL <span className="mx-2 opacity-30">//</span> {new Date(post.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <div className="flex gap-2 flex-wrap justify-end">
                      {/* Bucket badge */}
                      {post.bucket && (
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${bucketColors[post.bucket] || 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                          {CONTENT_BUCKETS[post.bucket]?.label || post.bucket}
                        </span>
                      )}
                      {/* Auto-generated badge */}
                      {post.isAutoGenerated && (
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-[8px] font-black uppercase rounded border border-primary/20 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[10px]">auto_mode</span>
                          AUTO
                        </span>
                      )}
                      {/* Status badge */}
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${post.status === 'READY' ? 'bg-primary/10 text-primary border-primary/20' :
                          post.status === 'SENT' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                            post.status === 'FAILED' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                              'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                        }`}>
                        {post.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-200 text-sm leading-relaxed italic font-medium">"{post.content}"</p>

                  {post.imageUrl && (
                    <div className="mt-4 mb-2 rounded-xl overflow-hidden border border-border/50 bg-background-dark/50 max-w-md">
                      <img
                        src={post.imageUrl}
                        alt="Post media"
                        className="w-full h-auto object-cover max-h-64"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-border/40">
                    <div className="flex items-center gap-4">
                      <button onClick={() => setEditingPost(post)} className="text-slate-500 hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-lg">edit</span>
                      </button>
                      <button onClick={() => deletePost(post.id)} className="text-slate-500 hover:text-red-500 transition-colors">
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                    {post.status === 'DRAFT' ? (
                      <button onClick={() => approvePost(post.id)} className="text-[9px] font-black text-primary uppercase tracking-[0.2em] border border-primary/30 px-3 py-1 rounded hover:bg-primary/5 transition-colors">
                        REVIEW NOW
                      </button>
                    ) : (
                      <span className="text-[8px] font-mono text-slate-700">NODE_ID: {post.id}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar bg-background-dark">
      <header className="p-12 border-b border-border space-y-8 bg-background-dark/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <h1 className="text-5xl font-black italic tracking-tighter uppercase text-white">Content Queue</h1>
            <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Precision-timed marketing automation for your launch.</p>
          </div>
          <a href="#composer" className="h-16 px-8 bg-primary text-background-dark rounded-xl flex items-center gap-3 font-black uppercase tracking-widest hover:glow-primary transition-all shadow-2xl">
            <span className="material-symbols-outlined font-bold">add_task</span> Schedule Post
          </a>
        </div>

        <nav className="flex gap-12 border-b border-border">
          {['UPCOMING', 'APPROVAL REQUIRED', 'ARCHIVED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.split(' ')[0] as any)}
              className={`pb-4 text-[11px] font-black uppercase tracking-[0.3em] transition-all relative ${activeTab === tab.split(' ')[0] ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {tab} {activeTab === tab.split(' ')[0] && <div className="absolute bottom-0 left-0 w-full h-1 bg-primary rounded-t shadow-lg shadow-primary"></div>}
            </button>
          ))}
        </nav>
      </header>

      <div className="p-12 max-w-5xl mx-auto w-full space-y-16">
        {queue.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center opacity-30">
            <span className="material-symbols-outlined text-8xl">auto_mode</span>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] mt-4">Queue Standing By // No Active Nodes</p>
          </div>
        ) : (
          <>
            {renderTimelineGroup('TODAY', grouped['TODAY'] || [])}
            {renderTimelineGroup('TOMORROW', grouped['TOMORROW'] || [])}
            {renderTimelineGroup('UPCOMING', grouped['UPCOMING'] || [])}
          </>
        )}
      </div>

      <aside className="fixed right-8 bottom-8 flex flex-col gap-4">
        <div className="p-4 bg-surface border border-border rounded-xl flex flex-col items-end shadow-2xl">
          <p className="text-[8px] font-black text-slate-500 uppercase mb-2">Live Engine Status</p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-white uppercase italic">LLM Generation</span>
            <div className="size-2 rounded-full bg-primary animate-pulse"></div>
          </div>
        </div>
      </aside>

      {/* Edit Modal */}
      {editingPost && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white text-xl font-black uppercase italic">Edit Post</h3>
              <button onClick={() => setEditingPost(null)} className="text-slate-500 hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-6">
              {/* Platform & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase">Platform</label>
                  <select
                    value={editingPost.platform}
                    onChange={(e) => setEditingPost({ ...editingPost, platform: e.target.value as Platform })}
                    className="w-full bg-background-dark border border-border rounded-lg p-3 text-white text-sm"
                  >
                    {['X', 'LinkedIn', 'Instagram', 'TikTok', 'Threads', 'Reddit'].map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase">Status</label>
                  <select
                    value={editingPost.status}
                    onChange={(e) => setEditingPost({ ...editingPost, status: e.target.value as ScheduledPost['status'] })}
                    className="w-full bg-background-dark border border-border rounded-lg p-3 text-white text-sm"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="READY">READY</option>
                  </select>
                </div>
              </div>

              {/* Scheduled Time */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">Scheduled Time</label>
                <input
                  type="datetime-local"
                  value={editingPost.time.slice(0, 16)}
                  onChange={(e) => setEditingPost({ ...editingPost, time: new Date(e.target.value).toISOString() })}
                  className="w-full bg-background-dark border border-border rounded-lg p-3 text-white text-sm"
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">Content</label>
                <textarea
                  value={editingPost.content}
                  onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                  className="w-full h-48 bg-background-dark border border-border rounded-xl p-4 text-white text-sm resize-none"
                  placeholder="Post content..."
                />
              </div>

              {/* Image URL */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">Media URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingPost.imageUrl || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, imageUrl: e.target.value })}
                    className="flex-1 bg-background-dark border border-border rounded-lg p-3 text-white text-sm"
                    placeholder="https://..."
                  />
                  {editingPost.imageUrl && (
                    <div className="size-10 rounded-lg overflow-hidden border border-border shrink-0">
                      <img src={editingPost.imageUrl} alt="Preview" className="size-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-4 border-t border-border">
                <button
                  onClick={() => setEditingPost(null)}
                  className="flex-1 py-3 border border-border rounded-xl text-slate-400 font-black uppercase text-xs tracking-widest hover:border-white/20 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={saveEditedPost}
                  className="flex-1 py-3 bg-primary text-background-dark rounded-xl font-black uppercase text-xs tracking-widest hover:glow-primary transition-all"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Queue;
