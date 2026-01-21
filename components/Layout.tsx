
import React from 'react';

interface SidebarItemProps {
  icon: string;
  label: string;
  href: string;
  active: boolean;
  onClick: (e: React.MouseEvent) => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, href, active, onClick }) => (
  <a
    href={href}
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${active
      ? 'bg-primary/10 text-primary border-l-2 border-primary'
      : 'text-slate-400 hover:text-white hover:bg-white/5'
      }`}
  >
    <span className="material-symbols-outlined text-[20px]">{icon}</span>
    <span className="text-sm font-medium">{label}</span>
  </a>
);

interface LayoutProps {
  children: React.ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  onBackToProjects: () => void;
  projectName?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPath, onNavigate, onBackToProjects, projectName }) => {
  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background-dark">
      <div className="scanline absolute inset-0 opacity-10 pointer-events-none"></div>

      <aside className="w-64 border-r border-border flex flex-col justify-between p-6 z-20 bg-background-dark">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary flex items-center justify-center text-background-dark shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined font-bold">bolt</span>
            </div>
            <div>
              <h1 className="text-white text-base font-bold leading-tight uppercase italic tracking-tighter truncate w-32">{projectName || 'Engine v2'}</h1>
              <button onClick={onBackToProjects} className="text-primary text-[9px] font-mono tracking-widest uppercase hover:underline flex items-center gap-1 cursor-pointer">
                <span className="material-symbols-outlined text-[10px]">arrow_back</span> Switch Node
              </button>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <SidebarItem icon="grid_view" label="Dashboard" href="#dashboard" active={currentPath === '#dashboard'} onClick={(e) => handleNav(e, '#dashboard')} />
            <SidebarItem icon="data_object" label="Product Intel" href="#brief" active={currentPath === '#brief'} onClick={(e) => handleNav(e, '#brief')} />
            <SidebarItem icon="campaign" label="Campaigns" href="#campaigns" active={currentPath === '#campaigns'} onClick={(e) => handleNav(e, '#campaigns')} />
            <SidebarItem icon="strategy" label="Strategy" href="#strategy" active={currentPath === '#strategy'} onClick={(e) => handleNav(e, '#strategy')} />
            <SidebarItem icon="edit_square" label="Composer" href="#composer" active={currentPath === '#composer'} onClick={(e) => handleNav(e, '#composer')} />
            <SidebarItem icon="calendar_month" label="Schedule" href="#queue" active={currentPath === '#queue'} onClick={(e) => handleNav(e, '#queue')} />
            <SidebarItem icon="sentiment_satisfied" label="Memes" href="#memes" active={currentPath === '#memes'} onClick={(e) => handleNav(e, '#memes')} />
            <SidebarItem icon="settings" label="Settings" href="#settings" active={currentPath === '#settings'} onClick={(e) => handleNav(e, '#settings')} />
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 mb-1">
              <div className="size-1.5 rounded-full bg-primary animate-pulse"></div>
              <span className="text-[10px] font-mono text-primary uppercase tracking-widest">Core Active</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Safe Extraction Mode</p>
          </div>
          <div className="flex items-center gap-3 px-3">
            <div className="size-8 rounded-full bg-slate-800 border border-border flex items-center justify-center">
              <span className="material-symbols-outlined text-sm text-white/50">person</span>
            </div>
            <div className="flex flex-col overflow-hidden">
              <p className="text-xs font-bold text-white leading-none truncate uppercase">Alex Rivera</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Standard Node</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {children}
      </main>
    </div>
  );
};

export default Layout;
