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
  // Preserve current page across refreshes: always stay on the exact page you are currently on
  const [page, setPage] = useState(() => {
    return sessionStorage.getItem('arena_plus_current_page') || 'landing';
  });
  const [activeChannelId, setActiveChannelId] = useState(() => {
    return sessionStorage.getItem('arena_plus_channel_id') || null;
  });
  const [activeProjectId, setActiveProjectId] = useState(() => {
    return sessionStorage.getItem('arena_plus_project_id') || null;
  });
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showHero, setShowHero] = useState(false);

  const channels = useStore((s) => s.channels);
  const blocks = useStore((s) => s.blocks);
  const seedSampleData = useStore((s) => s.seedSampleData);
  const createChannel = useStore((s) => s.createChannel);

  // Sync navigation state to sessionStorage so refresh always preserves current location
  useEffect(() => {
    if (page) {
      sessionStorage.setItem('arena_plus_current_page', page);
    }
  }, [page]);

  useEffect(() => {
    if (activeChannelId) {
      sessionStorage.setItem('arena_plus_channel_id', activeChannelId);
    } else {
      sessionStorage.removeItem('arena_plus_channel_id');
    }
  }, [activeChannelId]);

  useEffect(() => {
    if (activeProjectId) {
      sessionStorage.setItem('arena_plus_project_id', activeProjectId);
    } else {
      sessionStorage.removeItem('arena_plus_project_id');
    }
  }, [activeProjectId]);

  // Seed sample data on first visit
  useEffect(() => {
    seedSampleData();
  }, [seedSampleData]);

  const handleEnterFromLanding = (targetPage = 'dashboard') => {
    setActiveChannelId(null);
    setActiveProjectId(null);
    setPage(targetPage);
  };

  const handleNavigate = (target, id) => {
    if (target === 'landing') {
      setActiveChannelId(null);
      setActiveProjectId(null);
      setPage('landing');
      return;
    }

    if (target === 'channel' && id) {
      setActiveChannelId(id);
      setActiveProjectId(null);
      setPage('channel');
    } else if (target === 'project' && id) {
      setActiveProjectId(id);
      setActiveChannelId(null);
      setPage('project');
    } else {
      setActiveChannelId(null);
      setActiveProjectId(null);
      setPage(target);
    }
  };

  const handleCreateChannel = (data) => {
    const ch = createChannel(data);
    setActiveChannelId(ch.id);
    setActiveProjectId(null);
    setPage('channel');
  };

  const handleClearData = () => {
    localStorage.removeItem('arena-plus-storage');
    localStorage.removeItem('arena-plus-research');
    sessionStorage.removeItem('arena_plus_current_page');
    sessionStorage.removeItem('arena_plus_channel_id');
    sessionStorage.removeItem('arena_plus_project_id');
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
    <div className="flex h-screen overflow-hidden bg-[#08090a] text-[#f3f4f6]">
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
