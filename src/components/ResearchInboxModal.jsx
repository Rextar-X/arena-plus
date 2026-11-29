// src/components/ResearchInboxModal.jsx
// Global Research Inbox allowing temporary capture of links, text, and ARENA+ blocks before assigning to a project
import { useState } from 'react';
import {
  Inbox, Plus, Trash2, ArrowRight, ExternalLink, Link as LinkIcon,
  FileText, Search, X, Check, BookOpen
} from 'lucide-react';
import Modal from './Modal';
import useResearchStore from '../store/useResearchStore';
import useStore from '../store/useStore';
import { formatRelativeTime } from '../utils/helpers';

export default function ResearchInboxModal({ onClose, onOpenProject }) {
  const inbox = useResearchStore((s) => s.inbox);
  const projects = useResearchStore((s) => s.projects);
  const addToInbox = useResearchStore((s) => s.addToInbox);
  const removeFromInbox = useResearchStore((s) => s.removeFromInbox);
  const assignInboxItemToProject = useResearchStore((s) => s.assignInboxItemToProject);
  const arenaBlocks = useStore((s) => s.blocks);

  const [adding, setAdding] = useState(false);
  const [tab, setTab] = useState('new'); // 'new' | 'arena'
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBlockId, setSelectedBlockId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [assigningItemId, setAssigningItemId] = useState(null);

  const handleAdd = (e) => {
    e.preventDefault();
    if (tab === 'new') {
      if (!title.trim()) return;
      addToInbox({
        type: url.trim() ? 'link' : 'text',
        title: title.trim(),
        url: url.trim(),
        content: content.trim(),
        description: description.trim(),
      });
    } else {
      const blk = arenaBlocks.find((b) => b.id === selectedBlockId);
      if (!blk) return;
      addToInbox({
        type: blk.type || 'block',
        title: blk.title || blk.url || 'ARENA+ Block',
        url: blk.url || '',
        content: blk.content || blk.description || '',
        description: `Imported from channel block`,
        blockId: blk.id,
      });
    }

    setTitle('');
    setUrl('');
    setContent('');
    setDescription('');
    setAdding(false);
  };

  const handleAssign = (itemId) => {
    if (!selectedProjectId) return;
    assignInboxItemToProject(itemId, selectedProjectId);
    setAssigningItemId(null);
  };

  const filteredInbox = inbox.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.content?.toLowerCase().includes(q)
    );
  });

  return (
    <Modal title="Research Inbox" onClose={onClose} maxWidth="max-w-2xl">
      <div className="space-y-4">
        {/* Description bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <p className="text-xs text-gray-500">
            Temporarily capture research links, raw quotes, or channel blocks before assigning them to a project.
          </p>
          {!adding && (
            <button
              onClick={() => setAdding(true)}
              className="btn-primary text-xs flex items-center gap-1 shrink-0 self-start sm:self-center"
            >
              <Plus size={13} /> Add to Inbox
            </button>
          )}
        </div>

        {/* Add Item Drawer */}
        {adding && (
          <form onSubmit={handleAdd} className="bg-cream-50 border border-gray-200 rounded-sm p-4 space-y-3">
            <div className="flex border-b border-gray-200 gap-3 pb-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTab('new')}
                className={`pb-1 border-b-2 transition-colors ${tab === 'new' ? 'border-charcoal-900 text-charcoal-900' : 'border-transparent text-gray-400'}`}
              >
                New Entry
              </button>
              <button
                type="button"
                onClick={() => setTab('arena')}
                className={`pb-1 border-b-2 transition-colors ${tab === 'arena' ? 'border-charcoal-900 text-charcoal-900' : 'border-transparent text-gray-400'}`}
              >
                From ARENA+ Blocks
              </button>
            </div>

            {tab === 'new' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
                  <input
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Clean Energy Microgrid Paper"
                    className="input-field text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">URL (optional)</label>
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Pasted Content or Raw Notes</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Quick thoughts, excerpt, or notes..."
                    className="textarea-field text-xs"
                    rows={3}
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Select a block</label>
                <div className="max-h-40 overflow-y-auto space-y-1 bg-white border border-gray-200 rounded-sm p-2">
                  {arenaBlocks.map((blk) => (
                    <label
                      key={blk.id}
                      className={`flex items-center gap-2 p-1.5 rounded-sm cursor-pointer text-xs ${
                        selectedBlockId === blk.id ? 'bg-cream-200' : 'hover:bg-cream-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="inbox-blk"
                        value={blk.id}
                        checked={selectedBlockId === blk.id}
                        onChange={() => setSelectedBlockId(blk.id)}
                      />
                      <span className="truncate">{blk.title || blk.url || 'Untitled Block'}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-1">
              <button type="button" onClick={() => setAdding(false)} className="btn-secondary text-xs py-1 px-3">
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs py-1 px-4">
                Save to Inbox
              </button>
            </div>
          </form>
        )}

        {/* Search Inbox */}
        {inbox.length > 0 && (
          <div className="relative">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter inbox items..."
              className="input-field pl-8 text-xs w-full"
            />
          </div>
        )}

        {/* Items List */}
        <div className="space-y-2 max-h-[380px] overflow-y-auto">
          {filteredInbox.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-200 rounded-sm text-xs text-gray-400">
              <Inbox size={28} className="mx-auto text-gray-300 mb-2" />
              Your Research Inbox is empty. Add temporary notes or articles here anytime.
            </div>
          ) : (
            filteredInbox.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-sm p-3 hover:border-gray-300 transition-all text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 bg-cream-200 text-charcoal-900 rounded-sm">
                      {item.type}
                    </span>
                    <span className="text-[10px] text-gray-400">{formatRelativeTime(item.addedAt)}</span>
                  </div>
                  <p className="font-semibold text-charcoal-900 leading-snug truncate">{item.title}</p>
                  {item.content && (
                    <p className="text-gray-500 line-clamp-1 mt-0.5">{item.content}</p>
                  )}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-600 hover:underline flex items-center gap-1 mt-0.5 truncate"
                    >
                      <ExternalLink size={10} /> {item.url}
                    </a>
                  )}
                </div>

                {/* Assign to Project */}
                <div className="flex items-center gap-2 shrink-0">
                  {assigningItemId === item.id ? (
                    <div className="flex items-center gap-1">
                      <select
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        className="text-xs border border-gray-200 rounded-sm px-2 py-1 bg-white"
                      >
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleAssign(item.id)}
                        className="btn-primary text-xs py-1 px-2.5"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setAssigningItemId(null)}
                        className="btn-secondary text-xs py-1 px-2"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAssigningItemId(item.id)}
                      className="btn-secondary text-xs py-1 px-2.5 flex items-center gap-1"
                    >
                      <BookOpen size={11} /> Move to Project
                    </button>
                  )}

                  <button
                    onClick={() => removeFromInbox(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-sm"
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
