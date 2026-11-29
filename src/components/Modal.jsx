// src/components/Modal.jsx
import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, children, onClose, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal-box ${maxWidth}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1f242c]">
          <h2 className="text-sm font-bold text-[#a3e635] tracking-wide">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-sm hover:bg-[#151820] text-gray-400 hover:text-[#a3e635] transition-colors">
            <X size={16} />
          </button>
        </div>
        {/* Body */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
