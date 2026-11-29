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
        <h1 className="text-3xl font-semibold text-charcoal-900 leading-tight mb-2">
          Your space for connected ideas.
        </h1>
        <p className="text-gray-500 text-base mb-5">
          Collect, organize, and discover knowledge across all your channels.
        </p>
        <button onClick={onCreateChannel} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} />
          Create Channel
        </button>
      </div>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recently Viewed</h2>
            <Eye size={12} className="text-gray-400" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {recentlyViewed.map((item) => (
              <button
                key={`${item.type}-${item.id}`}
                onClick={() => onNavigate(item.type === 'channel' ? 'channel' : 'project', item.id)}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-sm text-sm hover:border-gray-300 hover:bg-cream-50 transition-all"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${item.type === 'channel' ? 'bg-blue-400' : 'bg-purple-400'}`} />
                <span className="text-charcoal-900 font-medium">{item.title}</span>
                <span className="text-xs text-gray-400">{formatRelativeTime(item.visitedAt)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recent Channels */}
      {recentChannels.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Channels</h2>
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
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm mb-10">
          <Layers size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm mb-3">You have no channels yet.</p>
          <button onClick={onCreateChannel} className="btn-primary">Create your first channel</button>
        </div>
      )}

      {/* Recent Blocks */}
      {recentBlocks.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Recently Added Blocks</h2>
          <div className="space-y-1 border border-gray-200 rounded-sm overflow-hidden bg-white">
            {recentBlocks.map((blk) => {
              const ch = channels.find((c) => c.id === blk.channelId);
              return (
                <button
                  key={blk.id}
                  onClick={() => ch && onNavigate('channel', ch.id)}
                  className="w-full px-4 py-3 text-left hover:bg-cream-100 transition-colors flex items-center gap-4 border-b border-gray-100 last:border-0"
                >
                  <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${
                    blk.type === 'text' ? 'border-blue-200 text-blue-600 bg-blue-50' :
                    blk.type === 'image' ? 'border-green-200 text-green-600 bg-green-50' :
                    'border-purple-200 text-purple-600 bg-purple-50'
                  }`}>{blk.type}</span>
                  <span className="flex-1 text-sm text-charcoal-900 truncate">{blk.title || blk.url || blk.content?.slice(0, 50) || 'Untitled'}</span>
                  <span className="text-xs text-gray-400 shrink-0">{ch?.title}</span>
                  <span className="text-xs text-gray-400 shrink-0 flex items-center gap-1">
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
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Explore</h2>
          <button onClick={() => onNavigate('explore')} className="btn-ghost flex items-center gap-1 text-xs">
            Discover more <ArrowRight size={12} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {exploreChannels.map((ch) => (
            <div
              key={ch.id}
              onClick={() => onNavigate('explore')}
              className="card overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
            >
              <div className="h-24 overflow-hidden">
                <ImageWithFallback
                  src={ch.thumbnail}
                  alt={ch.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3">
                <span className="text-xs text-gray-400">{ch.category}</span>
                <h3 className="text-sm font-medium text-charcoal-900 mt-0.5 leading-snug">{ch.title}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ch.description}</p>
                <p className="text-xs text-gray-400 mt-2">{ch.blockCount} blocks · @{ch.author}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
