// src/pages/Dashboard.jsx
import { useState } from 'react';
import { Plus, ArrowRight, Clock, Layers, Eye } from 'lucide-react';
import ChannelCard from '../components/ChannelCard';
import { SAMPLE_EXPLORE_CHANNELS } from '../data/sampleData';
import { formatRelativeTime } from '../utils/helpers';
import useStore from '../store/useStore';

function ImageWithFallback({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return <div className={`${className} bg-gray-100 flex items-center justify-center`}><Layers size={16} className="text-gray-300" /></div>;
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}

export default function Dashboard({ channels, blocks, onNavigate, onCreateChannel }) {
  const recentChannels = [...channels].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6);
  const recentBlocks = [...blocks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const exploreChannels = SAMPLE_EXPLORE_CHANNELS.slice(0, 3);
  const recentlyViewed = useStore((s) => s.recentlyViewed).slice(0, 5);

  const getChannelBlocks = (channelId) => blocks.filter((b) => b.channelId === channelId);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Hero */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-[#a3e635] leading-tight mb-2 tracking-tight">
          Your space for connected ideas.
        </h1>
        <p className="text-gray-400 text-base mb-5">
          Collect, organize, and discover knowledge across all your channels.
        </p>
        <button onClick={onCreateChannel} className="btn-primary flex items-center gap-2 text-sm shadow-[0_0_20px_rgba(163,230,53,0.3)]">
          <Plus size={15} />
          Create Channel
        </button>
      </div>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider">Recently Viewed</h2>
            <Eye size={12} className="text-[#a3e635]" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {recentlyViewed.map((item) => (
              <button
                key={`${item.type}-${item.id}`}
                onClick={() => onNavigate(item.type === 'channel' ? 'channel' : 'project', item.id)}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#0e1014] border border-[#1f242c] rounded-sm text-sm hover:border-[#a3e635]/50 hover:bg-[#151820] transition-all"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${item.type === 'channel' ? 'bg-[#a3e635]' : 'bg-[#ccff00]'}`} />
                <span className="text-[#f3f4f6] font-medium">{item.title}</span>
                <span className="text-xs text-gray-500">{formatRelativeTime(item.visitedAt)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recent Channels */}
      {recentChannels.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider">Recent Channels</h2>
            <button onClick={() => onNavigate('channels')} className="btn-ghost flex items-center gap-1 text-xs">
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {recentChannels.map((ch) => (
              <ChannelCard
                key={ch.id}
                channel={ch}
                blocks={getChannelBlocks(ch.id)}
                onClick={() => onNavigate('channel', ch.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {channels.length === 0 && (
        <div className="text-center py-16 border border-dashed border-[#222732] bg-[#0e1014]/50 rounded-sm mb-10">
          <Layers size={32} className="mx-auto text-gray-500 mb-3" />
          <p className="text-gray-400 text-sm mb-3">You have no channels yet.</p>
          <button onClick={onCreateChannel} className="btn-primary">Create your first channel</button>
        </div>
      )}

      {/* Recent Blocks */}
      {recentBlocks.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider mb-4">Recently Added Blocks</h2>
          <div className="space-y-1 border border-[#1f242c] rounded-sm overflow-hidden bg-[#0e1014]">
            {recentBlocks.map((blk) => {
              const ch = channels.find((c) => c.id === blk.channelId);
              return (
                <button
                  key={blk.id}
                  onClick={() => ch && onNavigate('channel', ch.id)}
                  className="w-full px-4 py-3 text-left hover:bg-[#151820] transition-colors flex items-center gap-4 border-b border-[#1a1d24] last:border-0 group"
                >
                  <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${
                    blk.type === 'text' ? 'border-lime-500/30 text-[#a3e635] bg-lime-950/40' :
                    blk.type === 'image' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/40' :
                    'border-cyan-500/30 text-cyan-400 bg-cyan-950/40'
                  }`}>{blk.type}</span>
                  <span className="flex-1 text-sm text-[#f3f4f6] truncate group-hover:text-[#a3e635] transition-colors">
                    {blk.title || blk.url || blk.content?.slice(0, 50) || 'Untitled'}
                  </span>
                  <span className="text-xs text-gray-500 shrink-0">{ch?.title}</span>
                  <span className="text-xs text-gray-500 shrink-0 flex items-center gap-1">
                    <Clock size={10} /> {formatRelativeTime(blk.createdAt)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Explore */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider">Explore</h2>
          <button onClick={() => onNavigate('explore')} className="btn-ghost flex items-center gap-1 text-xs">
            Discover more <ArrowRight size={12} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {exploreChannels.map((ch) => (
            <div
              key={ch.id}
              onClick={() => onNavigate('explore')}
              className="card overflow-hidden cursor-pointer hover:shadow-xl transition-all group bg-[#0e1014] border border-[#1f242c]"
            >
              <div className="h-24 overflow-hidden bg-[#14171d]">
                <ImageWithFallback
                  src={ch.thumbnail}
                  alt={ch.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                />
              </div>
              <div className="p-3">
                <span className="text-xs font-mono text-[#bef264]">{ch.category}</span>
                <h3 className="text-sm font-semibold text-[#f3f4f6] group-hover:text-[#a3e635] transition-colors mt-0.5 leading-snug">
                  {ch.title}
                </h3>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{ch.description}</p>
                <p className="text-xs text-gray-500 mt-2 font-mono">{ch.blockCount} blocks · @{ch.author}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
