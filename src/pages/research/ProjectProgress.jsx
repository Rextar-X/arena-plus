// src/pages/research/ProjectProgress.jsx
// Multi-dimensional research progress tracking, custom milestones, and action tasks
import { useState } from 'react';
import {
  CheckCircle2, Circle, Plus, Trash2, Edit3, TrendingUp, Layers,
  FileText, Zap, Target, X, Check, CheckSquare, Calendar, AlertCircle
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/helpers';
import Modal from '../../components/Modal';

export default function ProjectProgress({
  projectId,
  project,
  sources,
  notes,
  flashcards,
  milestones,
  gaps,
  tasks = [],
  onCreateMilestone,
  onToggleMilestone,
  onDeleteMilestone,
  onUpdateMilestone,
  onCreateTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
}) {
  const [addingMs, setAddingMs] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msPriority, setMsPriority] = useState('medium');
  const [msDueDate, setMsDueDate] = useState('');

  const [addingTask, setAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDueDate, setTaskDueDate] = useState('');

  // 1. Milestone progress
  const completedMs = milestones.filter((m) => m.completed).length;
  const msProgress = milestones.length > 0 ? Math.round((completedMs / milestones.length) * 100) : 0;

  // 2. Reading progress
  const sourcesRead = sources.filter((s) => s.readingStatus === 'completed').length;
  const readingProgress = sources.length > 0 ? Math.round((sourcesRead / sources.length) * 100) : 0;

  // 3. Learning progress
  const mastered = flashcards.filter((c) => c.reviewStatus === 'mastered').length;
  const masteryProgress = flashcards.length > 0 ? Math.round((mastered / flashcards.length) * 100) : 0;

  // 4. Research gap resolution
  const answeredGaps = gaps.filter((g) => g.status === 'answered').length;
  const gapProgress = gaps.length > 0 ? Math.round((answeredGaps / gaps.length) * 100) : 0;

  const handleCreateMs = (e) => {
    e.preventDefault();
    if (!msTitle.trim()) return;
    onCreateMilestone({
      projectId,
      title: msTitle.trim(),
      description: msDesc.trim(),
      priority: msPriority,
      dueDate: msDueDate || null,
    });
    setMsTitle('');
    setMsDesc('');
    setAddingMs(false);
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onCreateTask({
      projectId,
      title: taskTitle.trim(),
      priority: taskPriority,
      dueDate: taskDueDate || null,
    });
    setTaskTitle('');
    setAddingTask(false);
  };

  const priorityColors = {
    high: 'text-red-700 bg-red-50 border-red-200',
    medium: 'text-amber-700 bg-amber-50 border-amber-200',
    low: 'text-green-700 bg-green-50 border-green-200',
  };

  return (
    <div className="space-y-8">
      {/* ── Multi-Dimensional Progress Bars ── */}
      <section className="bg-white border border-gray-200 rounded-sm p-5 space-y-4 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-charcoal-900">Multi-Dimensional Progress Tracking</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Distinct progress calculations based on actual user activities, not arbitrary estimates.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {/* 1. Milestones */}
          <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-charcoal-900">Milestones Hit</span>
              <span className="font-bold text-charcoal-900">{msProgress}%</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-charcoal-900 rounded-full transition-all" style={{ width: `${msProgress}%` }} />
            </div>
            <p className="text-[11px] text-gray-500">{completedMs} of {milestones.length} milestones complete</p>
          </div>

          {/* 2. Reading Progress */}
          <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-charcoal-900">Source Reading</span>
              <span className="font-bold text-charcoal-900">{readingProgress}%</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${readingProgress}%` }} />
            </div>
            <p className="text-[11px] text-gray-500">{sourcesRead} of {sources.length} sources marked read</p>
          </div>

          {/* 3. Learning Mastery */}
          <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-charcoal-900">Flashcard Mastery</span>
              <span className="font-bold text-charcoal-900">{masteryProgress}%</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: `${masteryProgress}%` }} />
            </div>
            <p className="text-[11px] text-gray-500">{mastered} of {flashcards.length} cards mastered</p>
          </div>

          {/* 4. Research Gaps */}
          <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-charcoal-900">Gaps Resolved</span>
              <span className="font-bold text-charcoal-900">{gapProgress}%</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-amber-600 rounded-full transition-all" style={{ width: `${gapProgress}%` }} />
            </div>
            <p className="text-[11px] text-gray-500">{answeredGaps} of {gaps.length} questions answered</p>
          </div>
        </div>
      </section>

      {/* ── Custom Milestones Section ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-charcoal-900">Custom Research Milestones</h3>
            <p className="text-xs text-gray-500 mt-0.5">Structured benchmarks to organize your discovery phases</p>
          </div>

          {!addingMs && (
            <button
              onClick={() => setAddingMs(true)}
              className="btn-primary text-xs flex items-center gap-1"
            >
              <Plus size={13} /> Add Milestone
            </button>
          )}
        </div>

        {/* Add Milestone Form */}
        {addingMs && (
          <form onSubmit={handleCreateMs} className="bg-white border border-gray-300 rounded-sm p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Milestone Title *</label>
                <input
                  autoFocus
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  placeholder="e.g. Conduct competitor pricing audit"
                  className="input-field text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
                <select
                  value={msPriority}
                  onChange={(e) => setMsPriority(e.target.value)}
                  className="input-field text-xs"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Description (optional)</label>
                <input
                  value={msDesc}
                  onChange={(e) => setMsDesc(e.target.value)}
                  placeholder="Specific deliverables or criteria..."
                  className="input-field text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Target Due Date</label>
                <input
                  type="date"
                  value={msDueDate}
                  onChange={(e) => setMsDueDate(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setAddingMs(false)} className="btn-secondary text-xs py-1 px-3">
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs py-1 px-4">
                Save Milestone
              </button>
            </div>
          </form>
        )}

        {/* Milestones List */}
        <div className="space-y-2">
          {milestones.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-gray-200 rounded-sm bg-white text-xs text-gray-400">
              No milestones defined yet. Click "Add Milestone" to set up your roadmap.
            </div>
          ) : (
            milestones.map((ms) => (
              <div
                key={ms.id}
                className={`p-3.5 rounded-sm border flex items-center justify-between gap-3 transition-colors ${
                  ms.completed ? 'bg-green-50/40 border-green-200' : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => onToggleMilestone(ms.id)}
                    className="mt-0.5 text-gray-400 hover:text-green-600 transition-colors shrink-0"
                  >
                    {ms.completed ? (
                      <CheckCircle2 size={16} className="text-green-600" />
                    ) : (
                      <Circle size={16} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border ${priorityColors[ms.priority] || priorityColors.medium}`}>
                        {ms.priority || 'medium'}
                      </span>
                      {ms.dueDate && (
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Calendar size={10} /> Due {new Date(ms.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      {ms.completed && ms.completedAt && (
                        <span className="text-[11px] text-green-700">Done {formatRelativeTime(ms.completedAt)}</span>
                      )}
                    </div>

                    <p className={`text-xs font-semibold mt-1 leading-snug ${ms.completed ? 'line-through text-gray-400' : 'text-charcoal-900'}`}>
                      {ms.title}
                    </p>
                    {ms.description && (
                      <p className="text-[11px] text-gray-500 mt-0.5">{ms.description}</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onDeleteMilestone(ms.id)}
                  className="p-1 text-gray-300 hover:text-red-500 transition-colors shrink-0"
                  title="Delete milestone"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ── Action Tasks (Idea to Action) ── */}
      <section className="space-y-4 pt-2 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-charcoal-900 flex items-center gap-2">
              <CheckSquare size={15} /> Action Tasks
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Concrete action items converted from sources and notes</p>
          </div>

          {!addingTask && (
            <button
              onClick={() => setAddingTask(true)}
              className="btn-secondary text-xs flex items-center gap-1"
            >
              <Plus size={13} /> Add Task
            </button>
          )}
        </div>

        {/* Add Task Form */}
        {addingTask && (
          <form onSubmit={handleCreateTask} className="bg-white border border-gray-300 rounded-sm p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Task Title *</label>
                <input
                  autoFocus
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Schedule discovery call with founder"
                  className="input-field text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                  className="input-field text-xs"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setAddingTask(false)} className="btn-secondary text-xs py-1 px-3">
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs py-1 px-4">
                Save Task
              </button>
            </div>
          </form>
        )}

        {/* Tasks List */}
        <div className="space-y-2">
          {tasks.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-gray-200 rounded-sm bg-white text-xs text-gray-400">
              No tasks created yet. You can also convert sources or notes into tasks using the "Convert" button.
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`p-3 rounded-sm border flex items-center justify-between gap-3 transition-colors ${
                  task.status === 'completed' ? 'bg-green-50/30 border-green-200' : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="text-gray-400 hover:text-green-600 transition-colors shrink-0"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 size={16} className="text-green-600" />
                    ) : (
                      <Circle size={16} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-medium truncate ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-charcoal-900'}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">{task.description}</p>
                    )}
                  </div>

                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${priorityColors[task.priority] || priorityColors.medium}`}>
                    {task.priority}
                  </span>
                </div>

                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1 text-gray-300 hover:text-red-500 transition-colors shrink-0"
                  title="Delete task"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
