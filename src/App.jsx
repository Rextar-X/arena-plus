// src/App.jsx
import { useState, useEffect } from 'react';
import useStore from './store/useStore';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import CreateChannelModal from './components/CreateChannelModal';
import Dashboard from './pages/Dashboard';
import MyChannels from './pages/MyChannels';
import ChannelView from './pages/ChannelView';
import Explore from './pages/Explore';
import AIBrain from './pages/AIBrain';
import Settings from './pages/Settings';
import ResearchStudio from './pages/ResearchStudio';
import ProjectView from './pages/ProjectView';
import HeroLanding from './components/HeroLanding';
import AnimatedHeroLanding from './components/AnimatedHeroLanding';

export default function App() {
  const [page, setPage] = useState(() => {
    const hasEntered = localStorage.getItem('arena_plus_entered');
    const savedPage = localStorage.getItem('arena_plus_active_page');
    if (hasEntered === 'true') {
      return (savedPage && savedPage !== 'landing') ? savedPage : 'dashboard';
    }
    return 'landing';
  });

  const [activeChannelId, setActiveChannelId] = useState(() => {
    return localStorage.getItem('arena_plus_active_channel_id') || null;
  });

  const [activeProjectId, setActiveProjectId] = useState(() => {
    return localStorage.getItem('arena_plus_active_project_id') || null;
  });

  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showHero, setShowHero] = useState(false);

  const channels = useStore((s) => s.channels);
  const blocks = useStore((s) => s.blocks);
  const seedSampleData = useStore((s) => s.seedSampleData);
  const createChannel = useStore((s) => s.createChannel);

  // Seed sample data on first visit
  useEffect(() => {
    seedSampleData();
  }, [seedSampleData]);

  const handleEnterFromLanding = (targetPage = 'dashboard') => {
    localStorage.setItem('arena_plus_entered', 'true');
    localStorage.setItem('arena_plus_active_page', targetPage);
    setPage(targetPage);
  };

  const handleNavigate = (target, id) => {
    if (target === 'landing') {
      setPage('landing');
      return;
    }

    localStorage.setItem('arena_plus_entered', 'true');
    localStorage.setItem('arena_plus_active_page', target);

    if (target === 'channel' && id) {
      setActiveChannelId(id);
      localStorage.setItem('arena_plus_active_channel_id', id);
      setPage('channel');
    } else if (target === 'project' && id) {
      setActiveProjectId(id);
      localStorage.setItem('arena_plus_active_project_id', id);
      setPage('project');
    } else {
      setPage(target);
      setActiveChannelId(null);
      setActiveProjectId(null);
      localStorage.removeItem('arena_plus_active_channel_id');
      localStorage.removeItem('arena_plus_active_project_id');
    }
  };

  const handleCreateChannel = (data) => {
    const ch = createChannel(data);
    setActiveChannelId(ch.id);
    localStorage.setItem('arena_plus_entered', 'true');
    localStorage.setItem('arena_plus_active_page', 'channel');
    localStorage.setItem('arena_plus_active_channel_id', ch.id);
    setPage('channel');
  };

  const handleClearData = () => {
    localStorage.removeItem('arena-plus-storage');
    localStorage.removeItem('arena-plus-research');
    localStorage.removeItem('arena_plus_entered');
    localStorage.removeItem('arena_plus_active_page');
    localStorage.removeItem('arena_plus_active_channel_id');
    localStorage.removeItem('arena_plus_active_project_id');
    sessionStorage.removeItem('arena_plus_hero_seen');
    window.location.reload();
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            channels={channels}
            blocks={blocks}
            onNavigate={handleNavigate}
            onCreateChannel={() => setShowCreateChannel(true)}
          />
        );
      case 'channels':
        return (
          <MyChannels
            channels={channels}
            blocks={blocks}
            onNavigate={handleNavigate}
            onCreateChannel={() => setShowCreateChannel(true)}
          />
        );
      case 'channel':
        return (
          <ChannelView
            channelId={activeChannelId}
            channels={channels}
            blocks={blocks}
            onNavigate={handleNavigate}
          />
        );
      case 'explore':
        return <Explore />;
      case 'ai-brain':
        return <AIBrain channels={channels} blocks={blocks} />;
      case 'research-studio':
        return (
          <ResearchStudio
            onOpenProject={(id) => { setActiveProjectId(id); setPage('project'); }}
          />
        );
      case 'project':
        return (
          <ProjectView
            projectId={activeProjectId}
            onBack={() => setPage('research-studio')}
          />
        );
      case 'settings':
        return <Settings onClearData={handleClearData} onReplayIntro={() => setShowHero(true)} />;
      default:
        return null;
    }
  };

  const activeSidebarPage =
    page === 'channel' ? 'channels'
    : page === 'project' ? 'research-studio'
    : page;

  if (page === 'landing') {
    return (
      <AnimatedHeroLanding 
        onEnterApp={() => handleEnterFromLanding('dashboard')} 
        onNavigateSection={(t) => handleEnterFromLanding(t)}
      />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-cream-100">
      <Sidebar
        activePage={activeSidebarPage}
        onNavigate={handleNavigate}
        channels={channels}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          onNavigate={handleNavigate}
          onCreateChannel={() => setShowCreateChannel(true)}
        />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>

      {showCreateChannel && (
        <CreateChannelModal
          onClose={() => setShowCreateChannel(false)}
          onCreate={handleCreateChannel}
        />
      )}

      {showHero && (
        <HeroLanding
          onComplete={() => {
            sessionStorage.setItem('arena_plus_hero_seen', 'true');
            setShowHero(false);
          }}
        />
      )}
    </div>
  );
}
