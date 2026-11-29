// src/components/ChannelCard.jsx
import { FileText, Image, Link as LinkIcon, Clock, Lock, Globe } from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

export default function ChannelCard({ channel, blocks, onClick }) {
  const previewBlocks = blocks.slice(0, 4);

  const BlockPreview = ({ block }) => {
    if (block.type === 'image') {
      return (
        <div className="aspect-square bg-[#14171d] overflow-hidden">
          <img
            src={block.url}
            alt={block.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentNode.classList.add('flex', 'items-center', 'justify-center');
              e.target.parentNode.innerHTML = '<span class="text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></span>';
            }}
          />
        </div>
      );
    }
    if (block.type === 'link') {
      return (
        <div className="aspect-square bg-[#111317] flex flex-col items-center justify-center gap-1 p-2">
          <LinkIcon size={16} className="text-[#a3e635]" />
          <span className="text-xs text-gray-400 text-center leading-tight truncate w-full">{block.title || block.url}</span>
        </div>
      );
    }
    return (
      <div className="aspect-square bg-[#111317] flex flex-col items-start justify-start p-2 overflow-hidden">
        <FileText size={12} className="text-[#bef264] mb-1 shrink-0" />
        <p className="text-xs text-gray-300 leading-snug line-clamp-4">{block.content}</p>
      </div>
    );
  };

  return (
    <button
      onClick={onClick}
      className="card text-left group w-full"
    >
      {/* Preview grid */}
      <div
        className="grid grid-cols-2 gap-px border-b border-[#1c2028] overflow-hidden rounded-t-sm"
        style={{ backgroundColor: channel.color || '#1a1d24' }}
      >
        {previewBlocks.length > 0 ? (
          previewBlocks.map((blk) => <BlockPreview key={blk.id} block={blk} />)
        ) : (
          <div className="col-span-2 h-24 flex items-center justify-center bg-[#111317]">
            <span className="text-xs text-gray-500">No blocks yet</span>
          </div>
        )}
        {/* Fill empty slots */}
        {previewBlocks.length > 0 && previewBlocks.length < 4 &&
          Array.from({ length: 4 - previewBlocks.length }).map((_, i) => (
            <div key={i} className="aspect-square bg-[#14171d]/60" />
          ))
        }
      </div>

      {/* Info */}
      <div className="p-3 bg-[#0e1014]">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-semibold text-[#f3f4f6] group-hover:text-[#a3e635] transition-colors leading-snug">
            {channel.title}
          </h3>
          {channel.isPublic
            ? <Globe size={12} className="text-gray-400 shrink-0 mt-0.5" />
            : <Lock size={12} className="text-gray-400 shrink-0 mt-0.5" />
          }
        </div>
        <p className="text-xs text-gray-400 leading-snug mb-2 line-clamp-2">{channel.description}</p>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="text-[#bef264] font-medium">{blocks.length} block{blocks.length !== 1 ? 's' : ''}</span>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {formatRelativeTime(channel.updatedAt)}
          </span>
        </div>
      </div>
    </button>
  );
}
