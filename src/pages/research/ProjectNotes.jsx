// src/pages/research/ProjectNotes.jsx
// Summary and Notes Studio with 4 formats, clickable source references, confidence system, and Markdown export
import { useState } from 'react';
import {
  Plus, Edit3, Trash2, Save, X, FileText, AlertCircle,
  Download, Tag, Link as LinkIcon, ExternalLink, Zap,
  CheckSquare, BookOpen, ShieldCheck, Sparkles, Search, Filter
} from 'lucide-react';
import Modal from '../../components/Modal';
import { formatRelativeTime } from '../../utils/helpers';

const FORMATS = [
  { id: 'all', label: 'All Formats' },
  { id: 'quick', label: 'Quick Summary' },
  { id: 'detailed', label: 'Detailed Summary' },
  { id: 'findings', label: 'Key Findings' },
  { id: 'revision', label: 'Revision Notes' },
];

const FORMAT_BADGES = {
  quick: { label: 'Quick Summary', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  detailed: { label: 'Detailed Summary', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  findings: { label: 'Key Findings', color: 'bg-green-50 text-green-700 border-green-200' },
  revision: { label: 'Revision Notes', color: 'bg-amber-50 text-amber-700 border-amber-200' },
};

const CONFIDENCE_BADGES = {
  verified: { label: 'Verified', color: 'bg-green-50 text-green-700 border-green-200' },
  needs_evidence: { label: 'Needs Evidence', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  unverified: { label: 'Unverified', color: 'bg-gray-100 text-gray-600 border-gray-200' },
};

function downloadMarkdownFile(content, filename) {
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function NoteEditor({ note, sources, onSave, onCancel }) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [format, setFormat] = useState(note?.format || 'detailed');
  const [confidence, setConfidence] = useState(note?.confidence || 'unverified');
  const [selectedSources, setSelectedSources] = useState(note?.sourceIds || []);
  const [tagsInput, setTagsInput] = useState((note?.tags || []).join(', '));
  const [error, setError] = useState('');

  const toggleSource = (sourceId) => {
    setSelectedSources((prev) =>
      prev.includes(sourceId) ? prev.filter((id) => id !== sourceId) : [...prev, sourceId]
    );
  };

  const handleSave = () => {
    if (!content.trim()) { setError('Note content cannot be empty.'); return; }
    const tags = tagsInput.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    onSave({
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      format,
      confidence,
      sourceIds: selectedSources,
      tags,
    });
  };

  return (
    <div className="bg-white border border-gray-300 rounded-sm p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="text-sm font-semibold text-charcoal-900">
          {note ? 'Edit Research Note' : 'Create New Note'}
        </h3>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <X size={15} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Note Title</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Unit Economics & Pricing Findings"
            className="input-field text-sm font-medium"
            maxLength={120}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="input-field text-xs"
            >
              <option value="quick">Quick Summary</option>
              <option value="detailed">Detailed Summary</option>
              <option value="findings">Key Findings</option>
              <option value="revision">Revision Notes</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Confidence</label>
            <select
              value={confidence}
              onChange={(e) => setConfidence(e.target.value)}
              className="input-field text-xs"
            >
              <option value="unverified">Unverified</option>
              <option value="needs_evidence">Needs Evidence</option>
              <option value="verified">Verified</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Note Content (Markdown supported)</label>
        <textarea
          value={content}
          onChange={(e) => { setContent(e.target.value); setError(''); }}
          placeholder="Write your research synthesis. Use ## for headings, - for bullet lists, and **bold** for key concepts."
          className="textarea-field text-sm leading-relaxed"
          rows={9}
        />
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1.5">
          Link to Research Sources (maintains traceability)
        </label>
        {sources.length === 0 ? (
          <p className="text-xs text-gray-400">No sources in this project yet.</p>
        ) : (
          <div className="flex gap-1.5 flex-wrap max-h-28 overflow-y-auto p-1.5 border border-gray-200 rounded-sm bg-cream-50/50">
            {sources.map((s) => {
              const selected = selectedSources.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSource(s.id)}
                  className={`text-xs px-2.5 py-1 rounded-sm border transition-all text-left flex items-center gap-1.5 ${
                    selected
                      ? 'bg-charcoal-900 text-white border-charcoal-900 font-medium'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <LinkIcon size={10} />
                  <span className="truncate max-w-[200px]">{s.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Tags (comma-separated)</label>
        <input
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="e.g. market-size, pricing, competitors"
          className="input-field text-xs"
        />
      </div>

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <button onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button onClick={handleSave} className="btn-primary flex-1 flex items-center justify-center gap-1.5">
          <Save size={13} /> Save Note
        </button>
      </div>
    </div>
  );
}

function SourceDetailModal({ source, onClose }) {
  return (
    <Modal title={`Source Reference: ${source.title}`} onClose={onClose} maxWidth="max-w-lg">
      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-cream-200 font-semibold text-charcoal-900 text-[10px]">
            {source.category || 'Source'}
          </span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500">{source.readingStatus || 'to_read'}</span>
        </div>

        {source.url && (
          <div>
            <p className="font-semibold text-gray-600 mb-0.5">Original URL:</p>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-600 hover:underline flex items-center gap-1"
            >
              <ExternalLink size={11} /> {source.url}
            </a>
          </div>
        )}

        {source.content && (
          <div>
            <p className="font-semibold text-gray-600 mb-1">Extracted Excerpt:</p>
            <div className="bg-cream-50 p-2.5 rounded-sm border border-gray-200 text-gray-700 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
              {source.content}
            </div>
          </div>
        )}

        {source.personalAnnotations && (
          <div>
            <p className="font-semibold text-gray-600 mb-1">Annotations:</p>
            <p className="text-gray-600 bg-white p-2 rounded-sm border border-gray-100">{source.personalAnnotations}</p>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button onClick={onClose} className="btn-secondary text-xs py-1 px-4">
            Close Preview
          </button>
        </div>
      </div>
    </Modal>
  );
}

function NoteCard({
  note,
  sources,
  onEdit,
  onDelete,
  onOpenSourceModal,
  onConvertTask,
  onConvertFlashcard,
  onConvertGap,
}) {
  const [editing, setEditing] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const linkedSources = sources.filter((s) => note.sourceIds?.includes(s.id));
  const formatBadge = FORMAT_BADGES[note.format] || FORMAT_BADGES.detailed;
  const confBadge = CONFIDENCE_BADGES[note.confidence] || CONFIDENCE_BADGES.unverified;

  const renderContent = (text) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) return <h3 key={i} className="text-sm font-semibold text-charcoal-900 mt-3 mb-1 first:mt-0">{line.slice(3)}</h3>;
      if (line.startsWith('# ')) return <h2 key={i} className="text-base font-semibold text-charcoal-900 mt-3 mb-1 first:mt-0">{line.slice(2)}</h2>;
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <div key={i} className="flex gap-2 my-0.5 ml-2">
            <span className="text-charcoal-900 font-bold shrink-0">·</span>
            <span className="text-xs text-gray-700">{line.slice(2)}</span>
          </div>
        );
      }
      if (line.startsWith('| ')) return <p key={i} className="text-xs font-mono text-gray-600 my-0.5 bg-gray-50 px-2 py-0.5 rounded">{line}</p>;
      if (line.trim() === '') return <div key={i} className="h-1.5" />;
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="text-xs text-gray-700 leading-relaxed">
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**')
              ? <strong key={j} className="font-semibold text-charcoal-900">{part.slice(2, -2)}</strong>
              : part
          )}
        </p>
      );
    });
  };

  const handleExportSingleNote = () => {
    const md = `# ${note.title}\n\n*Format: ${note.format || 'detailed'} | Confidence: ${note.confidence || 'unverified'}*\n\n${note.content}\n`;
    downloadMarkdownFile(md, `${note.title.toLowerCase().replace(/\s+/g, '-')}.md`);
  };

  if (editing) {
    return (
      <NoteEditor
        note={note}
        sources={sources}
        onSave={(data) => { onEdit(note.id, data); setEditing(false); }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-sm overflow-hidden hover:border-gray-300 transition-all shadow-2xs group">
      {/* Header bar */}
      <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <FileText size={14} className="text-charcoal-900 shrink-0" />
          <h3 className="text-sm font-semibold text-charcoal-900 leading-tight truncate">{note.title}</h3>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${formatBadge.color}`}>
            {formatBadge.label}
          </span>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${confBadge.color}`}>
            {confBadge.label}
          </span>
        </div>

        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <span className="text-[11px] text-gray-400 mr-2">{formatRelativeTime(note.updatedAt)}</span>
          <button
            onClick={handleExportSingleNote}
            className="p-1 hover:bg-cream-100 rounded-sm text-gray-400 hover:text-charcoal-900 transition-colors"
            title="Export this note as Markdown"
          >
            <Download size={13} />
          </button>
          <button
            onClick={() => onConvertTask({
              projectId: note.projectId,
              title: `Action from note: ${note.title}`,
              description: note.content.slice(0, 150),
              relatedNoteId: note.id,
            })}
            className="p-1 hover:bg-cream-100 rounded-sm text-gray-400 hover:text-charcoal-900 transition-colors"
            title="Convert into Task"
          >
            <CheckSquare size={13} />
          </button>
          <button
            onClick={() => onConvertFlashcard({
              projectId: note.projectId,
              question: `Key insight from "${note.title}"?`,
              answer: note.content.slice(0, 200),
            })}
            className="p-1 hover:bg-cream-100 rounded-sm text-gray-400 hover:text-charcoal-900 transition-colors"
            title="Convert into Flashcard"
          >
            <Zap size={13} />
          </button>
          <button
            onClick={() => setEditing(true)}
            className="p-1 hover:bg-cream-100 rounded-sm text-gray-400 hover:text-charcoal-900 transition-colors"
            title="Edit note"
          >
            <Edit3 size={13} />
          </button>
          <button
            onClick={() => setShowDelete(true)}
            className="p-1 hover:bg-red-50 rounded-sm text-gray-400 hover:text-red-500 transition-colors"
            title="Delete note"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Note Body */}
      <div className="p-4 space-y-2">
        <div className="leading-relaxed">{renderContent(note.content)}</div>

        {/* Linked Source References */}
        {linkedSources.length > 0 && (
          <div className="pt-3 border-t border-gray-100">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <LinkIcon size={10} /> Linked Sources ({linkedSources.length})
            </p>
            <div className="flex gap-1.5 flex-wrap">
              {linkedSources.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onOpenSourceModal(s)}
                  className="text-xs px-2.5 py-1 bg-cream-50 hover:bg-cream-200 border border-gray-200 rounded-sm text-charcoal-900 font-medium transition-colors flex items-center gap-1"
                >
                  <span className="truncate max-w-[180px]">{s.title}</span>
                  <ExternalLink size={10} className="text-gray-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {note.tags && note.tags.length > 0 && (
          <div className="flex items-center gap-1.5 pt-2 flex-wrap">
            <Tag size={10} className="text-gray-400" />
            {note.tags.map((t) => (
              <span key={t} className="text-[10px] bg-cream-100 border border-gray-200 px-2 py-0.5 rounded-sm text-gray-600">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {showDelete && (
        <Modal title="Delete Research Note" onClose={() => setShowDelete(false)}>
          <p className="text-sm text-gray-600 mb-4">
            Are you sure you want to permanently delete <strong>{note.title}</strong>?
          </p>
          <div className="flex gap-2">
            <button onClick={() => setShowDelete(false)} className="btn-secondary flex-1">Cancel</button>
            <button
              onClick={() => { onDelete(note.id); setShowDelete(false); }}
              className="flex-1 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-sm hover:bg-red-700 transition-colors"
            >
              Delete Note
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function ProjectNotes({
  projectId,
  notes,
  sources,
  onCreate,
  onEdit,
  onDelete,
  onConvertIntoTask,
  onConvertIntoFlashcard,
  onConvertIntoGap,
}) {
  const [creating, setCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFormat, setActiveFormat] = useState('all');
  const [previewingSource, setPreviewingSource] = useState(null);

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      n.title?.toLowerCase().includes(q) ||
      n.content?.toLowerCase().includes(q) ||
      (n.tags && n.tags.some((t) => t.toLowerCase().includes(q)));
    const matchesFormat = activeFormat === 'all' || n.format === activeFormat;
    return matchesSearch && matchesFormat;
  });

  const handleExportAllNotes = () => {
    if (notes.length === 0) return;
    const lines = [`# Research Notes & Synthesis\n`];
    notes.forEach((n) => {
      lines.push(`## ${n.title}\n`);
      lines.push(`*Format: ${n.format || 'detailed'} | Confidence: ${n.confidence || 'unverified'}*\n`);
      lines.push(`${n.content}\n\n---\n`);
    });
    downloadMarkdownFile(lines.join('\n'), `project-${projectId}-notes.md`);
  };

  return (
    <div className="space-y-5">
      {/* ── Top Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, synthesis, tags..."
              className="input-field pl-9 text-xs w-full"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportAllNotes}
            disabled={notes.length === 0}
            className="btn-secondary text-xs flex items-center gap-1.5 disabled:opacity-50"
            title="Download all notes as Markdown"
          >
            <Download size={13} /> Export Markdown
          </button>

          {!creating && (
            <button
              onClick={() => setCreating(true)}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Plus size={13} /> Create Note
            </button>
          )}
        </div>
      </div>

      {/* Format Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {FORMATS.map((fmt) => (
          <button
            key={fmt.id}
            onClick={() => setActiveFormat(fmt.id)}
            className={`text-[11px] px-2.5 py-1 rounded-full border whitespace-nowrap transition-colors ${
              activeFormat === fmt.id
                ? 'bg-charcoal-900 text-white border-charcoal-900 font-semibold'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {fmt.label}
          </button>
        ))}
      </div>

      {/* Create Note Inline Form */}
      {creating && (
        <NoteEditor
          sources={sources}
          onSave={(data) => {
            onCreate({ ...data, projectId });
            setCreating(false);
          }}
          onCancel={() => setCreating(false)}
        />
      )}

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm bg-white">
          <FileText size={32} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-700">No notes found.</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Synthesize key takeaways, write comparative analyses, or draft revision notes.
          </p>
          {!creating && (
            <button onClick={() => setCreating(true)} className="btn-primary text-xs">
              <Plus size={13} className="inline mr-1" /> Create First Note
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              sources={sources}
              onEdit={onEdit}
              onDelete={onDelete}
              onOpenSourceModal={(s) => setPreviewingSource(s)}
              onConvertTask={onConvertIntoTask}
              onConvertFlashcard={onConvertIntoFlashcard}
              onConvertGap={onConvertIntoGap}
            />
          ))}
        </div>
      )}

      {/* Source Reference Modal Preview */}
      {previewingSource && (
        <SourceDetailModal
          source={previewingSource}
          onClose={() => setPreviewingSource(null)}
        />
      )}
    </div>
  );
}
