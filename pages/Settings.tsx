
import React, { useState } from 'react';
import { Platform, PlatformConnection, AutomationSettings, PostingCadence, ContentBucket } from '../types';
import { initiateHandshake } from '../services/auth';
import { CONTENT_BUCKETS, CADENCE_MAP } from '../constants';
import { db } from '../services/supabase';

interface SettingsProps {
  connections: PlatformConnection[];
  updateConnection: (platform: Platform, status: boolean) => void;
  automationSettings: AutomationSettings;
  setAutomationSettings: (settings: AutomationSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ connections, updateConnection, automationSettings, setAutomationSettings }) => {
  const [isValidating, setIsValidating] = useState<Platform | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const handleConnect = (platform: Platform) => {
    setIsValidating(platform);
    initiateHandshake(platform);
  };

  const handleDisconnect = (platform: Platform) => {
    updateConnection(platform, false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const platforms: { id: Platform; icon: string; color: string; desc: string }[] = [
    { id: 'X', icon: 'alternate_email', color: 'bg-white/5', desc: 'OAuth 2.0 PKCE' },
    { id: 'LinkedIn', icon: 'groups', color: 'bg-blue-500/10', desc: 'UGC Post API' },
    { id: 'Instagram', icon: 'photo_camera', color: 'bg-pink-500/10', desc: 'Graph Content API' },
    { id: 'TikTok', icon: 'music_video', color: 'bg-cyan-500/10', desc: 'Creator Posting API' },
    { id: 'Threads', icon: 'dynamic_feed', color: 'bg-purple-500/10', desc: 'Threads Graph API' },
    { id: 'Reddit', icon: 'forum', color: 'bg-orange-500/10', desc: 'Personal Script App' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar bg-background-dark">
      <header className="p-8 border-b border-border sticky top-0 z-10 bg-background-dark/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-between items-end gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-4xl font-black leading-tight tracking-[-0.033em] uppercase italic text-white">Engine Protocol</h2>
            <p className="text-slate-500 text-base font-normal uppercase tracking-widest text-[10px] font-bold">Node Integration Manager</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-surface border border-border px-4 py-2 rounded-lg flex flex-col items-end">
              <span className="text-[8px] font-black text-slate-500 uppercase">Active Links</span>
              <span className="text-lg font-black text-primary italic">{connections.filter(c => c.isConnected).length} / {platforms.length}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto w-full p-8 space-y-12 pb-20">
        {/* Whitelist Helper */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-accent rounded-full"></span>
            <h3 className="text-xl font-bold tracking-tight uppercase text-white italic">OAuth Whitelist Helper</h3>
          </div>
          <div className="bg-accent/5 border border-accent/20 p-6 rounded-2xl space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed uppercase font-bold italic">
              Paste this URL into your X Developer Portal's <span className="text-white">"Callback URI / Redirect URL"</span> field:
            </p>
            <div className="flex gap-2">
              <code className="flex-1 bg-background-dark border border-border rounded-xl p-4 text-primary text-xs font-mono truncate">
                {window.location.origin}
              </code>
              <button
                onClick={copyToClipboard}
                className="bg-accent text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">{copyFeedback ? 'check' : 'content_copy'}</span>
                {copyFeedback ? 'COPIED' : 'COPY'}
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-primary rounded-full"></span>
            <h3 className="text-xl font-bold tracking-tight uppercase text-white italic">OAuth Integrity Board</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {platforms.map((p) => {
              const conn = connections.find(c => c.platform === p.id);
              const isBusy = isValidating === p.id;

              return (
                <div key={p.id} className={`bg-surface border p-6 rounded-2xl flex flex-col justify-between h-48 transition-all ${conn?.isConnected ? 'border-primary/40 shadow-lg shadow-primary/5' : 'border-border'}`}>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`size-10 rounded-lg flex items-center justify-center ${p.color}`}>
                        <span className="material-symbols-outlined text-xl">{p.icon}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[8px] font-black uppercase tracking-widest ${conn?.isConnected ? 'text-primary' : 'text-slate-600'}`}>
                          {conn?.isConnected ? 'SECURED' : 'DISCONNECTED'}
                        </span>
                        <div className={`size-2 rounded-full ${conn?.isConnected ? 'bg-primary animate-pulse' : 'bg-slate-800'}`}></div>
                      </div>
                    </div>
                    <h4 className="text-white font-black italic uppercase tracking-tighter text-lg">{p.id}</h4>
                    <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">{p.desc}</p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex gap-2">
                    {conn?.isConnected ? (
                      <>
                        <button
                          onClick={() => handleDisconnect(p.id)}
                          className="flex-1 py-2 border border-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest rounded hover:text-red-500 transition-all"
                        >
                          Revoke
                        </button>
                        <button className="px-3 py-2 bg-white/5 text-slate-400 rounded-lg hover:text-white transition-all">
                          <span className="material-symbols-outlined text-sm">settings</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleConnect(p.id)}
                        disabled={isBusy}
                        className="w-full py-2 bg-primary text-background-dark text-[10px] font-black uppercase tracking-widest rounded hover:glow-primary transition-all disabled:opacity-50"
                      >
                        {isBusy ? 'HANDSHAKING...' : `CONNECT ${p.id}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Automation Control Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-primary rounded-full"></span>
            <h3 className="text-xl font-bold tracking-tight uppercase text-white italic">Automation Control</h3>
          </div>
          <div className="bg-surface p-8 rounded-2xl border border-border space-y-8">
            {/* Auto-Mode Toggle */}
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <label className="text-sm font-black uppercase text-white tracking-widest">Auto-Mode</label>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium uppercase">
                  {automationSettings.autoMode
                    ? 'LIVE: Posts dispatch automatically at scheduled times'
                    : 'DRAFT: All posts created as drafts for manual review'}
                </p>
              </div>
              <button
                onClick={() => setAutomationSettings({
                  ...automationSettings,
                  autoMode: !automationSettings.autoMode
                })}
                className={`w-16 h-8 rounded-full relative transition-all ${automationSettings.autoMode
                  ? 'bg-primary'
                  : 'bg-slate-800 border border-white/10'
                  }`}
              >
                <div className={`absolute size-6 bg-white rounded-full top-1 transition-all ${automationSettings.autoMode ? 'right-1' : 'left-1'
                  }`} />
              </button>
            </div>

            {/* Cadence Selector */}
            <div className="space-y-3 pt-6 border-t border-white/5">
              <label className="text-sm font-black uppercase text-white tracking-widest">Posting Cadence</label>
              <p className="text-[10px] text-slate-500 uppercase mb-4">How many posts per day per platform</p>
              <div className="flex bg-background-dark border border-border p-1 rounded-xl">
                {(['LOW', 'STANDARD', 'HIGH'] as PostingCadence[]).map(cadence => (
                  <button
                    key={cadence}
                    onClick={() => setAutomationSettings({
                      ...automationSettings,
                      globalCadence: cadence
                    })}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${automationSettings.globalCadence === cadence
                      ? 'bg-primary text-background-dark shadow-lg'
                      : 'text-slate-500 hover:text-white'
                      }`}
                  >
                    {CADENCE_MAP[cadence]}/day
                  </button>
                ))}
              </div>
            </div>

            {/* Build in Public Toggle */}
            <div className="flex justify-between items-start pt-6 border-t border-white/5">
              <div className="space-y-1">
                <label className="text-sm font-black uppercase text-white tracking-widest">Daily Build-in-Public</label>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium uppercase">
                  Auto-generate one "shipping update" style post per day
                </p>
              </div>
              <button
                onClick={() => setAutomationSettings({
                  ...automationSettings,
                  dailyBuildInPublic: !automationSettings.dailyBuildInPublic
                })}
                className={`w-16 h-8 rounded-full relative transition-all ${automationSettings.dailyBuildInPublic
                  ? 'bg-primary'
                  : 'bg-slate-800 border border-white/10'
                  }`}
              >
                <div className={`absolute size-6 bg-white rounded-full top-1 transition-all ${automationSettings.dailyBuildInPublic ? 'right-1' : 'left-1'
                  }`} />
              </button>
            </div>
          </div>
        </section>

        {/* Content Mix Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-accent rounded-full"></span>
            <h3 className="text-xl font-bold tracking-tight uppercase text-white italic">Content Mix</h3>
          </div>
          <div className="bg-surface p-8 rounded-2xl border border-border">
            <p className="text-[10px] text-slate-500 uppercase mb-6 font-bold">
              Adjust the distribution of content buckets in auto-generated posts
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {(Object.entries(CONTENT_BUCKETS) as [ContentBucket, typeof CONTENT_BUCKETS[ContentBucket]][]).map(([key, bucket]) => {
                const currentWeight = automationSettings.platformConfigs[0]?.bucketWeights?.[key] || 25;
                return (
                  <div key={key} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`material-symbols-outlined text-lg ${bucket.color}`}>{bucket.icon}</span>
                        <span className="text-xs font-black uppercase text-white">{bucket.label}</span>
                      </div>
                      <span className="text-sm font-black text-primary">{currentWeight}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      value={currentWeight}
                      onChange={(e) => {
                        const newWeight = parseInt(e.target.value);
                        const updatedConfigs = automationSettings.platformConfigs.map(config => ({
                          ...config,
                          bucketWeights: {
                            ...config.bucketWeights,
                            [key]: newWeight
                          }
                        }));
                        setAutomationSettings({
                          ...automationSettings,
                          platformConfigs: updatedConfigs
                        });
                      }}
                      className="w-full h-2 bg-background-dark rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <p className="text-[9px] text-slate-600 uppercase">{bucket.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Debug Console */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 bg-red-500 rounded-full"></span>
            <h3 className="text-xl font-bold tracking-tight uppercase text-white italic">Debug Console</h3>
          </div>
          <div className="bg-surface p-8 rounded-2xl border border-border space-y-4">
            <p className="text-[10px] text-slate-500 uppercase font-bold">
              Verify connection to Supabase and database write permissions.
            </p>
            <button
              onClick={async () => {
                const id = "test_" + Math.random().toString(36).substr(2, 9);
                try {
                  alert("Testing Persistence... Pushing test post " + id);
                  const dummy = {
                    id,
                    platform: 'X',
                    content: 'Debug Post from Settings',
                    time: new Date().toISOString(),
                    status: 'DRAFT',
                    image_url: null,
                    bucket: null,
                    format: null,
                    isAutoGenerated: false
                  };
                  // @ts-ignore
                  await db.savePost(dummy);
                  alert("SUCCESS: Post saved to Database. Tables are healthy.");
                  await db.deletePost(id);
                  alert("Cleaned up test post.");
                } catch (e: any) {
                  alert("FAILURE: " + e.message);
                }
              }}
              className="bg-red-500/10 text-red-500 border border-red-500/50 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
            >
              Test Database Persistence
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
