// src/pages/research/ProjectSources.jsx
// Advanced Research Source Management with categories, reading status, confidence labels, and Idea-to-Action
import { useState } from 'react';
import {
  Plus, Trash2, Link as LinkIcon, FileText, Image, Video,
  ExternalLink, Clock, Search, Filter, ShieldCheck, AlertCircle,
  Tag, Edit3, X, Check, ArrowRight, CheckSquare, Zap, BookOpen
} from 'lucide-react';
import Modal from '../../components/Modal';
import { formatRelativeTime } from '../../utils/helpers';
import useResearchStore from '../../store/useResearchStore';

const CATEGORIES = [
  'All',
  'Market Research',
  'Competitor Research',
  'Customer Research',
  'Business Models',
  'Product Development',
  'Technology',
  'Marketing',
  'Other',
];

const SOURCE_TYPES = [
  { id: 'link', label: 'Website Link', icon: LinkIcon },
  { id: 'article', label: 'Article / Paper', icon: FileText },
  { id: 'text', label: 'Manual Note / Text', icon: FileText },
  { id: 'youtube', label: 'YouTube Video', icon: Video },
  { id: 'pdf', label: 'PDF Document', icon: FileText },
  { id: 'image', label: 'Image URL', icon: Image },
];

const CONFIDENCE_BADGES = {
  verified: { label: 'Verified', color: 'bg-green-50 text-green-700 border-green-200' },
  needs_evidence: { label: 'Needs Evidence', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  unverified: { label: 'Unverified', color: 'bg-gray-100 text-gray-600 border-gray-200' },
};

const READING_STATUSES = [
  { id: 'to_read', label: 'To Read', color: 'bg-gray-100 text-gray-700' },
  { id: 'reading', label: 'Reading', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'completed', label: 'Completed', color: 'bg-green-50 text-green-700 border-green-200' },
];

function TypeIcon({ type, size = 12 }) {
  if (type === 'youtube') return <Video size={size} />;
  if (type === 'image') return <Image size={size} />;
  if (type === 'link') return <LinkIcon size={size} />;
  return <FileText size={size} />;
}

// Convert Into Modal (Idea to Action)
function ConvertSourceModal({ source, onClose, onConvertTask, onConvertGap, onConvertFlashcard, onConvertMilestone }) {
  const [conversionType, setConversionType] = useState('task');
  const [title, setTitle] = useState(source.title);
  const [description, setDescription] = useState(source.personalAnnotations || source.description || '');
  const [priority, setPriority] = useState('medium');

  const handleConvert = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (conversionType === 'task') {
      onConvertTask({
        projectId: source.projectId,
        title: title.trim(),
        description: description.trim(),
        priority,
        relatedSourceId: source.id,
      });
    } else if (conversionType === 'gap') {
      onConvertGap({
        projectId: source.projectId,
        question: title.trim(),
        description: description.trim(),
        priority,
        sourceIds: [source.id],
      });
    } else if (conversionType === 'milestone') {
      onConvertMilestone({
        projectId: source.projectId,
        title: title.trim(),
        description: description.trim(),
        priority,
        relatedSourceIds: [source.id],
      });
    } else if (conversionType === 'flashcard') {
      onConvertFlashcard({
        projectId: source.projectId,
        question: title.trim(),
        answer: description.trim() || source.content?.slice(0, 200) || 'Key findings from ' + source.title,
        sourceIds: [source.id],
      });
    }
    onClose();
  };

  return (
    <Modal title={`Convert Source Into Action: "${source.title}"`} onClose={onClose}>
      <form onSubmit={handleConvert} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">Convert into</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'task', label: 'Task', icon: CheckSquare },
              { id: 'gap', label: 'Research Gap', icon: AlertCircle },
              { id: 'milestone', label: 'Milestone', icon: BookOpen },
              { id: 'flashcard', label: 'Flashcard', icon: Zap },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setConversionType(id)}
                className={`flex flex-col items-center gap-1 p-2 rounded-sm border text-xs transition-all ${
                  conversionType === id ? 'border-charcoal-900 bg-cream-200 font-semibold' : 'border-gray-200'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            {conversionType === 'gap' ? 'Research Question *' : conversionType === 'flashcard' ? 'Flashcard Question *' : 'Title *'}
          </label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            {conversionType === 'flashcard' ? 'Answer / Takeaway *' : 'Description / Context'}
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="textarea-field"
            rows={3}
            placeholder="Context, takeaways, or execution details..."
          />
        </div>

        {conversionType !== 'flashcard' && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field">
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Convert & Save</button>
        </div>
      </form>
    </Modal>
  );
}

// Add Source Modal
function AddSourceModal({ onClose, onAdd, arenaBlocks = [] }) {
  const [type, setType] = useState('link');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Market Research');
  const [readingStatus, setReadingStatus] = useState('to_read');
  const [confidence, setConfidence] = useState('unverified');
  const [tagsInput, setTagsInput] = useState('');
  const [annotations, setAnnotations] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('');
  const [tab, setTab] = useState('new'); // 'new' | 'arena'
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (tab === 'new') {
      if (!title.trim()) e.title = 'Title is required.';
      if ((type === 'link' || type === 'youtube' || type === 'image') && !url.trim()) {
        e.url = 'URL is required.';
      }
      if ((type === 'link' || type === 'youtube') && url.trim() && !url.startsWith('http')) {
        e.url = 'URL must start with http:// or https://';
      }
    } else {
      if (!selectedBlock) e.block = 'Please select a block to import.';
    }
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    if (tab === 'arena') {
      const blk = arenaBlocks.find((b) => b.id === selectedBlock);
      if (!blk) return;
      onAdd({
        type: blk.type || 'block',
        title: blk.title || blk.url || 'Imported ARENA+ Block',
        url: blk.url || '',
        content: blk.content || blk.description || '',
        description: `Imported from ARENA+ (${blk.type} block)`,
        category,
        readingStatus: 'to_read',
        confidence: 'unverified',
        tags: blk.tags || [],
        blockId: blk.id,
      });
    } else {
      onAdd({
        type,
        title: title.trim(),
        url: url.trim(),
        content: content.trim(),
        description: description.trim(),
        category,
        readingStatus,
        confidence,
        tags,
        personalAnnotations: annotations.trim(),
      });
    }
    onClose();
  };

  return (
    <Modal title="Add Research Source" onClose={onClose} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tab switcher */}
        <div className="flex border-b border-gray-200 gap-4">
          {[
            { id: 'new', label: 'New Source' },
            { id: 'arena', label: 'Import from ARENA+ Blocks' },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setTab(id); setErrors({}); }}
              className={`pb-2 text-xs font-semibold border-b-2 transition-colors ${
                tab === id ? 'border-charcoal-900 text-charcoal-900' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'new' ? (
          <>
            {/* Type selector */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Source Type</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SOURCE_TYPES.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => { setType(id); setErrors({}); }}
                    className={`flex flex-col items-center gap-1 p-2 rounded-sm border text-center transition-all ${
                      type === id ? 'border-charcoal-900 bg-cream-200' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon size={14} className={type === id ? 'text-charcoal-900' : 'text-gray-500'} />
                    <span className={`text-[10px] ${type === id ? 'font-semibold text-charcoal-900' : 'text-gray-500'}`}>
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Source Title *</label>
              <input
                autoFocus
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors({}); }}
                placeholder="e.g. Stanford AI Index Report 2024"
                className="input-field"
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
            </div>

            {(type === 'link' || type === 'youtube' || type === 'image' || type === 'pdf' || type === 'article') && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {type === 'youtube' ? 'YouTube URL *' : type === 'image' ? 'Image URL *' : 'Original URL'}
                </label>
                <input
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setErrors({}); }}
                  placeholder="https://..."
                  className="input-field"
                />
                {errors.url && <p className="mt-1 text-xs text-red-500">{errors.url}</p>}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Research Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field text-xs"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Reading Status</label>
                <select
                  value={readingStatus}
                  onChange={(e) => setReadingStatus(e.target.value)}
                  className="input-field text-xs"
                >
                  <option value="to_read">To Read</option>
                  <option value="reading">Reading</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Confidence Status</label>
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

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Extracted or Pasted Content (optional)
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste key quotes, paper abstract, or excerpt..."
                className="textarea-field"
                rows={3}
              />
              <p className="text-[11px] text-gray-400 mt-1 italic">
                Note: External URLs are preserved; only content you paste or type here is stored.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Personal Annotations</label>
              <textarea
                value={annotations}
                onChange={(e) => setAnnotations(e.target.value)}
                placeholder="Why is this source relevant to your project?"
                className="textarea-field"
                rows={2}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tags (comma-separated)</label>
              <input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. ai, market-data, thesis"
                className="input-field text-xs"
              />
            </div>
          </>
        ) : (
          <div>
            {arenaBlocks.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">No ARENA+ blocks available in your channels.</p>
            ) : (
              <>
                <label className="block text-xs font-medium text-gray-600 mb-2">Select a block to connect</label>
                <div className="max-h-60 overflow-y-auto space-y-1.5 border border-gray-200 rounded-sm p-2">
                  {arenaBlocks.map((blk) => (
                    <label
                      key={blk.id}
                      className={`flex items-center gap-3 p-2 rounded-sm cursor-pointer transition-colors ${
                        selectedBlock === blk.id ? 'bg-cream-200 border border-charcoal-900' : 'hover:bg-cream-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="arena-block"
                        value={blk.id}
                        checked={selectedBlock === blk.id}
                        onChange={() => setSelectedBlock(blk.id)}
                        className="shrink-0"
                      />
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm bg-white border border-gray-200 shrink-0">
                        {blk.type}
                      </span>
                      <span className="text-xs font-medium text-charcoal-900 truncate flex-1">
                        {blk.title || blk.url || 'Untitled Block'}
                      </span>
                    </label>
                  ))}
                </div>
                {errors.block && <p className="mt-1 text-xs text-red-500">{errors.block}</p>}
              </>
            )}
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Save Source</button>
        </div>
      </form>
    </Modal>
  );
}

export default function ProjectSources({
  projectId,
  sources,
  onAdd,
  onUpdate,
  onRemove,
  onConvertIntoTask,
  onConvertIntoGap,
  onConvertIntoFlashcard,
  onConvertIntoMilestone,
  arenaBlocks = [],
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedReadingStatus, setSelectedReadingStatus] = useState('All');
  const [selectedConfidence, setSelectedConfidence] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'

  const [expandedId, setExpandedId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [convertingSource, setConvertingSource] = useState(null);
  const [editingAnnotationsId, setEditingAnnotationsId] = useState(null);
  const [annotationText, setAnnotationText] = useState('');

  // Filtering & Sorting
  const filteredSources = sources.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      s.title?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q) ||
      s.content?.toLowerCase().includes(q) ||
      s.personalAnnotations?.toLowerCase().includes(q) ||
      (s.tags && s.tags.some((t) => t.toLowerCase().includes(q)));

    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesReading = selectedReadingStatus === 'All' || s.readingStatus === selectedReadingStatus;
    const matchesConfidence = selectedConfidence === 'All' || s.confidence === selectedConfidence;

    return matchesSearch && matchesCategory && matchesReading && matchesConfidence;
  }).sort((a, b) => {
    if (sortOrder === 'newest') return new Date(b.addedAt) - new Date(a.addedAt);
    return new Date(a.addedAt) - new Date(b.addedAt);
  });

  const handleUpdateStatus = (id, readingStatus) => {
    onUpdate(id, { readingStatus });
  };

  const handleUpdateConfidence = (id, confidence) => {
    onUpdate(id, { confidence });
  };

  const handleSaveAnnotation = (id) => {
    onUpdate(id, { personalAnnotations: annotationText });
    setEditingAnnotationsId(null);
  };

  return (
    <div className="space-y-5">
      {/* ── Top Bar: Search & Filters ── */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sources, tags, annotations..."
              className="input-field pl-9 text-xs w-full"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedReadingStatus}
              onChange={(e) => setSelectedReadingStatus(e.target.value)}
              className="text-xs border border-gray-200 rounded-sm px-2.5 py-1.5 bg-white text-gray-700"
            >
              <option value="All">All Reading Statuses</option>
              <option value="to_read">To Read</option>
              <option value="reading">Reading</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={selectedConfidence}
              onChange={(e) => setSelectedConfidence(e.target.value)}
              className="text-xs border border-gray-200 rounded-sm px-2.5 py-1.5 bg-white text-gray-700"
            >
              <option value="All">All Confidence</option>
              <option value="verified">Verified</option>
              <option value="needs_evidence">Needs Evidence</option>
              <option value="unverified">Unverified</option>
            </select>

            <button
              onClick={() => setShowAdd(true)}
              className="btn-primary text-xs flex items-center gap-1.5 ml-auto"
            >
              <Plus size={13} /> Add Source
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-[11px] px-2.5 py-1 rounded-full border whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-charcoal-900 text-white border-charcoal-900 font-semibold'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Sources List ── */}
      {filteredSources.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm bg-white">
          <LinkIcon size={32} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-700">No sources found matching your criteria.</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">Add web links, research articles, or ARENA+ blocks.</p>
          <button onClick={() => setShowAdd(true)} className="btn-primary text-xs">
            <Plus size={13} className="inline mr-1" /> Add Source
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSources.map((src) => {
            const isExpanded = expandedId === src.id;
            const confBadge = CONFIDENCE_BADGES[src.confidence] || CONFIDENCE_BADGES.unverified;

            return (
              <div
                key={src.id}
                className="bg-white border border-gray-200 rounded-sm overflow-hidden hover:border-gray-300 transition-all shadow-2xs"
              >
                {/* Header Row */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-7 h-7 rounded-sm bg-cream-200 flex items-center justify-center shrink-0 mt-0.5">
                      <TypeIcon type={src.type} size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cream-200 text-charcoal-900">
                          {src.category || 'Other'}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${confBadge.color}`}>
                          {confBadge.label}
                        </span>
                        <span className="text-xs text-gray-400">·</span>
                        <span className="text-xs text-gray-400">{formatRelativeTime(src.addedAt)}</span>
                      </div>
                      <h3
                        onClick={() => setExpandedId(isExpanded ? null : src.id)}
                        className="text-sm font-semibold text-charcoal-900 cursor-pointer hover:underline leading-snug"
                      >
                        {src.title}
                      </h3>
                      {src.description && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{src.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions & Status Selectors */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {/* Reading Status Pill */}
                    <select
                      value={src.readingStatus || 'to_read'}
                      onChange={(e) => handleUpdateStatus(src.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded-sm px-2 py-1 bg-cream-50 font-medium text-charcoal-900 cursor-pointer"
                    >
                      <option value="to_read">To Read</option>
                      <option value="reading">Reading</option>
                      <option value="completed">Completed</option>
                    </select>

                    {/* Confidence Selector */}
                    <select
                      value={src.confidence || 'unverified'}
                      onChange={(e) => handleUpdateConfidence(src.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded-sm px-2 py-1 bg-cream-50 font-medium text-charcoal-900 cursor-pointer"
                    >
                      <option value="unverified">Unverified</option>
                      <option value="needs_evidence">Needs Evidence</option>
                      <option value="verified">Verified</option>
                    </select>

                    {/* Open Original Link */}
                    {src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-gray-400 hover:text-charcoal-900 rounded-sm hover:bg-cream-100 transition-colors"
                        title="Open source URL"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}

                    {/* Convert Into Action */}
                    <button
                      onClick={() => setConvertingSource(src)}
                      className="px-2 py-1 text-xs border border-gray-200 rounded-sm hover:bg-cream-100 flex items-center gap-1 font-medium text-charcoal-900"
                      title="Convert into action task, gap, or flashcard"
                    >
                      <Zap size={11} /> Convert
                    </button>

                    {/* Delete Source */}
                    <button
                      onClick={() => setRemovingId(src.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded-sm hover:bg-red-50 transition-colors"
                      title="Remove source"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Expanded Details Drawer */}
                {isExpanded && (
                  <div className="border-t border-gray-100 bg-cream-50/50 p-4 space-y-3">
                    {/* Content Excerpt */}
                    {src.content && (
                      <div>
                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                          Extracted Excerpt / Quotes
                        </p>
                        <div className="bg-white border border-gray-200 rounded-sm p-3 text-xs text-gray-700 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                          {src.content}
                        </div>
                      </div>
                    )}

                    {/* Key Takeaways */}
                    {src.keyTakeaways && src.keyTakeaways.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                          Key Takeaways
                        </p>
                        <ul className="list-disc list-inside space-y-0.5 text-xs text-gray-700 bg-white border border-gray-200 rounded-sm p-2.5">
                          {src.keyTakeaways.map((point, idx) => (
                            <li key={idx}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Personal Annotations */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                          Personal Notes & Annotations
                        </p>
                        {editingAnnotationsId !== src.id && (
                          <button
                            onClick={() => {
                              setEditingAnnotationsId(src.id);
                              setAnnotationText(src.personalAnnotations || '');
                            }}
                            className="text-xs text-charcoal-900 font-medium hover:underline flex items-center gap-1"
                          >
                            <Edit3 size={11} /> Edit
                          </button>
                        )}
                      </div>

                      {editingAnnotationsId === src.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={annotationText}
                            onChange={(e) => setAnnotationText(e.target.value)}
                            className="textarea-field text-xs"
                            rows={3}
                            placeholder="Write your research thoughts on this source..."
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setEditingAnnotationsId(null)}
                              className="btn-secondary text-xs py-1"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveAnnotation(src.id)}
                              className="btn-primary text-xs py-1"
                            >
                              Save Notes
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-600 bg-white border border-gray-200 rounded-sm p-2.5 leading-relaxed">
                          {src.personalAnnotations || 'No personal notes added yet. Click Edit to add insights.'}
                        </p>
                      )}
                    </div>

                    {/* Tags */}
                    {src.tags && src.tags.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        <Tag size={11} className="text-gray-400" />
                        {src.tags.map((tag) => (
                          <span key={tag} className="text-[10px] bg-white border border-gray-200 px-2 py-0.5 rounded-sm text-gray-600">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modals ── */}
      {showAdd && (
        <AddSourceModal
          onClose={() => setShowAdd(false)}
          onAdd={(data) => onAdd({ ...data, projectId })}
          arenaBlocks={arenaBlocks}
        />
      )}

      {convertingSource && (
        <ConvertSourceModal
          source={convertingSource}
          onClose={() => setConvertingSource(null)}
          onConvertTask={onConvertIntoTask}
          onConvertGap={onConvertIntoGap}
          onConvertFlashcard={onConvertIntoFlashcard}
          onConvertMilestone={onConvertIntoMilestone}
        />
      )}

      {removingId && (
        <Modal title="Remove Source" onClose={() => setRemovingId(null)}>
          <p className="text-sm text-gray-600 mb-4">
            Remove this source from this research project? If this source was imported from an ARENA+ block, the original block will remain intact.
          </p>
          <div className="flex gap-2">
            <button onClick={() => setRemovingId(null)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              onClick={() => {
                onRemove(removingId);
                setRemovingId(null);
              }}
              className="flex-1 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-sm hover:bg-red-700 transition-colors"
            >
              Remove Source
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
