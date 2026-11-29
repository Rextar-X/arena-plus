// src/pages/ChannelView.jsx
import { useState } from 'react';
import { Plus, Trash2, Edit3, ArrowLeft, Grid, List, Lock, Globe, Search, Download, Pin } from 'lucide-react';
import BlockCard from '../components/BlockCard';
import AddBlockModal from '../components/AddBlockModal';
import Modal from '../components/Modal';
import useStore from '../store/useStore';
import { formatRelativeTime } from '../utils/helpers';

export default function ChannelView({ channelId, channels, blocks, onNavigate }) {
  const channel = channels.find((c) => c.id === channelId);

  // Get all blocks for this channel — owned + connected
  const getBlocksByChannel = useStore((s) => s.getBlocksByChannel);
  const connections = useStore((s) => s.connections);
  const channelBlocks = getBlocksByChannel(channelId);

  const [showAddBlock, setShowAddBlock] = useState(false);
  const [showEditChannel, setShowEditChannel] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [gridView, setGridView] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  const createBlock = useStore((s) => s.createBlock);
  const deleteBlock = useStore((s) => s.deleteBlock);
  const updateChannel = useStore((s) => s.updateChannel);
  const deleteChannel = useStore((s) => s.deleteChannel);
  const pinnedBlockIds = useStore((s) => s.pinnedBlockIds);
  const trackView = useStore((s) => s.trackView);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  if (!channel) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8 text-center">
        <p className="text-gray-500">Channel not found.</p>
        <button onClick={() => onNavigate('channels')} className="btn-primary mt-4">Back to Channels</button>
      </div>
    );
  }

  // Track view safely in useEffect
  useEffect(() => {
    if (channel && channelId) {
      trackView('channel', channelId, channel.title);
    }
  }, [channelId, channel?.title, trackView]);

  const isConnectedBlock = (blockId) =>
    connections.some((c) => c.blockId === blockId && c.channelId === channelId);

  // Sort: pinned first, then by date
  const sortedBlocks = [...channelBlocks].sort((a, b) => {
    const aPinned = pinnedBlockIds.includes(a.id);
    const bPinned = pinnedBlockIds.includes(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const filteredBlocks = searchQuery
    ? sortedBlocks.filter((b) => {
        const sq = searchQuery.toLowerCase().trim();
        return (
          (b?.title || '').toLowerCase().includes(sq) ||
          (b?.content || '').toLowerCase().includes(sq) ||
          (b?.description || '').toLowerCase().includes(sq) ||
          (b?.url || '').toLowerCase().includes(sq)
        );
      })
    : sortedBlocks;

  const handleAddBlock = (data) => {
    createBlock({ channelId: channel.id, ...data });
    showToast('Block added!');
  };

  const handleDeleteBlock = (blockId) => {
    deleteBlock(blockId);
    showToast('Block deleted.', 'info');
  };

  const handleDeleteChannel = () => {
    deleteChannel(channel.id);
    onNavigate('channels');
  };

  const handleExport = () => {
    const data = { channel, blocks: channelBlocks };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${channel.title.replace(/\s+/g, '-').toLowerCase()}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Channel exported!');
  };

  const ownedCount = channelBlocks.filter((b) => !isConnectedBlock(b.id)).length;
  const connectedCount = channelBlocks.filter((b) => isConnectedBlock(b.id)).length;

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-sm shadow-[0_0_20px_rgba(163,230,53,0.3)] text-sm font-semibold transition-all ${
          toast.type === 'success' ? 'bg-lime-400 text-black' : 'bg-zinc-800 text-zinc-100 border border-zinc-700'
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Back + header */}
      <div className="mb-6">
        <button
          onClick={() => onNavigate('channels')}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-lime-400 transition-colors mb-4"
        >
          <ArrowLeft size={12} /> My Channels
        </button>

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-3 h-3 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: channel.color || '#a3e635' }} />
            <div>
              <h1 className="text-xl font-bold text-lime-400 tracking-tight">{channel.title}</h1>
              {channel.description && (
                <p className="text-sm text-zinc-400 mt-0.5 max-w-lg">{channel.description}</p>
              )}
              <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                <span>{ownedCount} block{ownedCount !== 1 ? 's' : ''}</span>
                {connectedCount > 0 && (
                  <span className="text-lime-400/80">{connectedCount} connected</span>
                )}
                <span>Updated {formatRelativeTime(channel.updatedAt)}</span>
                <span className="flex items-center gap-1">
                  {channel.isPublic ? <><Globe size={10} /> Public</> : <><Lock size={10} /> Private</>}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button onClick={handleExport} className="btn-ghost flex items-center gap-1.5" title="Export as JSON">
              <Download size={13} /> Export
            </button>
            <button onClick={() => setShowEditChannel(true)} className="btn-ghost flex items-center gap-1.5">
              <Edit3 size={13} /> Edit
            </button>
            <button onClick={() => setShowDeleteConfirm(true)} className="btn-ghost flex items-center gap-1.5 hover:text-red-400 hover:bg-red-950/30">
              <Trash2 size={13} /> Delete
            </button>
            <button onClick={() => setShowAddBlock(true)} className="btn-primary flex items-center gap-1.5">
              <Plus size={14} /> Add Block
            </button>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search blocks…"
            className="input-field pl-9 text-xs"
          />
        </div>
        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={() => setGridView(true)}
            className={`p-1.5 rounded-sm transition-colors ${gridView ? 'bg-zinc-800 text-lime-400' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <Grid size={15} />
          </button>
          <button
            onClick={() => setGridView(false)}
            className={`p-1.5 rounded-sm transition-colors ${!gridView ? 'bg-zinc-800 text-lime-400' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {/* Blocks */}
      {filteredBlocks.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-zinc-800 bg-[#0e1014] rounded-sm">
          {searchQuery ? (
            <p className="text-zinc-400 text-sm">No blocks match "{searchQuery}"</p>
          ) : (
            <>
              <Pin size={24} className="mx-auto text-zinc-600 mb-3" />
              <p className="text-zinc-400 text-sm mb-3">This channel is empty. Add your first block!</p>
              <button onClick={() => setShowAddBlock(true)} className="btn-primary">
                <Plus size={14} className="inline mr-1" /> Add Block
              </button>
            </>
          )}
        </div>
      ) : gridView ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredBlocks.map((blk) => (
            <BlockCard
              key={blk.id}
              block={blk}
              channels={channels}
              currentChannelId={channel.id}
              onDelete={() => handleDeleteBlock(blk.id)}
              isConnected={isConnectedBlock(blk.id)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-1 border border-zinc-800 rounded-sm overflow-hidden bg-[#0e1014]">
          {filteredBlocks.map((blk) => (
            <div key={blk.id} className="px-4 py-3 border-b border-zinc-800/60 last:border-0 flex items-center gap-4 hover:bg-[#14171d] group">
              {pinnedBlockIds.includes(blk.id) && (
                <Pin size={11} className="text-amber-400 shrink-0" />
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${
                blk.type === 'text' ? 'border-lime-500/30 text-lime-400 bg-lime-950/20' :
                blk.type === 'image' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20' :
                'border-cyan-500/30 text-cyan-400 bg-cyan-950/20'
              }`}>{blk.type}</span>
              <span className="flex-1 text-sm text-zinc-200 group-hover:text-lime-300 transition-colors truncate">{blk.title || blk.url || blk.content?.slice(0, 60) || 'Untitled'}</span>
              {isConnectedBlock(blk.id) && (
                <span className="text-xs text-lime-400/80 shrink-0">connected</span>
              )}
              <span className="text-xs text-zinc-500 shrink-0">{formatRelativeTime(blk.createdAt)}</span>
              <button onClick={() => handleDeleteBlock(blk.id)} className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-950/40 hover:text-red-400 rounded-sm text-zinc-500 transition-all">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Block Modal */}
      {showAddBlock && (
        <AddBlockModal onClose={() => setShowAddBlock(false)} onCreate={handleAddBlock} />
      )}

      {/* Edit Channel Modal */}
      {showEditChannel && (
        <EditChannelModal channel={channel} onClose={() => setShowEditChannel(false)} onUpdate={updateChannel} />
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <Modal title="Delete Channel" onClose={() => setShowDeleteConfirm(false)}>
          <p className="text-sm text-zinc-300 mb-4">
            Are you sure you want to delete <strong className="text-lime-400">{channel.title}</strong>? This will permanently delete the channel and all {ownedCount} block{ownedCount !== 1 ? 's' : ''} in it.
          </p>
          <div className="flex gap-2">
            <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleDeleteChannel} className="flex-1 px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-sm hover:bg-red-500 transition-colors">
              Delete Channel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function EditChannelModal({ channel, onClose, onUpdate }) {
  const [title, setTitle] = useState(channel.title);
  const [description, setDescription] = useState(channel.description);
  const [isPublic, setIsPublic] = useState(channel.isPublic || false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    onUpdate(channel.id, { title: title.trim(), description: description.trim(), isPublic });
    onClose();
  };

  return (
    <Modal title="Edit Channel" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Title *</label>
          <input autoFocus value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} className="input-field" maxLength={80} />
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="textarea-field" rows={3} maxLength={280} />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="rounded accent-lime-400"
          />
          <label htmlFor="isPublic" className="text-sm text-zinc-300 cursor-pointer">Make this channel public</label>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Save Changes</button>
        </div>
      </form>
    </Modal>
  );
}
