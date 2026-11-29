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
      className={`flex flex-col bg-[#0b0c10] border-r border-[#1a1d24] transition-all duration-200 ${expanded ? 'w-56' : 'w-14'} shrink-0 h-screen sticky top-0`}
    >
      {/* Logo - clicking returns to Hero page */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-[#1a1d24]">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 text-left group transition-all"
          title="Return to Hero Page"
        >
          <div className="w-7 h-7 bg-[#a3e635] rounded-sm flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-[#ccff00] transition-all shadow-[0_0_12px_rgba(163,230,53,0.35)]">
            <Zap size={14} className="text-[#08090a]" />
          </div>
          {expanded && (
            <span className="text-sm font-bold tracking-wider text-[#a3e635] group-hover:text-[#ccff00] transition-colors">
              ARENA<span className="text-gray-400 group-hover:text-[#a3e635] transition-colors">+</span>
            </span>
          )}
        </button>

        <button
          onClick={() => setExpanded(!expanded)}
          className="ml-auto text-gray-400 hover:text-[#a3e635] transition-colors"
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
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#a3e635] text-[#08090a] shrink-0">
                {inbox.length}
              </span>
            )}
          </button>
        ))}

        {/* Channel shortcuts */}
        {expanded && channels.length > 0 && (
          <div className="pt-4 border-t border-[#1a1d24] mt-2">
            <p className="px-3 pb-1 text-xs font-semibold text-[#bef264] uppercase tracking-wider">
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
                  style={{ backgroundColor: ch.color || '#a3e635' }}
                />
                <span className="truncate text-xs text-gray-300 hover:text-[#a3e635]">{ch.title}</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Profile */}
      <div className="px-2 py-3 border-t border-[#1a1d24]">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-sm hover:bg-[#151820] transition-colors cursor-pointer">
          <div className="w-6 h-6 bg-[#a3e635] rounded-full flex items-center justify-center shrink-0">
            <User size={12} className="text-[#08090a]" />
          </div>
          {expanded && (
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#a3e635] truncate">You</p>
              <p className="text-xs text-gray-400 truncate">Personal workspace</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
