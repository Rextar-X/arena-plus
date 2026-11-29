// src/components/AddBlockModal.jsx
import { useState } from 'react';
import { FileText, Image, Link as LinkIcon } from 'lucide-react';
import Modal from './Modal';

const TYPES = [
  { id: 'text', label: 'Text', icon: FileText, desc: 'Write a note or thought' },
  { id: 'image', label: 'Image', icon: Image, desc: 'Save an image URL' },
  { id: 'link', label: 'Link', icon: LinkIcon, desc: 'Save a website or resource' },
];

export default function AddBlockModal({ onClose, onCreate }) {
  const [type, setType] = useState('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (type === 'text' && !content.trim()) e.content = 'Content is required.';
    if (type === 'image' && !url.trim()) e.url = 'Image URL is required.';
    if (type === 'link' && !url.trim()) e.url = 'URL is required.';
    if (type === 'link' && url.trim() && !url.trim().startsWith('http')) e.url = 'URL must start with http:// or https://';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onCreate({ type, title: title.trim(), content: content.trim(), url: url.trim(), description: description.trim() });
    onClose();
  };

  return (
    <Modal title="Add a Block" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type selector */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-2">Block Type</label>
          <div className="grid grid-cols-3 gap-2">
            {TYPES.map(({ id, label, icon: Icon, desc }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setType(id); setErrors({}); }}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-sm border text-center transition-all ${
                  type === id
                    ? 'border-lime-400 bg-lime-400/10 text-lime-400 shadow-[0_0_12px_rgba(163,230,53,0.15)]'
                    : 'border-zinc-800 bg-[#14171d] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <Icon size={16} className={type === id ? 'text-lime-400' : 'text-zinc-500'} />
                <span className={`text-xs font-medium ${type === id ? 'text-lime-300' : 'text-zinc-400'}`}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Title (all types) */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Title {type === 'text' ? '(optional)' : '*'}</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Block title…"
            className="input-field"
            maxLength={120}
          />
        </div>

        {/* Content based on type */}
        {type === 'text' && (
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Content *</label>
            <textarea
              value={content}
              onChange={(e) => { setContent(e.target.value); setErrors({}); }}
              placeholder="Write your note or idea here…"
              className="textarea-field"
              rows={5}
            />
            {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content}</p>}
          </div>
        )}

        {(type === 'image' || type === 'link') && (
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              {type === 'image' ? 'Image URL *' : 'Website URL *'}
            </label>
            <input
              value={url}
              onChange={(e) => { setUrl(e.target.value); setErrors({}); }}
              placeholder={type === 'image' ? 'https://example.com/image.jpg' : 'https://example.com'}
              className="input-field"
            />
            {errors.url && <p className="mt-1 text-xs text-red-500">{errors.url}</p>}
          </div>
        )}

        {(type === 'image' || type === 'link') && (
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description…"
              className="textarea-field"
              rows={2}
            />
          </div>
        )}

        {/* Image preview */}
        {type === 'image' && url && (
          <div className="rounded-sm overflow-hidden border border-zinc-800 bg-[#14171d]">
            <img
              src={url}
              alt="Preview"
              className="w-full max-h-40 object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Add Block</button>
        </div>
      </form>
    </Modal>
  );
}
