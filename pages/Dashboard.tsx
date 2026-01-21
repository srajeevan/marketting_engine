
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { ProductBrief, ScheduledPost, SystemLog, Platform, AutomationSettings } from '../types';
import { CADENCE_MAP, CONTENT_BUCKETS } from '../constants';

interface DashboardProps {
  brief: ProductBrief;
  queue: ScheduledPost[];
  logs: SystemLog[];
  automationSettings: AutomationSettings;
}

const Dashboard: React.FC<DashboardProps> = ({ brief, queue, logs, automationSettings }) => {
  const readyNodes = queue.filter(p => p.status === 'READY');
  const sentNodes = queue.filter(p => p.status === 'SENT');
  const draftNodes = queue.filter(p => p.status === 'DRAFT');
  const saturation = Math.min(100, (readyNodes.length / 14) * 100);

  // Calculate days ahead in queue
  const now = new Date();
  const futurePosts = queue.filter(p => new Date(p.time) > now && (p.status === 'DRAFT' || p.status === 'READY'));
  let maxDate = now;
  futurePosts.forEach(p => {
    const d = new Date(p.time);
    if (d > maxDate) maxDate = d;
  });
  const daysAhead = Math.floor((maxDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  // Calculate bucket distribution for upcoming posts
  const bucketCounts: Record<string, number> = { DEMAND_CAPTURE: 0, DEMAND_CREATION: 0, PROOF: 0, CONVERSION: 0 };
  futurePosts.forEach(p => {
    if (p.bucket) bucketCounts[p.bucket]++;
  });

  const data = [
    { name: 'Active', value: saturation || 5 },
    { name: 'Empty', value: 100 - (saturation || 5) }
  ];

  const COLORS = ['#00ff55', '#1c2120'];

  const platformIcons: Record<string, string> = {
    'X': 'alternate_email',
    'Reddit': 'chat_bubble',
    'LinkedIn': 'groups',
    'Instagram': 'photo_camera',
    'TikTok': 'music_video',
    'Threads': 'dynamic_feed'
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar bg-background-dark p-8 space-y-8">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white">
            {brief.name || 'Marketing OS'}
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] bg-primary/20 text-primary px-2 py-1 rounded border border-primary/30 tracking-widest font-mono">
              SYSTEM: CONNECTED
            </span>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
              // NODE: {brief.name || 'UNKNOWN'}
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="bg-surface border border-border rounded-xl px-6 py-3 flex flex-col items-end">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Sent (All Time)</span>
            <span className="text-xl font-black text-white italic">{sentNodes.length}</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Health Gauge */}
        <div className="col-span-12 lg:col-span-4 bg-surface border border-border rounded-2xl p-8 flex flex-col items-center justify-center relative">
          <h3 className="absolute top-6 left-6 text-[10px] font-black text-primary uppercase tracking-widest italic">Queue Saturation</h3>
          <div className="size-48 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} innerRadius={65} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                  {data.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-white">{readyNodes.length}</span>
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Ready</span>
            </div>
          </div>
        </div>

        {/* Live System Logs */}
        <div className="col-span-12 lg:col-span-5 bg-surface border border-border rounded-2xl p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black text-white uppercase tracking-widest italic flex items-center gap-2">
              <div className="size-2 bg-primary rounded-full animate-pulse"></div> Live Deployment Logs
            </h3>
            <span className="text-[8px] font-mono text-slate-500">POLL_RATE: 10s</span>
          </div>
          <div className="flex-1 bg-background-dark/50 rounded-xl border border-border p-4 font-mono text-[10px] space-y-2 overflow-y-auto max-h-[200px] custom-scrollbar">
            {logs.length === 0 && <p className="text-slate-700 uppercase">Awaiting system heartbeat...</p>}
            {logs.map(log => (
              <div key={log.id} className="flex gap-2">
                <span className="text-slate-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className={log.type === 'SUCCESS' ? 'text-primary' : log.type === 'ERROR' ? 'text-red-400' : 'text-slate-300'}>{log.message}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Automation Status Panel */}
        <div className="col-span-12 lg:col-span-3 bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
          <h3 className="text-[10px] font-black text-white uppercase tracking-widest italic flex items-center gap-2">
            <span className={`size-2 rounded-full ${automationSettings.autoMode ? 'bg-primary animate-pulse' : 'bg-yellow-500'}`} />
            Automation Engine
          </h3>

          <div className="space-y-4 flex-1">
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-[10px] text-slate-500 uppercase">Mode</span>
              <span className={`text-xs font-black uppercase ${automationSettings.autoMode ? 'text-primary' : 'text-yellow-500'}`}>
                {automationSettings.autoMode ? 'LIVE' : 'DRAFT ONLY'}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-[10px] text-slate-500 uppercase">Cadence</span>
              <span className="text-xs font-black text-white">
                {CADENCE_MAP[automationSettings.globalCadence]}/day
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-[10px] text-slate-500 uppercase">Buffer</span>
              <span className={`text-xs font-black ${daysAhead >= automationSettings.bufferDays ? 'text-primary' : daysAhead >= 3 ? 'text-yellow-500' : 'text-red-500'}`}>
                {daysAhead} days ahead
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-[10px] text-slate-500 uppercase">Pending</span>
              <span className="text-xs font-black text-white">
                {draftNodes.length} drafts
              </span>
            </div>

            <div className="flex justify-between items-center py-2">
              <span className="text-[10px] text-slate-500 uppercase">Build-in-Public</span>
              <span className={`text-xs font-black ${automationSettings.dailyBuildInPublic ? 'text-primary' : 'text-slate-600'}`}>
                {automationSettings.dailyBuildInPublic ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>

          <a href="#settings" className="block w-full py-3 text-center border border-border rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-primary hover:text-primary transition-all">
            Configure Engine
          </a>
        </div>
      </div>

      <section className="space-y-6 pt-4">
        <h3 className="text-white text-xl font-black uppercase italic tracking-tight">Active content Pipeline</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];
            const dayPosts = queue.filter(p => p.time.startsWith(dateStr));

            return (
              <div key={i} className="flex flex-col gap-4">
                <div className="flex items-baseline gap-2 pb-2 border-b border-white/5">
                  <span className="text-xs font-black text-slate-500 uppercase">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <span className="text-lg font-bold text-white">{date.getDate()}</span>
                </div>
                <div className="space-y-3">
                  {dayPosts.map(post => (
                    <div key={post.id} className={`p-4 rounded-xl border ${post.status === 'SENT' ? 'bg-primary/5 border-primary/20' : 'bg-surface border-white/5 shadow-xl'} transition-all`}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="material-symbols-outlined text-sm text-slate-500">{platformIcons[post.platform]}</span>
                        <span className={`text-[7px] px-1 py-0.5 rounded font-black ${post.status === 'SENT' ? 'bg-primary text-background-dark' : 'bg-slate-800 text-slate-500'}`}>
                          {post.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 line-clamp-2 italic leading-relaxed">"{post.content}"</p>
                    </div>
                  ))}
                  <a href="#composer" className="flex items-center justify-center h-20 border-2 border-dashed border-white/5 rounded-xl text-primary/20 hover:text-primary/50 hover:bg-primary/5 transition-all">
                    <span className="material-symbols-outlined">add</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
