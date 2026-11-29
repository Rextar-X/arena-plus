// src/components/BlockCard.jsx
import { useState } from 'react';
import { FileText, Image, Link as LinkIcon, Trash2, ExternalLink, Share2, Pin, PinOff, Edit3, X, Check } from 'lucide-react';
import useStore from '../store/useStore';

function ImageWithFallback({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100`}>
        <Image size={20} className="text-gray-300" />
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}

function BlockDetailModal({ block, channels, currentChannelId, onClose, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(block.title);
  const [editContent, setEditContent] = useState(block.content || block.description || block.url || '');
  const [connectingTo, setConnectingTo] = useState(false);

  const updateBlock = useStore((s) => s.updateBlock);
  const connectBlock = useStore((s) => s.connectBlock);
  const disconnectBlock = useStore((s) => s.disconnectBlock);
  const getChannelsForBlock = useStore((s) => s.getChannelsForBlock);
  const pinBlock = useStore((s) => s.pinBlock);
  const unpinBlock = useStore((s) => s.unpinBlock);
  const pinnedBlockIds = useStore((s) => s.pinnedBlockIds);
  const isPinned = pinnedBlockIds.includes(block.id);

  const blockChannels = getChannelsForBlock(block.id);
  const otherChannels = channels.filter(
    (ch) => ch.id !== block.channelId && !blockChannels.some((bc) => bc.id === ch.id)
  );

  const handleSaveEdit = () => {
    const updates = { title: editTitle };
    if (block.type === 'text') updates.content = editContent;
    if (block.type === 'image') updates.url = editContent;
    if (block.type === 'link') updates.description = editContent;
    updateBlock(block.id, updates);
    setEditing(false);
  };

  const handleConnect = (channelId) => {
    connectBlock(block.id, channelId);
    setConnectingTo(false);
  };

  const handleDisconnect = (channelId) => {
    disconnectBlock(block.id, channelId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-sm shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${
              block.type === 'text' ? 'border-blue-200 text-blue-600 bg-blue-50' :
              block.type === 'image' ? 'border-green-200 text-green-600 bg-green-50' :
              'border-purple-200 text-purple-600 bg-purple-50'
            }`}>
              {block.type === 'text' && <FileText size={10} />}
              {block.type === 'image' && <Image size={10} />}
              {block.type === 'link' && <LinkIcon size={10} />}
              {block.type}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => isPinned ? unpinBlock(block.id) : pinBlock(block.id)}
              className={`p-1.5 rounded-sm transition-colors ${isPinned ? 'text-amber-500 bg-amber-50' : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'}`}
              title={isPinned ? 'Unpin' : 'Pin to top'}
            >
              {isPinned ? <PinOff size={13} /> : <Pin size={13} />}
            </button>
            <button
              onClick={() => setEditing(!editing)}
              className="p-1.5 rounded-sm text-gray-400 hover:text-charcoal-900 hover:bg-cream-200 transition-colors"
              title="Edit block"
            >
              <Edit3 size={13} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-sm text-gray-400 hover:text-charcoal-900 hover:bg-cream-200 transition-colors"
            >
              <X size={13} />
            </button>
          </div>
        </div>

        <div className="px-5 py-4">
          {editing ? (
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="input-field w-full"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  {block.type === 'text' ? 'Content' : block.type === 'image' ? 'Image URL' : 'Description'}
                </label>
                {block.type === 'text' ? (
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="textarea-field w-full"
                    rows={5}
                  />
                ) : (
                  <input
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="input-field w-full"
                  />
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleSaveEdit} className="btn-primary flex-1 flex items-center justify-center gap-1">
                  <Check size={13} /> Save
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-4">
              {block.type === 'image' && (
                <ImageWithFallback
                  src={block.url}
                  alt={block.title}
                  className="w-full max-h-56 object-cover rounded-sm mb-3"
                />
              )}
              {block.title && (
                <h3 className="text-base font-semibold text-charcoal-900 mb-2">{block.title}</h3>
              )}
              {block.type === 'text' && block.content && (
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{block.content}</p>
              )}
              {block.type === 'link' && (
                <>
                  {block.description && (
                    <p className="text-sm text-gray-600 leading-relaxed mb-2">{block.description}</p>
                  )}
                  <a
                    href={block.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-800 transition-colors"
                  >
                    <ExternalLink size={13} />
                    <span className="truncate">{block.url}</span>
                  </a>
                </>
              )}
              {block.type === 'image' && block.description && (
                <p className="text-xs text-gray-500 mt-2">{block.description}</p>
              )}
            </div>
          )}

          {/* Channels this block appears in */}
          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Appears in</p>
              <button
                onClick={() => setConnectingTo(!connectingTo)}
                className="text-xs text-charcoal-900 font-medium flex items-center gap-1 hover:opacity-70 transition-opacity"
              >
                <Share2 size={11} /> Connect
              </button>
            </div>
            <div className="space-y-1.5">
              {blockChannels.map((ch) => (
                <div key={ch.id} className="flex items-center gap-2 px-3 py-2 bg-cream-50 border border-gray-200 rounded-sm group">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ch.color || '#d1d5db' }} />
                  <span className="text-sm text-charcoal-900 flex-1 truncate">{ch.title}</span>
                  {ch.id === block.channelId ? (
                    <span className="text-xs text-gray-400">home</span>
                  ) : (
                    <button
                      onClick={() => handleDisconnect(ch.id)}
                      className="text-xs text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-600"
                    >
                      disconnect
                    </button>
                  )}
                </div>
              ))}
            </div>

            {connectingTo && otherChannels.length > 0 && (
              <div className="mt-2 border border-gray-200 rounded-sm overflow-hidden">
                <p className="px-3 pt-2 pb-1 text-xs text-gray-400 font-medium bg-cream-50">Connect to channel</p>
                {otherChannels.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => handleConnect(ch.id)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-cream-100 transition-colors flex items-center gap-2 border-t border-gray-100 first:border-0"
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ch.color || '#d1d5db' }} />
                    <span className="truncate">{ch.title}</span>
                  </button>
                ))}
              </div>
            )}

            {connectingTo && otherChannels.length === 0 && (
              <p className="text-xs text-gray-400 mt-2">Already connected to all channels.</p>
            )}
          </div>

          {/* Delete */}
          <div className="border-t border-gray-100 pt-4 mt-4">
            <button
              onClick={() => { onDelete(); onClose(); }}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition-colors"
            >
              <Trash2 size={12} /> Delete block permanently
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BlockCard({ block, onDelete, channels, currentChannelId, isConnected }) {
  const [showDetail, setShowDetail] = useState(false);
  const pinnedBlockIds = useStore((s) => s.pinnedBlockIds);
  const isPinned = pinnedBlockIds.includes(block.id);

  return (
    <>
      <div
        className="card group relative flex flex-col overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => setShowDetail(true)}
      >
        {/* Pin indicator */}
        {isPinned && (
          <div className="absolute top-2 left-2 z-10">
            <Pin size={11} className="text-amber-500" />
          </div>
        )}

        {/* Connected badge */}
        {isConnected && (
          <div className="absolute top-2 right-2 z-10">
            <span className="text-xs bg-purple-100 text-purple-600 border border-purple-200 px-1.5 py-0.5 rounded-full">
              connected
            </span>
          </div>
        )}

        {/* Type indicator */}
        <div className="flex items-center px-3 pt-3 pb-2">
          <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${
            block.type === 'text'
              ? 'border-blue-200 text-blue-600 bg-blue-50'
              : block.type === 'image'
              ? 'border-green-200 text-green-600 bg-green-50'
              : 'border-purple-200 text-purple-600 bg-purple-50'
          }`}>
            {block.type === 'text' && <FileText size={10} />}
            {block.type === 'image' && <Image size={10} />}
            {block.type === 'link' && <LinkIcon size={10} />}
            {block.type}
          </span>
        </div>

        {/* Content */}
        <div className="px-3 pb-3 flex-1 flex flex-col">
          {block.type === 'image' && (
            <>
              <div className="rounded-sm overflow-hidden mb-2">
                <ImageWithFallback
                  src={block.url}
                  alt={block.title}
                  className="w-full object-cover max-h-48"
                />
              </div>
              {block.title && (
                <p className="text-sm font-medium text-charcoal-900 leading-snug">{block.title}</p>
              )}
              {block.description && (
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{block.description}</p>
              )}
            </>
          )}

          {block.type === 'text' && (
            <>
              {block.title && (
                <h4 className="text-sm font-medium text-charcoal-900 mb-1 leading-snug">{block.title}</h4>
              )}
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-6">{block.content}</p>
            </>
          )}

          {block.type === 'link' && (
            <>
              {block.title && (
                <h4 className="text-sm font-medium text-charcoal-900 mb-1 leading-snug">{block.title}</h4>
              )}
              {block.description && (
                <p className="text-xs text-gray-500 mb-2 line-clamp-3">{block.description}</p>
              )}
              <div
                className="mt-auto flex items-center gap-1 text-xs text-purple-600 truncate"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(block.url, '_blank', 'noopener noreferrer');
                }}
              >
                <ExternalLink size={11} />
                <span className="truncate hover:underline">{block.url}</span>
              </div>
            </>
          )}
        </div>

        {/* Click hint on hover */}
        <div className="absolute inset-0 ring-2 ring-transparent group-hover:ring-gray-200 rounded-sm transition-all pointer-events-none" />
      </div>

      {showDetail && (
        <BlockDetailModal
          block={block}
          channels={channels}
          currentChannelId={currentChannelId}
          onClose={() => setShowDetail(false)}
          onDelete={onDelete}
        />
      )}
    </>
  );
}
