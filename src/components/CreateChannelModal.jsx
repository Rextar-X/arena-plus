// src/components/CreateChannelModal.jsx
import { useState } from 'react';
import Modal from './Modal';

const CHANNEL_COLORS = [
  '#E8F4FD', '#FDF2E9', '#F0FDF4', '#FFF7ED',
  '#F3E8FF', '#FFF1F2', '#F0F9FF', '#FAFAF9',
];

export default function CreateChannelModal({ onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(CHANNEL_COLORS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Channel title is required.'); return; }
    if (title.trim().length < 2) { setError('Title must be at least 2 characters.'); return; }
    onCreate({ title: title.trim(), description: description.trim(), color });
    onClose();
  };

  return (
    <Modal title="Create New Channel" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Channel Title *</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(''); }}
            placeholder="e.g. Design Research"
            className="input-field"
            maxLength={80}
          />
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this channel about?"
            className="textarea-field"
            rows={3}
            maxLength={280}
          />
          <p className="mt-1 text-xs text-gray-400 text-right">{description.length}/280</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Channel Color</label>
          <div className="flex gap-2 flex-wrap">
            {CHANNEL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-sm border-2 transition-all ${color === c ? 'border-charcoal-900 scale-110' : 'border-transparent hover:border-gray-300'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Create Channel</button>
        </div>
      </form>
    </Modal>
  );
}
