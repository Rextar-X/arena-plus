// src/pages/Explore.jsx
import { useState } from 'react';
import { X, ExternalLink, FileText, Image, Link as LinkIcon, Layers, Search } from 'lucide-react';
import { SAMPLE_EXPLORE_CHANNELS } from '../data/sampleData';

const CATEGORIES = ['All', 'Artificial Intelligence', 'Design', 'Architecture', 'Research', 'Creativity', 'Technology'];

const CATEGORY_COLORS = {
  'Artificial Intelligence': 'bg-blue-50 text-blue-700 border-blue-200',
  'Design': 'bg-purple-50 text-purple-700 border-purple-200',
  'Architecture': 'bg-amber-50 text-amber-700 border-amber-200',
  'Research': 'bg-green-50 text-green-700 border-green-200',
  'Creativity': 'bg-rose-50 text-rose-700 border-rose-200',
  'Technology': 'bg-cyan-50 text-cyan-700 border-cyan-200',
};

const CATEGORY_BG = {
  'Artificial Intelligence': '#E8F4FD',
  'Design': '#F3E8FD',
  'Architecture': '#FDF3E8',
  'Research': '#E8FDF3',
  'Creativity': '#FDE8EE',
  'Technology': '#E8F8FD',
};

function ImageWithFallback({ src, alt, className, category }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div
        className={`${className} flex items-center justify-center`}
        style={{ backgroundColor: CATEGORY_BG[category] || '#f3f4f6' }}
      >
        <Layers size={28} className="text-gray-300" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function ExploreChannelModal({ channel, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-sm shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image */}
        <div className="h-48 overflow-hidden relative">
          <ImageWithFallback
            src={channel.thumbnail}
            alt={channel.title}
            className="w-full h-full object-cover"
            category={channel.category}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center transition-colors shadow"
          >
            <X size={14} className="text-charcoal-900" />
          </button>
          <div className="absolute bottom-4 left-4 right-4">
            <span className={`inline-block px-2 py-0.5 text-xs rounded-full border mb-1.5 ${CATEGORY_COLORS[channel.category] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
              {channel.category}
            </span>
            <h2 className="text-lg font-semibold text-white leading-snug">{channel.title}</h2>
          </div>
        </div>

        {/* Meta */}
        <div className="px-5 pt-4 pb-3 border-b border-gray-100">
          <p className="text-sm text-gray-600 leading-relaxed">{channel.description}</p>
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
            <span>@{channel.author}</span>
            <span>{channel.blockCount} blocks</span>
          </div>
        </div>

        {/* Sample blocks */}
        {channel.blocks && channel.blocks.length > 0 && (
          <div className="px-5 pt-4 pb-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Sample Content</p>
            <div className="space-y-2">
              {channel.blocks.map((blk, i) => (
                <div key={i} className="border border-gray-200 rounded-sm p-3 bg-cream-50">
                  <div className="flex items-start gap-2">
                    {blk.type === 'text' && <FileText size={12} className="text-blue-500 mt-0.5 shrink-0" />}
                    {blk.type === 'image' && <Image size={12} className="text-green-500 mt-0.5 shrink-0" />}
                    {blk.type === 'link' && <LinkIcon size={12} className="text-purple-500 mt-0.5 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-charcoal-900">{blk.title}</p>
                      {blk.content && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{blk.content}</p>
                      )}
                      {blk.url && blk.type === 'link' && (
                        <a
                          href={blk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 flex items-center gap-1 text-xs text-purple-600 hover:underline truncate"
                        >
                          <ExternalLink size={10} />
                          <span className="truncate">{blk.url}</span>
                        </a>
                      )}
                      {blk.url && blk.type === 'image' && (
                        <img
                          src={blk.url}
                          alt={blk.title}
                          className="mt-2 w-full max-h-32 object-cover rounded-sm"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {channel.blockCount > channel.blocks.length && (
              <p className="text-xs text-gray-400 mt-3 text-center">
                + {channel.blockCount - channel.blocks.length} more blocks in this channel
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Explore() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState(null);

  const filtered = SAMPLE_EXPLORE_CHANNELS.filter((ch) => {
    const matchesCategory = activeCategory === 'All' || ch.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#a3e635] tracking-tight">Explore</h1>
        <p className="text-sm text-gray-400 mt-0.5">Discover curated research and creative channels</p>
      </div>

      {/* Search + category filter */}
      <div className="mb-6 space-y-3">
        <div className="relative max-w-sm">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3e635]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search channels…"
            className="input-field pl-9 text-sm w-full"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#a3e635]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                activeCategory === cat
                  ? 'bg-[#a3e635] text-[#08090a] font-bold border-[#a3e635] shadow-[0_0_12px_rgba(163,230,53,0.35)]'
                  : 'border-[#1c2028] bg-[#0e1014] text-gray-400 hover:border-[#a3e635]/50 hover:text-[#a3e635]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm">
          <Layers size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400 font-medium">No channels found</p>
          <p className="text-xs text-gray-400 mt-1">
            {searchQuery ? `No results for "${searchQuery}"` : `No channels in the "${activeCategory}" category yet.`}
          </p>
          <button
            onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}
            className="mt-4 btn-ghost text-xs border border-gray-200"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ch) => (
            <div
              key={ch.id}
              onClick={() => setSelectedChannel(ch)}
              className="card overflow-hidden group cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="h-36 overflow-hidden relative">
                <ImageWithFallback
                  src={ch.thumbnail}
                  alt={ch.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  category={ch.category}
                />
                <div className="absolute top-2 left-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${CATEGORY_COLORS[ch.category] || 'bg-white text-gray-600 border-gray-200'}`}>
                    {ch.category}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-400">@{ch.author}</span>
                </div>
                <h3 className="text-sm font-medium text-charcoal-900 leading-snug mb-1">{ch.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{ch.description}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">{ch.blockCount} blocks</span>
                  <span className="text-xs text-charcoal-900 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    View →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Channel detail modal */}
      {selectedChannel && (
        <ExploreChannelModal
          channel={selectedChannel}
          onClose={() => setSelectedChannel(null)}
        />
      )}
    </div>
  );
}
