// src/components/TopBar.jsx
import { useState, useRef, useEffect } from 'react';
import { Search, Plus, X, Layers, FileText, BookOpen, Sparkles } from 'lucide-react';
import useStore from '../store/useStore';
import useResearchStore from '../store/useResearchStore';

export default function TopBar({ onNavigate, onCreateChannel }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const search = useStore((s) => s.search);
  const channels = useStore((s) => s.channels);
  const projects = useResearchStore((s) => s.projects);
  const notes = useResearchStore((s) => s.notes);
  const ref = useRef();

  useEffect(() => {
    if (query.trim().length > 1) {
      const q = query.toLowerCase();
      const baseResults = search(query);

      // Also search research projects and notes
      const matchedProjects = projects.filter(
        (p) => p.title.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      );
      const matchedNotes = notes.filter(
        (n) => (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q)
      );

      setResults({ ...baseResults, projects: matchedProjects, notes: matchedNotes });
      setOpen(true);
    } else {
      setResults(null);
      setOpen(false);
    }
  }, [query, search, projects, notes]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getChannelTitle = (channelId) => {
    const ch = channels.find((c) => c.id === channelId);
    return ch ? ch.title : 'Unknown';
  };

  const hasResults = results && (
    results.channels.length > 0 ||
    results.blocks.length > 0 ||
    results.projects?.length > 0 ||
    results.notes?.length > 0
  );

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 px-6 py-3 bg-cream-100/80 backdrop-blur-sm border-b border-gray-200">
      {/* Search */}
      <div className="flex-1 max-w-xl relative" ref={ref}>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => { setFocused(true); if (query.trim().length > 1) setOpen(true); }}
            onBlur={() => setFocused(false)}
            placeholder="Search channels, blocks, projects…"
            className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-sm bg-white focus:outline-none focus:border-gray-400 transition-colors"
          />
          {query && (
            <button onClick={() => { setQuery(''); setOpen(false); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-sm shadow-lg z-50 max-h-96 overflow-y-auto">
            {!hasResults ? (
              <p className="px-4 py-6 text-sm text-gray-400 text-center">No results for "{query}"</p>
            ) : (
              <>
                {results.channels.length > 0 && (
                  <div>
                    <p className="px-4 pt-3 pb-1 text-xs font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers size={10} /> Channels
                    </p>
                    {results.channels.map((ch) => (
                      <button
                        key={ch.id}
                        className="w-full px-4 py-2.5 text-left hover:bg-cream-100 flex items-center gap-3 transition-colors"
                        onClick={() => { onNavigate('channel', ch.id); setOpen(false); setQuery(''); }}
                      >
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ch.color || '#d1d5db' }} />
                        <div>
                          <p className="text-sm font-medium text-charcoal-900">{ch.title}</p>
                          {ch.description && (
                            <p className="text-xs text-gray-400 truncate">{ch.description}</p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results.blocks.length > 0 && (
                  <div className="border-t border-gray-100">
                    <p className="px-4 pt-3 pb-1 text-xs font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText size={10} /> Blocks
                    </p>
                    {results.blocks.slice(0, 5).map((blk) => (
                      <button
                        key={blk.id}
                        className="w-full px-4 py-2.5 text-left hover:bg-cream-100 transition-colors"
                        onClick={() => { onNavigate('channel', blk.channelId); setOpen(false); setQuery(''); }}
                      >
                        <div className="flex items-start gap-3">
                          <span className={`mt-0.5 px-1.5 py-0.5 text-xs rounded-sm border ${
                            blk.type === 'text' ? 'border-blue-200 text-blue-600 bg-blue-50' :
                            blk.type === 'image' ? 'border-green-200 text-green-600 bg-green-50' :
                            'border-purple-200 text-purple-600 bg-purple-50'
                          }`}>{blk.type}</span>
                          <div className="overflow-hidden">
                            <p className="text-sm font-medium text-charcoal-900 truncate">{blk.title || blk.url || 'Untitled'}</p>
                            <p className="text-xs text-gray-400 truncate">in {getChannelTitle(blk.channelId)}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results.projects?.length > 0 && (
                  <div className="border-t border-gray-100">
                    <p className="px-4 pt-3 pb-1 text-xs font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen size={10} /> Research Projects
                    </p>
                    {results.projects.map((proj) => (
                      <button
                        key={proj.id}
                        className="w-full px-4 py-2.5 text-left hover:bg-cream-100 transition-colors"
                        onClick={() => { onNavigate('project', proj.id); setOpen(false); setQuery(''); }}
                      >
                        <p className="text-sm font-medium text-charcoal-900">{proj.title}</p>
                        {proj.description && (
                          <p className="text-xs text-gray-400 truncate">{proj.description}</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {results.notes?.length > 0 && (
                  <div className="border-t border-gray-100">
                    <p className="px-4 pt-3 pb-1 text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Research Notes
                    </p>
                    {results.notes.slice(0, 3).map((note) => {
                      const proj = projects.find((p) => p.id === note.projectId);
                      return (
                        <button
                          key={note.id}
                          className="w-full px-4 py-2.5 text-left hover:bg-cream-100 transition-colors"
                          onClick={() => { if (proj) onNavigate('project', proj.id); setOpen(false); setQuery(''); }}
                        >
                          <p className="text-sm font-medium text-charcoal-900 truncate">{note.title || 'Untitled Note'}</p>
                          {proj && <p className="text-xs text-gray-400">in {proj.title}</p>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => onNavigate('landing')}
          className="btn-secondary flex items-center gap-1.5 text-xs text-charcoal-800 border border-gray-200 hover:border-charcoal-400 px-3 py-1.5 rounded-sm"
          title="Open interactive 3D Hero Landing Page"
        >
          <Sparkles size={13} className="text-amber-500" />
          <span>3D Hero</span>
        </button>

        <button
          onClick={onCreateChannel}
          className="btn-primary flex items-center gap-1.5 shrink-0"
        >
          <Plus size={14} />
          <span>New Channel</span>
        </button>
      </div>
    </header>
  );
}
