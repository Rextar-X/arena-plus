// src/components/CreateChannelModal.jsx
import { useState } from 'react';
import Modal from './Modal';

const CHANNEL_COLORS = [
  '#152815', '#162232', '#26182e', '#2e2014',
  '#122828', '#1a1f2c', '#281818', '#1c2418',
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
          <label className="block text-xs font-semibold text-[#bef264] mb-1">Channel Title *</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(''); }}
            placeholder="e.g. Generative Design Systems"
            className="input-field"
            maxLength={80}
          />
          {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#bef264] mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this channel about?"
            className="textarea-field"
            rows={3}
            maxLength={280}
          />
          <p className="mt-1 text-xs text-gray-500 text-right">{description.length}/280</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#bef264] mb-2">Channel Palette</label>
          <div className="flex gap-2 flex-wrap">
            {CHANNEL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-sm border-2 transition-all ${color === c ? 'border-[#a3e635] scale-110 shadow-[0_0_10px_rgba(163,230,53,0.4)]' : 'border-[#222732] hover:border-gray-500'}`}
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
