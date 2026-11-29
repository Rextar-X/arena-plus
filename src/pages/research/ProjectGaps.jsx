// src/pages/research/ProjectGaps.jsx
// Research Gaps tracker to identify unanswered questions, link evidence, and convert to milestones/tasks
import { useState } from 'react';
import {
  Plus, AlertTriangle, AlertCircle, ChevronDown, Trash2, Edit3,
  Check, X, ArrowRight, CheckSquare, BookOpen, Link as LinkIcon,
  Sparkles, CheckCircle2
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/helpers';
import Modal from '../../components/Modal';

const PRIORITY_STYLES = {
  low: 'bg-gray-100 text-gray-700 border-gray-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_STYLES = {
  open: 'bg-red-50 text-red-700 border-red-200',
  investigating: 'bg-amber-50 text-amber-700 border-amber-200',
  answered: 'bg-green-50 text-green-700 border-green-200',
};

const SUGGESTED_QUESTIONS = [
  'Who experiences this problem most frequently?',
  'How much are customers genuinely willing to pay?',
  'Which competitors already solve this problem partially?',
  'What are the typical customer acquisition costs in this market?',
  'Which single killer feature would make users switch tools?',
];

function GapItem({ gap, sources = [], onUpdate, onDelete, onCreateMilestone, onCreateTask }) {
  const [editing, setEditing] = useState(false);
  const [answering, setAnswering] = useState(false);
  const [question, setQuestion] = useState(gap.question);
  const [description, setDescription] = useState(gap.description || '');
  const [notes, setNotes] = useState(gap.notes || '');
  const [answer, setAnswer] = useState(gap.answer || '');
  const [selectedSourceIds, setSelectedSourceIds] = useState(gap.sourceIds || []);

  const linkedSources = sources.filter((s) => gap.sourceIds?.includes(s.id));

  const handleSave = () => {
    if (question.trim()) {
      onUpdate(gap.id, {
        question: question.trim(),
        description: description.trim(),
        notes: notes.trim(),
        sourceIds: selectedSourceIds,
      });
    }
    setEditing(false);
  };

  const handleSaveAnswer = () => {
    if (answer.trim()) {
      onUpdate(gap.id, {
        answer: answer.trim(),
        status: 'answered',
      });
    }
    setAnswering(false);
  };

  return (
    <div
      className={`bg-white border rounded-sm overflow-hidden transition-all shadow-2xs ${
        gap.status === 'answered' ? 'border-green-200 bg-green-50/10' : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="mt-0.5 shrink-0">
            {gap.status === 'answered' ? (
              <CheckCircle2 size={16} className="text-green-600" />
            ) : gap.priority === 'high' ? (
              <AlertTriangle size={16} className="text-red-500" />
            ) : (
              <AlertCircle size={16} className="text-amber-500" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-3">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="input-field text-xs font-semibold"
                  placeholder="Question to investigate..."
                />
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Context, known facts, or leads..."
                  className="textarea-field text-xs"
                  rows={2}
                />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="btn-primary text-xs py-1 px-3">
                    Save Changes
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary text-xs py-1 px-3">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border capitalize ${STATUS_STYLES[gap.status]}`}>
                    {gap.status}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border uppercase ${PRIORITY_STYLES[gap.priority]}`}>
                    {gap.priority}
                  </span>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs text-gray-400">{formatRelativeTime(gap.createdAt)}</span>
                </div>

                <p className={`text-xs font-semibold leading-snug ${gap.status === 'answered' ? 'text-charcoal-800' : 'text-charcoal-900'}`}>
                  {gap.question}
                </p>

                {gap.notes && (
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{gap.notes}</p>
                )}

                {/* Conclusion / Answer Box */}
                {gap.answer && (
                  <div className="mt-2.5 p-2.5 bg-green-50/70 border border-green-200 rounded-sm">
                    <p className="text-[10px] font-bold text-green-800 uppercase tracking-wider mb-0.5">
                      Answer / Resolution
                    </p>
                    <p className="text-xs text-green-900 leading-relaxed">{gap.answer}</p>
                  </div>
                )}

                {/* Linked Sources */}
                {linkedSources.length > 0 && (
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">Sources:</span>
                    {linkedSources.map((s) => (
                      <span key={s.id} className="text-[10px] bg-cream-100 border border-gray-200 px-2 py-0.5 rounded-sm text-gray-700 font-medium truncate max-w-[150px]">
                        {s.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {!editing && (
          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-start">
            {gap.status !== 'answered' && !answering && (
              <button
                onClick={() => setAnswering(true)}
                className="text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-1 rounded-sm hover:bg-green-100"
              >
                Mark Answered
              </button>
            )}

            <select
              value={gap.status}
              onChange={(e) => onUpdate(gap.id, { status: e.target.value })}
              className="text-xs border border-gray-200 rounded-sm px-2 py-1 bg-white"
            >
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="answered">Answered</option>
            </select>

            <button
              onClick={() => onCreateMilestone({
                projectId: gap.projectId,
                title: `Investigate: ${gap.question}`,
                description: gap.notes || 'Milestone converted from research gap',
                priority: gap.priority,
              })}
              className="p-1.5 text-gray-400 hover:text-charcoal-900 rounded-sm hover:bg-cream-100"
              title="Convert to Milestone"
            >
              <BookOpen size={13} />
            </button>

            <button
              onClick={() => onCreateTask({
                projectId: gap.projectId,
                title: `Research question: ${gap.question}`,
                description: gap.notes || '',
                priority: gap.priority,
              })}
              className="p-1.5 text-gray-400 hover:text-charcoal-900 rounded-sm hover:bg-cream-100"
              title="Convert to Task"
            >
              <CheckSquare size={13} />
            </button>

            <button
              onClick={() => setEditing(true)}
              className="p-1.5 text-gray-400 hover:text-charcoal-900 rounded-sm hover:bg-cream-100"
              title="Edit gap"
            >
              <Edit3 size={13} />
            </button>

            <button
              onClick={() => onDelete(gap.id)}
              className="p-1.5 text-gray-400 hover:text-red-600 rounded-sm hover:bg-red-50"
              title="Delete gap"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      {/* Inline Answer Drawer */}
      {answering && (
        <div className="p-3 bg-cream-50 border-t border-gray-200 space-y-2">
          <label className="block text-xs font-semibold text-charcoal-900">
            Record findings / answer to resolve this gap:
          </label>
          <textarea
            autoFocus
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="What did your research conclude on this question?"
            className="textarea-field text-xs"
            rows={3}
          />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setAnswering(false)} className="btn-secondary text-xs py-1 px-3">
              Cancel
            </button>
            <button onClick={handleSaveAnswer} className="btn-primary text-xs py-1 px-4">
              Confirm Answer & Resolve
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProjectGaps({
  projectId,
  gaps,
  sources = [],
  onCreate,
  onUpdate,
  onDelete,
  onCreateMilestone,
  onCreateTask,
}) {
  const [adding, setAdding] = useState(false);
  const [question, setQuestion] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('medium');
  const [selectedSourceId, setSelectedSourceId] = useState('');

  const openCount = gaps.filter((g) => g.status === 'open').length;
  const investigatingCount = gaps.filter((g) => g.status === 'investigating').length;
  const answeredCount = gaps.filter((g) => g.status === 'answered').length;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    onCreate({
      projectId,
      question: question.trim(),
      notes: notes.trim(),
      priority,
      sourceIds: selectedSourceId ? [selectedSourceId] : [],
    });
    setQuestion('');
    setNotes('');
    setAdding(false);
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-gray-200 rounded-sm p-5 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-charcoal-900">Research Gaps & Missing Evidence</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Identify what your collected sources do not yet prove to guide rigorous discovery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-semibold">
              {openCount} Open
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
              {investigatingCount} Investigating
            </span>
            <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 font-semibold">
              {answeredCount} Answered
            </span>
          </div>

          {!adding && (
            <button onClick={() => setAdding(true)} className="btn-primary text-xs flex items-center gap-1">
              <Plus size={13} /> Add Gap
            </button>
          )}
        </div>
      </div>

      {/* Suggested Questions Inspiration Chips */}
      <div>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
          <Sparkles size={11} /> Suggested Research Inquiries:
        </p>
        <div className="flex gap-1.5 flex-wrap">
          {SUGGESTED_QUESTIONS.map((sq, i) => (
            <button
              key={i}
              onClick={() => {
                setQuestion(sq);
                setAdding(true);
              }}
              className="text-xs px-2.5 py-1 bg-white hover:bg-cream-100 border border-gray-200 rounded-full text-gray-700 transition-colors"
            >
              + {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Add Form */}
      {adding && (
        <form onSubmit={handleCreate} className="bg-white border border-gray-300 rounded-sm p-5 space-y-3 shadow-xs">
          <div>
            <label className="block text-xs font-semibold text-charcoal-900 mb-1">
              Research Question or Knowledge Gap *
            </label>
            <input
              autoFocus
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What is the unit CAC across direct sales vs inbound marketing?"
              className="input-field text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="input-field text-xs"
              >
                <option value="high">High — Critical to validate</option>
                <option value="medium">Medium — Important nuance</option>
                <option value="low">Low — Exploratory</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Related Source (optional)</label>
              <select
                value={selectedSourceId}
                onChange={(e) => setSelectedSourceId(e.target.value)}
                className="input-field text-xs"
              >
                <option value="">None / General</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Investigation Notes & Context</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Why is this question unanswered? Where can we find evidence?"
              className="textarea-field text-xs"
              rows={2}
            />
          </div>

          <div className="flex gap-2 pt-1 border-t border-gray-100">
            <button type="button" onClick={() => setAdding(false)} className="btn-secondary text-xs py-1 px-3">
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-1 px-4">
              Add Research Gap
            </button>
          </div>
        </form>
      )}

      {/* Gaps List */}
      <div className="space-y-3">
        {gaps.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm bg-white">
            <AlertCircle size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm font-medium text-gray-700">No research gaps logged yet.</p>
            <p className="text-xs text-gray-400 mt-1 mb-4">
              Click a suggested inquiry above or add your own unanswered questions.
            </p>
            {!adding && (
              <button onClick={() => setAdding(true)} className="btn-primary text-xs">
                <Plus size={13} className="inline mr-1" /> Add First Gap
              </button>
            )}
          </div>
        ) : (
          gaps.map((gap) => (
            <GapItem
              key={gap.id}
              gap={gap}
              sources={sources}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onCreateMilestone={onCreateMilestone}
              onCreateTask={onCreateTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
