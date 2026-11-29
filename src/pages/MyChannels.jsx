// src/pages/MyChannels.jsx
import { useState } from 'react';
import { Plus, Search, Layers } from 'lucide-react';
import ChannelCard from '../components/ChannelCard';

export default function MyChannels({ channels, blocks, onNavigate, onCreateChannel }) {
  const [query, setQuery] = useState('');

  const filtered = query
    ? (channels || []).filter((ch) => {
        const q = query.toLowerCase().trim();
        return (
          (ch?.title || '').toLowerCase().includes(q) ||
          (ch?.description || '').toLowerCase().includes(q)
        );
      })
    : (channels || []);

  const getChannelBlocks = (channelId) => blocks.filter((b) => b.channelId === channelId);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#a3e635] tracking-tight">My Channels</h1>
          <p className="text-sm text-gray-400 mt-0.5">{channels.length} channel{channels.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={onCreateChannel} className="btn-primary flex items-center gap-1.5 shadow-[0_0_15px_rgba(163,230,53,0.3)]">
          <Plus size={14} /> New Channel
        </button>
      </div>

      {/* Search */}
      {channels.length > 0 && (
        <div className="relative mb-6 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3e635]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter channels…"
            className="input-field pl-9"
          />
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        channels.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-gray-200 rounded-sm">
            <Layers size={36} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm mb-4">No channels yet. Create your first one!</p>
            <button onClick={onCreateChannel} className="btn-primary">Create Channel</button>
          </div>
        ) : (
          <p className="text-gray-400 text-sm py-8 text-center">No channels match "{query}"</p>
        )
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {filtered.map((ch) => (
            <ChannelCard
              key={ch.id}
              channel={ch}
              blocks={getChannelBlocks(ch.id)}
              onClick={() => onNavigate('channel', ch.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
