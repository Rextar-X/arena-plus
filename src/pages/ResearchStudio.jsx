// src/pages/ResearchStudio.jsx
// Upgraded Research Studio dashboard with full activity tracking, next actions, and project management
import { useState, useEffect } from 'react';
import {
  BookOpen, Plus, Trash2, Edit3, ArrowRight, Target, Copy,
  Archive, FileText, Layers, Zap, Clock, CheckCircle2, AlertCircle,
  TrendingUp, Inbox, ArrowUpRight, CheckSquare, Sparkles, Filter, ChevronRight
} from 'lucide-react';
import useResearchStore from '../store/useResearchStore';
import Modal from '../components/Modal';
import ResearchInboxModal from '../components/ResearchInboxModal';
import { formatRelativeTime } from '../utils/helpers';

const PROJECT_COLORS = [
  '#E8F4FD', '#FDF2E9', '#F0FDF4', '#FFF7ED',
  '#F3E8FF', '#FFF1F2', '#F0F9FF', '#FAFAF9',
];

function CreateProjectModal({ onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Project title is required.'); return; }
    if (title.trim().length < 2) { setError('Title must be at least 2 characters.'); return; }
    onCreate({ title: title.trim(), description: description.trim(), coverColor: color });
    onClose();
  };

  return (
    <Modal title="New Research Project" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Project Title *</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(''); }}
            placeholder="e.g. Electric Vehicle Market Research"
            className="input-field"
            maxLength={100}
          />
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What are you researching and why?"
            className="textarea-field"
            rows={3}
            maxLength={400}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Cover Color</label>
          <div className="flex gap-2 flex-wrap">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-sm border-2 transition-all ${
                  color === c ? 'border-charcoal-900 scale-110' : 'border-transparent hover:border-gray-300'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Create Project</button>
        </div>
      </form>
    </Modal>
  );
}

function EditProjectModal({ project, onClose, onUpdate }) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description || '');
  const [status, setStatus] = useState(project.status || 'active');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onUpdate(project.id, { title: title.trim(), description: description.trim(), status });
    onClose();
  };

  return (
    <Modal title="Edit Project" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
            maxLength={100}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="textarea-field"
            rows={3}
            maxLength={400}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1">Save Changes</button>
        </div>
      </form>
    </Modal>
  );
}

function ProjectCard({ project, stats, nextTask, onOpen, onEdit, onDuplicate, onArchive, onDelete }) {
  const [showMenu, setShowMenu] = useState(false);

  const statusColors = {
    active: 'bg-green-50 text-green-700 border-green-200',
    paused: 'bg-amber-50 text-amber-700 border-amber-200',
    completed: 'bg-blue-50 text-blue-700 border-blue-200',
    archived: 'bg-gray-100 text-gray-600 border-gray-300',
  };

  return (
    <div className="card group relative flex flex-col hover:border-gray-300 transition-all">
      {/* Cover */}
      <div
        className="h-20 rounded-t-sm flex items-end px-4 pb-3"
        style={{ backgroundColor: project.coverColor || '#faf8f3' }}
      >
        <div className="flex items-center justify-between w-full">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${
            statusColors[project.status] || statusColors.active
          }`}>
            {project.status || 'active'}
          </span>
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
              className="p-1 rounded-sm bg-white/80 hover:bg-white text-gray-600 shadow-sm transition-all"
              title="Project actions"
            >
              ···
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-sm shadow-xl z-20 w-44 py-1 text-sm">
                  <button
                    onClick={() => { onEdit(); setShowMenu(false); }}
                    className="w-full px-3 py-2 text-left hover:bg-cream-100 flex items-center gap-2 text-gray-700"
                  >
                    <Edit3 size={13} /> Edit Details
                  </button>
                  <button
                    onClick={() => { onDuplicate(); setShowMenu(false); }}
                    className="w-full px-3 py-2 text-left hover:bg-cream-100 flex items-center gap-2 text-gray-700"
                  >
                    <Copy size={13} /> Duplicate Project
                  </button>
                  <button
                    onClick={() => { onArchive(); setShowMenu(false); }}
                    className="w-full px-3 py-2 text-left hover:bg-cream-100 flex items-center gap-2 text-gray-700"
                  >
                    <Archive size={13} /> Archive Project
                  </button>
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={() => { onDelete(); setShowMenu(false); }}
                    className="w-full px-3 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2"
                  >
                    <Trash2 size={13} /> Delete Project
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-4">
        <button onClick={onOpen} className="text-left mb-3">
          <h3 className="text-sm font-semibold text-charcoal-900 leading-snug group-hover:text-charcoal-800 transition-colors">
            {project.title}
          </h3>
          {project.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
              {project.description}
            </p>
          )}
        </button>

        {/* Stats metrics */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { label: 'Sources', value: stats.sourceCount, icon: Layers },
            { label: 'Notes', value: stats.noteCount, icon: FileText },
            { label: 'Cards', value: stats.flashcardCount, icon: Zap },
          ].map(({ label, value }) => (
            <div key={label} className="text-center py-1.5 bg-cream-100 rounded-sm">
              <p className="text-xs font-bold text-charcoal-900">{value}</p>
              <p className="text-[10px] text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        {/* Milestone progress bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-gray-500">Milestones</span>
            <span className="text-[11px] font-medium text-charcoal-900">{stats.milestoneProgress}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-charcoal-900 rounded-full transition-all duration-500"
              style={{ width: `${stats.milestoneProgress}%` }}
            />
          </div>
        </div>

        {/* Next pending task notice */}
        {nextTask && (
          <div className="mb-3 px-2.5 py-1.5 bg-amber-50 border border-amber-200 rounded-sm text-left">
            <p className="text-[10px] text-amber-800 font-medium uppercase tracking-wider">Next Pending Action</p>
            <p className="text-xs text-amber-900 truncate mt-0.5">{nextTask.title}</p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Clock size={11} /> {formatRelativeTime(project.updatedAt)}
          </span>
          <button
            onClick={onOpen}
            className="text-xs font-semibold text-charcoal-900 flex items-center gap-1 hover:gap-1.5 transition-all"
          >
            Open Project <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ResearchStudio({ onOpenProject }) {
  const projects = useResearchStore((s) => s.projects);
  const tasks = useResearchStore((s) => s.tasks);
  const inbox = useResearchStore((s) => s.inbox);
  const seedResearchData = useResearchStore((s) => s.seedResearchData);
  const createProject = useResearchStore((s) => s.createProject);
  const updateProject = useResearchStore((s) => s.updateProject);
  const duplicateProject = useResearchStore((s) => s.duplicateProject);
  const archiveProject = useResearchStore((s) => s.archiveProject);
  const deleteProject = useResearchStore((s) => s.deleteProject);
  const getProjectStats = useResearchStore((s) => s.getProjectStats);
  const getGlobalResearchStats = useResearchStore((s) => s.getGlobalResearchStats);
  const getRecentActivities = useResearchStore((s) => s.getRecentActivities);
  const getPendingNextActions = useResearchStore((s) => s.getPendingNextActions);

  const [showCreate, setShowCreate] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'completed' | 'archived'

  useEffect(() => {
    seedResearchData();
  }, [seedResearchData]);

  const globalStats = getGlobalResearchStats();
  const recentActivities = getRecentActivities(6);
  const nextActions = getPendingNextActions(4);

  const handleCreate = (data) => {
    const p = createProject(data);
    onOpenProject(p.id);
  };

  // Filter projects
  const filteredProjects = projects.filter((p) => {
    if (statusFilter === 'all') return p.status !== 'archived';
    return p.status === statusFilter;
  });

  // Recently active projects (last 2)
  const activeProjects = [...projects]
    .filter((p) => p.status !== 'archived')
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 2);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-9">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-charcoal-900 rounded-sm flex items-center justify-center shrink-0 shadow-sm">
            <BookOpen size={18} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold text-charcoal-900">Research Studio</h1>
              <span className="text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-cream-200 text-charcoal-900">
                PRO
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              From collecting information to mastering a subject.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInbox(true)}
            className="btn-secondary flex items-center gap-1.5 shadow-sm text-sm"
          >
            <Inbox size={15} />
            <span>Research Inbox</span>
            {inbox.length > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 bg-charcoal-900 text-white rounded-full">
                {inbox.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="btn-primary flex items-center gap-1.5 shadow-sm text-sm"
          >
            <Plus size={15} /> New Project
          </button>
        </div>
      </div>

      {/* ── Section 1: Research Overview (Actual user data) ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Research Overview</h2>
          <span className="text-xs text-gray-400">Grounded across all projects</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Active Projects', value: globalStats.activeProjects, sub: `${globalStats.totalProjects} total` },
            { label: 'Sources Collected', value: globalStats.totalSources, sub: `${globalStats.sourcesThisWeek} this week` },
            { label: 'Notes Created', value: globalStats.totalNotes, sub: `${globalStats.notesThisWeek} this week` },
            { label: 'Flashcards', value: globalStats.totalFlashcards, sub: `${globalStats.masteredCards} mastered` },
            { label: 'Milestones Done', value: globalStats.completedMilestones, sub: `of ${globalStats.totalMilestones}` },
            { label: 'Open Gaps', value: globalStats.openGaps, sub: 'unanswered questions', alert: globalStats.openGaps > 0 },
          ].map(({ label, value, sub, alert }) => (
            <div
              key={label}
              className={`p-3.5 rounded-sm border ${
                alert ? 'bg-amber-50/70 border-amber-200' : 'bg-white border-gray-200'
              }`}
            >
              <p className="text-2xl font-bold text-charcoal-900 leading-none">{value}</p>
              <p className="text-xs font-medium text-gray-700 mt-2">{label}</p>
              <p className={`text-[11px] mt-0.5 ${alert ? 'text-amber-800' : 'text-gray-400'}`}>{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Section 2: Continue Researching & Weekly Summary ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Continue Researching (2 cols) */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Continue Researching</h2>
            <span className="text-xs text-gray-400">Recently active</span>
          </div>

          {activeProjects.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-sm p-6 text-center text-sm text-gray-400">
              No active research projects. Click "New Project" to start one.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeProjects.map((p) => {
                const pStats = getProjectStats(p.id);
                return (
                  <div
                    key={p.id}
                    className="border border-gray-200 rounded-sm p-4 bg-white hover:border-gray-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                          {p.status || 'Active'}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          {formatRelativeTime(p.updatedAt)}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-charcoal-900 leading-snug">{p.title}</h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                        {p.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                        <span>{pStats.sourceCount} sources</span>
                        <span>{pStats.noteCount} notes</span>
                        <span className="text-green-700 font-medium">{pStats.mastered} cards mastered</span>
                      </div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] text-gray-400">Progress</span>
                        <span className="text-[11px] font-semibold text-charcoal-900">{pStats.milestoneProgress}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
                        <div
                          className="h-full bg-charcoal-900 rounded-full transition-all"
                          style={{ width: `${pStats.milestoneProgress}%` }}
                        />
                      </div>
                      <button
                        onClick={() => onOpenProject(p.id)}
                        className="btn-primary w-full text-xs py-1.5 flex items-center justify-center gap-1.5"
                      >
                        Continue <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Weekly Research Summary (1 col) */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Weekly Summary</h2>
            <span className="text-xs text-gray-400">Last 7 days</span>
          </div>
          <div className="bg-white border border-gray-200 rounded-sm p-4 space-y-3">
            <div className="flex items-center justify-between py-1 border-b border-gray-100 text-sm">
              <span className="text-gray-600">Sources collected</span>
              <span className="font-semibold text-charcoal-900">{globalStats.sourcesThisWeek}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-gray-100 text-sm">
              <span className="text-gray-600">Notes synthesized</span>
              <span className="font-semibold text-charcoal-900">{globalStats.notesThisWeek}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-gray-100 text-sm">
              <span className="text-gray-600">Flashcards reviewed</span>
              <span className="font-semibold text-charcoal-900">{globalStats.flashcardsReviewedThisWeek}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-gray-100 text-sm">
              <span className="text-gray-600">Milestones hit</span>
              <span className="font-semibold text-charcoal-900">{globalStats.milestonesCompletedThisWeek}</span>
            </div>
            <div className="flex items-center justify-between py-1 text-sm">
              <span className="text-gray-600">Active projects</span>
              <span className="font-semibold text-charcoal-900">{globalStats.activeProjects}</span>
            </div>
          </div>
        </section>
      </div>

      {/* ── Section 3: Next Actions & Recent Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Next Actions */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Suggested Next Actions</h2>
              <CheckSquare size={13} className="text-charcoal-900" />
            </div>
            <span className="text-xs text-gray-400">Pending tasks</span>
          </div>

          <div className="bg-white border border-gray-200 rounded-sm divide-y divide-gray-100">
            {nextActions.length === 0 ? (
              <p className="text-xs text-gray-400 p-6 text-center">
                All clear! No pending tasks or urgent study actions.
              </p>
            ) : (
              nextActions.map((action) => (
                <div
                  key={action.id}
                  onClick={() => onOpenProject(action.projectId)}
                  className="p-3.5 hover:bg-cream-50 transition-colors flex items-start gap-3 cursor-pointer group"
                >
                  <span
                    className={`mt-0.5 text-[10px] px-1.5 py-0.5 font-medium rounded-sm border shrink-0 ${
                      action.urgency === 'High'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-cream-200 text-gray-700 border-gray-200'
                    }`}
                  >
                    {action.urgency}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-charcoal-900 leading-snug group-hover:underline">
                      {action.title}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">in {action.projectName}</p>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 group-hover:text-charcoal-900 mt-1 shrink-0 transition-colors" />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Activity Feed */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Research Activity</h2>
            <span className="text-xs text-gray-400">Chronological feed</span>
          </div>

          <div className="bg-white border border-gray-200 rounded-sm divide-y divide-gray-100">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-gray-400 p-6 text-center">No recent research activities logged yet.</p>
            ) : (
              recentActivities.map((act) => (
                <div key={act.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-charcoal-900 shrink-0" />
                    <p className="text-gray-800 font-medium truncate">{act.title}</p>
                  </div>
                  <span className="text-[11px] text-gray-400 shrink-0">
                    {formatRelativeTime(act.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* ── Section 4: Project Grid with Status Filters ── */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Research Projects</h2>
            <p className="text-xs text-gray-400 mt-0.5">Explore your workspaces and active investigations</p>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-cream-200/70 p-1 rounded-sm border border-gray-200 text-xs">
            {[
              { id: 'all', label: 'All Projects' },
              { id: 'active', label: 'Active' },
              { id: 'completed', label: 'Completed' },
              { id: 'archived', label: 'Archived' },
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setStatusFilter(id)}
                className={`px-3 py-1 rounded-sm transition-all ${
                  statusFilter === id
                    ? 'bg-white text-charcoal-900 font-medium shadow-xs'
                    : 'text-gray-500 hover:text-charcoal-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm bg-white">
            <Target size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm font-medium text-gray-600">No {statusFilter !== 'all' ? statusFilter : ''} projects found.</p>
            <p className="text-xs text-gray-400 mt-1 mb-4">Create a new research workspace to start synthesizing knowledge.</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary text-xs">
              <Plus size={13} className="inline mr-1" /> New Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((p) => {
              const stats = getProjectStats(p.id);
              const pTasks = tasks.filter((t) => t.projectId === p.id && t.status !== 'completed');
              const nextTask = pTasks[0] || null;

              return (
                <ProjectCard
                  key={p.id}
                  project={p}
                  stats={stats}
                  nextTask={nextTask}
                  onOpen={() => onOpenProject(p.id)}
                  onEdit={() => setEditingProject(p)}
                  onDuplicate={() => duplicateProject(p.id)}
                  onArchive={() => archiveProject(p.id)}
                  onDelete={() => setDeletingProject(p)}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* ── Modals ── */}
      {showInbox && (
        <ResearchInboxModal onClose={() => setShowInbox(false)} onOpenProject={onOpenProject} />
      )}

      {showCreate && (
        <CreateProjectModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}

      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onUpdate={updateProject}
        />
      )}

      {deletingProject && (
        <Modal title="Delete Research Project" onClose={() => setDeletingProject(null)}>
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            Are you sure you want to permanently delete <strong>{deletingProject.title}</strong>?
            This will permanently remove all associated sources, notes, flashcards, milestones, gaps, and action tasks.
          </p>
          <div className="flex gap-2">
            <button onClick={() => setDeletingProject(null)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              onClick={() => {
                deleteProject(deletingProject.id);
                setDeletingProject(null);
              }}
              className="flex-1 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-sm hover:bg-red-700 transition-colors"
            >
              Delete Project
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
