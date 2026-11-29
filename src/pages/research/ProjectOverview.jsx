// src/pages/research/ProjectOverview.jsx
// Upgraded Project Overview with metrics, next steps, activity timeline, and quick actions
import { useState } from 'react';
import {
  CheckCircle2, Circle, Clock, Target, FileText, Zap, Layers,
  AlertTriangle, TrendingUp, ArrowRight, Plus, GitCompare,
  CheckSquare, Sparkles, BookOpen, ChevronRight
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/helpers';
import useResearchStore from '../../store/useResearchStore';

export default function ProjectOverview({
  project,
  sources,
  notes,
  flashcards,
  milestones,
  gaps,
  tasks = [],
  onTabChange,
  onStatusChange,
}) {
  const activities = useResearchStore((s) => s.activities).filter((a) => a.projectId === project.id);

  // Statistics calculation
  const mastered = flashcards.filter((c) => c.reviewStatus === 'mastered').length;
  const practice = flashcards.filter((c) => c.reviewStatus === 'practice').length;
  const totalReviews = flashcards.reduce((a, c) => a + (c.timesReviewed || 0), 0);
  const totalCorrect = flashcards.reduce((a, c) => a + (c.timesCorrect || 0), 0);
  const accuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0;

  const completedMs = milestones.filter((m) => m.completed).length;
  const msProgress = milestones.length > 0 ? Math.round((completedMs / milestones.length) * 100) : 0;

  const sourcesRead = sources.filter((s) => s.readingStatus === 'completed').length;
  const readingProgress = sources.length > 0 ? Math.round((sourcesRead / sources.length) * 100) : 0;

  const openGaps = gaps.filter((g) => g.status === 'open').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');

  // Next steps (3 most important pending actions)
  const nextSteps = [];

  // 1. High priority tasks
  const highPriorityTask = pendingTasks.find((t) => t.priority === 'high') || pendingTasks[0];
  if (highPriorityTask) {
    nextSteps.push({
      id: `task-${highPriorityTask.id}`,
      type: 'Task',
      label: highPriorityTask.title,
      badge: 'Action Item',
      targetTab: 'progress',
    });
  }

  // 2. Unread sources
  const unreadSource = sources.find((s) => s.readingStatus === 'to_read');
  if (unreadSource) {
    nextSteps.push({
      id: `src-${unreadSource.id}`,
      type: 'Reading',
      label: `Read: "${unreadSource.title}"`,
      badge: unreadSource.category || 'Source',
      targetTab: 'sources',
    });
  }

  // 3. Difficult flashcards
  const practiceCard = flashcards.find((c) => c.reviewStatus === 'practice');
  if (practiceCard) {
    nextSteps.push({
      id: `fc-${practiceCard.id}`,
      type: 'Study',
      label: `Master card: "${practiceCard.question.slice(0, 45)}..."`,
      badge: 'Spaced Repetition',
      targetTab: 'flashcards',
    });
  } else if (openGaps > 0) {
    const topGap = gaps.find((g) => g.status === 'open');
    if (topGap) {
      nextSteps.push({
        id: `gap-${topGap.id}`,
        type: 'Investigation',
        label: `Research gap: "${topGap.question.slice(0, 45)}..."`,
        badge: 'Open Question',
        targetTab: 'gaps',
      });
    }
  }

  const statusColors = {
    active: 'text-green-700 bg-green-50 border-green-200',
    paused: 'text-amber-700 bg-amber-50 border-amber-200',
    completed: 'text-blue-700 bg-blue-50 border-blue-200',
    archived: 'text-gray-600 bg-gray-100 border-gray-200',
  };

  return (
    <div className="space-y-7">
      {/* ── Project Header Card ── */}
      <div
        className="rounded-sm p-6 border border-gray-200 shadow-xs"
        style={{ backgroundColor: project.coverColor || '#faf8f3' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusColors[project.status] || statusColors.active}`}>
                {project.status || 'Active'}
              </span>
              <span className="text-xs text-gray-400">·</span>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock size={11} /> Updated {formatRelativeTime(project.updatedAt)}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-charcoal-900 leading-snug">{project.title}</h2>
            {project.description && (
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">{project.description}</p>
            )}
          </div>

          {/* Quick Actions Bar */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              onClick={() => onTabChange('sources')}
              className="btn-secondary text-xs flex items-center gap-1 shadow-xs"
            >
              <Plus size={13} /> Add Source
            </button>
            <button
              onClick={() => onTabChange('notes')}
              className="btn-secondary text-xs flex items-center gap-1 shadow-xs"
            >
              <FileText size={13} /> Add Note
            </button>
            <button
              onClick={() => onTabChange('flashcards')}
              className="btn-primary text-xs flex items-center gap-1 shadow-xs"
            >
              <Zap size={13} /> Study Cards
            </button>
          </div>
        </div>
      </div>

      {/* ── Key Metrics Overview ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Project Vital Metrics</h3>
          <span className="text-xs text-gray-400">Ground truth from project assets</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white border border-gray-200 rounded-sm p-4 text-center">
            <p className="text-2xl font-bold text-charcoal-900">{sources.length}</p>
            <p className="text-xs font-medium text-gray-700 mt-1">Sources Collected</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{sourcesRead} read ({readingProgress}%)</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-sm p-4 text-center">
            <p className="text-2xl font-bold text-charcoal-900">{notes.length}</p>
            <p className="text-xs font-medium text-gray-700 mt-1">Research Notes</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Synthesized findings</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-sm p-4 text-center">
            <p className="text-2xl font-bold text-charcoal-900">{mastered}</p>
            <p className="text-xs font-medium text-gray-700 mt-1">Cards Mastered</p>
            <p className="text-[11px] text-gray-400 mt-0.5">{accuracy}% review accuracy</p>
          </div>

          <div className={`border rounded-sm p-4 text-center ${openGaps > 0 ? 'bg-amber-50/60 border-amber-200' : 'bg-white border-gray-200'}`}>
            <p className="text-2xl font-bold text-charcoal-900">{openGaps}</p>
            <p className="text-xs font-medium text-gray-700 mt-1">Research Gaps</p>
            <p className={`text-[11px] mt-0.5 ${openGaps > 0 ? 'text-amber-800 font-medium' : 'text-gray-400'}`}>
              {openGaps > 0 ? 'Unanswered questions' : 'All questions answered'}
            </p>
          </div>
        </div>
      </section>

      {/* ── Next Steps (3 most important actions) ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recommended Next Steps</h3>
            <CheckSquare size={13} className="text-charcoal-900" />
          </div>
          <span className="text-xs text-gray-400">Prioritized for maximum learning velocity</span>
        </div>

        {nextSteps.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-sm p-4 text-center text-xs text-gray-400">
            Great job! No pending actions or unread sources. Add more sources or research questions to continue.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {nextSteps.map((step, idx) => (
              <div
                key={step.id}
                onClick={() => onTabChange(step.targetTab)}
                className="bg-white border border-gray-200 rounded-sm p-3.5 hover:border-gray-400 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-charcoal-900 bg-cream-200 px-2 py-0.5 rounded-sm">
                      Step {idx + 1}: {step.type}
                    </span>
                    <span className="text-[10px] text-gray-400">{step.badge}</span>
                  </div>
                  <p className="text-xs font-medium text-charcoal-900 group-hover:text-charcoal-800 leading-snug line-clamp-2">
                    {step.label}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-charcoal-900">
                  <span>Take Action</span>
                  <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Two Column: Milestones & Project Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Milestones Preview */}
        <section className="bg-white border border-gray-200 rounded-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-charcoal-900">Milestone Progress</h3>
              <p className="text-xs text-gray-400 mt-0.5">{completedMs} of {milestones.length} completed</p>
            </div>
            <button
              onClick={() => onTabChange('progress')}
              className="text-xs font-semibold text-charcoal-900 hover:underline flex items-center gap-1"
            >
              All Milestones <ArrowRight size={11} />
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-gray-500">Overall Milestone Completion</span>
              <span className="font-bold text-charcoal-900">{msProgress}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-charcoal-900 rounded-full transition-all duration-700"
                style={{ width: `${msProgress}%` }}
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {milestones.slice(0, 4).map((ms) => (
              <div key={ms.id} className="flex items-center gap-2.5 text-xs py-1">
                {ms.completed ? (
                  <CheckCircle2 size={14} className="text-green-600 shrink-0" />
                ) : (
                  <Circle size={14} className="text-gray-300 shrink-0" />
                )}
                <span className={`truncate flex-1 ${ms.completed ? 'line-through text-gray-400' : 'text-charcoal-900 font-medium'}`}>
                  {ms.title}
                </span>
                {ms.dueDate && (
                  <span className="text-[10px] text-gray-400 shrink-0">Due {new Date(ms.dueDate).toLocaleDateString()}</span>
                )}
              </div>
            ))}
            {milestones.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">No milestones defined yet.</p>
            )}
          </div>
        </section>

        {/* Project Activity Timeline */}
        <section className="bg-white border border-gray-200 rounded-sm p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-charcoal-900">Project Activity Stream</h3>
              <p className="text-xs text-gray-400 mt-0.5">Chronological updates for this research</p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {activities.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">No recorded activity for this project yet.</p>
            ) : (
              activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <div className="w-1.5 h-1.5 rounded-full bg-charcoal-900 mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 font-medium leading-snug">{act.title}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{formatRelativeTime(act.timestamp)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* ── Research Gaps Banner ── */}
      {openGaps > 0 && (
        <div className="flex items-start justify-between gap-4 p-4 bg-amber-50 border border-amber-200 rounded-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle size={16} className="text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                {openGaps} Open Research Gap{openGaps !== 1 ? 's' : ''} Require Investigation
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Keep your research rigorous by documenting what the current evidence does not yet prove.
              </p>
            </div>
          </div>
          <button
            onClick={() => onTabChange('gaps')}
            className="text-xs font-semibold text-amber-900 underline hover:text-amber-950 shrink-0"
          >
            Review Gaps →
          </button>
        </div>
      )}
    </div>
  );
}
