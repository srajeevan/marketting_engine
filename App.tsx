
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ProductBriefPage from './pages/ProductBrief';
import Strategy from './pages/Strategy';
import Composer from './pages/Composer';
import Queue from './pages/Queue';
import MemeEngine from './pages/MemeEngine';
import Campaigns from './pages/Campaigns';
import Settings from './pages/Settings';
import { ProductBrief, ContentPillar, ScheduledPost, SystemLog, PlatformConnection, Platform, AutomationSettings, Project } from './types';
import { INITIAL_BRIEF, PILLARS_INITIAL, DEFAULT_AUTOMATION_SETTINGS } from './constants';
import { db } from './services/supabase';
import { dispatchPostToPlatform } from './services/distribution';
import { handleCallback } from './services/auth';
import ProjectList from './pages/ProjectList';
import NewProjectWizard from './pages/NewProjectWizard';


const App: React.FC = () => {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  // App State (Scoped to Project)
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#dashboard');
  const [brief, setBrief] = useState<ProductBrief>({ name: '', url: '', valueProp: '', painPoints: [], personas: [], features: [] });
  const [pillars, setPillars] = useState<ContentPillar[]>([]);
  const [queue, setQueue] = useState<ScheduledPost[]>([]);

  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [connections, setConnections] = useState<PlatformConnection[]>([
    { platform: 'X', isConnected: true, accountName: '@indiehacker' },
    { platform: 'LinkedIn', isConnected: false },
    { platform: 'Reddit', isConnected: false },
    { platform: 'Instagram', isConnected: false },
  ]);

  const [automationSettings, setAutomationSettings] = useState<AutomationSettings>({
    autoMode: false,
    globalCadence: 'STANDARD',
    bufferDays: 7,
    platformConfigs: [],
    lastGenerationRun: new Date().toISOString(),
    dailyBuildInPublic: true
  });

  // Load project data when activeProject changes
  useEffect(() => {
    if (activeProject) {
      setBrief(activeProject.brief);
      loadQueue(activeProject.id);
      setBrief(activeProject.brief);
      loadQueue(activeProject.id);
      setPillars(activeProject.pillars || []); // Load from DB
    }
  }, [activeProject]);

  const loadQueue = async (projectId: string) => {
    const q = await db.getQueue(projectId);
    setQueue(q);
  };

  const addPosts = async (newPosts: ScheduledPost[]) => {
    if (!activeProject) return;

    for (const post of newPosts) {
      post.project_id = activeProject.id;
      try {
        await db.savePost(post);
      } catch (error) {
        console.error(`[App] Failed to save post:`, error);
      }
    }
    setQueue(prev => [...prev, ...newPosts].sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()));
  };

  const updateConnection = (platform: Platform, isConnected: boolean) => {
    setConnections(prev => prev.map(c => c.platform === platform ? { ...c, isConnected } : c));
  };

  useEffect(() => {
    const handleHash = () => setCurrentHash(window.location.hash || '#dashboard');
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const renderPage = () => {
    const [path] = currentHash.split('?');

    if (!activeProject) return null;

    switch (path) {
      case '#dashboard': return <Dashboard brief={brief} queue={queue} logs={logs} automationSettings={automationSettings} />;
      case '#brief': return <ProductBriefPage brief={brief} setBrief={setBrief} setPillars={setPillars} />;
      case '#strategy': return <Strategy pillars={pillars} setPillars={async (p) => {
        setPillars(p);
        await db.updateProjectPillars(activeProject.id, p);
      }} brief={brief} />;

      case '#campaigns': return <Campaigns
        brief={brief}
        setBrief={setBrief}
        setPillars={setPillars}
        addPosts={addPosts}
        onProjectSwitch={(p) => setActiveProject(p)}
        queue={queue}
        automationSettings={automationSettings}
      />;
      case '#composer': return <Composer
        brief={brief}
        pillars={pillars}
        addPost={(p) => addPosts([p])}
      />;
      case '#queue': return <Queue queue={queue} setQueue={setQueue} apiConnected={connections.some(c => c.isConnected)} />;
      case '#memes': return <MemeEngine brief={brief} addPost={(p) => addPosts([p])} />;
      case '#settings': return <Settings connections={connections} updateConnection={updateConnection} automationSettings={automationSettings} setAutomationSettings={setAutomationSettings} />;
      default: return <Dashboard brief={brief} queue={queue} logs={logs} automationSettings={automationSettings} />;
    }
  };

  // 2. Load Project on Mount (Auto-Select first one)
  useEffect(() => {
    const init = async () => {
      const projects = await db.getProjects();
      if (projects.length > 0) {
        setActiveProject(projects[0]);
      } else {
        // Safe default if no projects exist
        setActiveProject({
          id: 'temp',
          name: 'Marketing Engine',
          url: '',
          created_at: new Date().toISOString(),
          brief: { name: 'Marketing Engine', valueProp: '', painPoints: [], personas: [], features: [] }
        });
      }
    };
    init();
  }, []);

  // 3. Handle OAuth Callbacks
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');

    if (code && state) {
      // Determine which platform based on state
      const platforms: Platform[] = ['X', 'Reddit', 'Threads', 'LinkedIn', 'Instagram', 'TikTok'];

      for (const platform of platforms) {
        const savedState = localStorage.getItem(`oauth_state_${platform}`);
        if (savedState === state) {
          console.log(`[App] Processing OAuth callback for ${platform}`);
          handleCallback(platform).then(success => {
            if (success) {
              updateConnection(platform, true);
              console.log(`[App] ${platform} connected successfully`);
              // Clean up URL
              window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
            } else {
              console.error(`[App] ${platform} connection failed`);
            }
          });
          break;
        }
      }
    }
  }, []);

  // 3. Active Workspace Mode
  return (
    <Layout
      currentPath={currentHash}
      onNavigate={(path) => window.location.hash = path}
      onBackToProjects={() => { }} // No longer needed
      projectName={activeProject?.name}
    >
      {activeProject ? renderPage() : <div className="p-8 text-white">Loading Node...</div>}
    </Layout>
  );
};

export default App;
