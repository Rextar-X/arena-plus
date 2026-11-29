// src/components/Sidebar.jsx
import { useState } from 'react';
import {
  LayoutDashboard, Compass, FolderOpen, Brain, Settings,
  ChevronRight, Plus, User, Zap, BookOpen, Inbox
} from 'lucide-react';
import useResearchStore from '../store/useResearchStore';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'channels', label: 'My Channels', icon: FolderOpen },
  { id: 'ai-brain', label: 'AI Brain', icon: Brain },
  { id: 'research-studio', label: 'Research Studio', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, channels }) {
  const [expanded, setExpanded] = useState(true);
  const inbox = useResearchStore((s) => s.inbox);

  return (
    <aside
      className={`flex flex-col bg-cream-50 border-r border-gray-200 transition-all duration-200 ${expanded ? 'w-56' : 'w-14'} shrink-0 h-screen sticky top-0`}
    >
      {/* Logo - clicking returns to Hero page */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-gray-200">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 text-left group transition-all"
          title="Return to Hero Page"
        >
          <div className="w-7 h-7 bg-charcoal-900 rounded-sm flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-lime-600 transition-all">
            <Zap size={14} className="text-white" />
          </div>
          {expanded && (
            <span className="text-sm font-semibold tracking-wide text-charcoal-900 group-hover:text-lime-700 transition-colors">
              ARENA<span className="text-gray-400 group-hover:text-lime-600 transition-colors">+</span>
            </span>
          )}
        </button>

        <button
          onClick={() => setExpanded(!expanded)}
          className="ml-auto text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronRight size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`nav-item w-full text-left flex items-center justify-between ${activePage === id ? 'active' : ''}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon size={15} className="shrink-0" />
              {expanded && <span className="truncate">{label}</span>}
            </div>
            {expanded && id === 'research-studio' && inbox.length > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-charcoal-900 text-white shrink-0">
                {inbox.length}
              </span>
            )}
          </button>
        ))}

        {/* Channel shortcuts */}
        {expanded && channels.length > 0 && (
          <div className="pt-4">
            <p className="px-3 pb-1 text-xs font-medium text-gray-400 uppercase tracking-wider">
              Channels
            </p>
            {channels.slice(0, 5).map((ch) => (
              <button
                key={ch.id}
                onClick={() => onNavigate('channel', ch.id)}
                className="nav-item w-full text-left"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: ch.color || '#d1d5db' }}
                />
                <span className="truncate text-xs">{ch.title}</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Profile */}
      <div className="px-2 py-3 border-t border-gray-200">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-sm hover:bg-cream-200 transition-colors cursor-pointer">
          <div className="w-6 h-6 bg-charcoal-900 rounded-full flex items-center justify-center shrink-0">
            <User size={12} className="text-white" />
          </div>
          {expanded && (
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-charcoal-900 truncate">You</p>
              <p className="text-xs text-gray-400 truncate">Personal workspace</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
