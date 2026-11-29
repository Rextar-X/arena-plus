// src/pages/ProjectView.jsx
// Tabbed workspace shell wrapping all 9 project research sub-systems
import { useState } from 'react';
import {
  ArrowLeft, LayoutDashboard, Layers, FileText, Zap,
  MessageSquare, TrendingUp, AlertCircle, BookOpen, GitCompare,
  Download, CheckSquare
} from 'lucide-react';
import useResearchStore from '../store/useResearchStore';
import useStore from '../store/useStore';
import ProjectOverview from './research/ProjectOverview';
import ProjectSources from './research/ProjectSources';
import ProjectNotes from './research/ProjectNotes';
import ProjectFlashcards from './research/ProjectFlashcards';
import ProjectProgress from './research/ProjectProgress';
import ProjectGaps from './research/ProjectGaps';
import ProjectAskResearch from './research/ProjectAskResearch';
import ProjectReports from './research/ProjectReports';
import ProjectCompareSources from './research/ProjectCompareSources';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'sources', label: 'Sources', icon: Layers },
  { id: 'notes', label: 'Summary & Notes', icon: FileText },
  { id: 'flashcards', label: 'Flashcards', icon: Zap },
  { id: 'ask', label: 'Ask Research', icon: MessageSquare },
  { id: 'progress', label: 'Progress Tracker', icon: TrendingUp },
  { id: 'gaps', label: 'Research Gaps', icon: AlertCircle },
  { id: 'compare', label: 'Compare Sources', icon: GitCompare },
  { id: 'reports', label: 'Reports', icon: Download },
];

export default function ProjectView({ projectId, onBack }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);

  // Store selectors
  const projects = useResearchStore((s) => s.projects);
  const sources = useResearchStore((s) => s.sources).filter((x) => x.projectId === projectId);
  const notes = useResearchStore((s) => s.notes).filter((x) => x.projectId === projectId);
  const flashcards = useResearchStore((s) => s.flashcards).filter((x) => x.projectId === projectId);
  const milestones = useResearchStore((s) => s.milestones).filter((x) => x.projectId === projectId).sort((a, b) => a.order - b.order);
  const gaps = useResearchStore((s) => s.gaps).filter((x) => x.projectId === projectId);
  const tasks = useResearchStore((s) => s.tasks).filter((x) => x.projectId === projectId);
  const conversations = useResearchStore((s) => s.conversations);
  const conversation = conversations.find((c) => c.projectId === projectId);
  const messages = conversation?.messages || [];

  // Actions
  const updateProject = useResearchStore((s) => s.updateProject);
  const addSource = useResearchStore((s) => s.addSource);
  const updateSource = useResearchStore((s) => s.updateSource);
  const removeSource = useResearchStore((s) => s.removeSource);
  const createNote = useResearchStore((s) => s.createNote);
  const updateNote = useResearchStore((s) => s.updateNote);
  const deleteNote = useResearchStore((s) => s.deleteNote);
  const createFlashcard = useResearchStore((s) => s.createFlashcard);
  const updateFlashcard = useResearchStore((s) => s.updateFlashcard);
  const deleteFlashcard = useResearchStore((s) => s.deleteFlashcard);
  const reviewFlashcard = useResearchStore((s) => s.reviewFlashcard);
  const createMilestone = useResearchStore((s) => s.createMilestone);
  const toggleMilestone = useResearchStore((s) => s.toggleMilestone);
  const updateMilestone = useResearchStore((s) => s.updateMilestone);
  const deleteMilestone = useResearchStore((s) => s.deleteMilestone);
  const createGap = useResearchStore((s) => s.createGap);
  const updateGap = useResearchStore((s) => s.updateGap);
  const deleteGap = useResearchStore((s) => s.deleteGap);
  const createTask = useResearchStore((s) => s.createTask);
  const updateTask = useResearchStore((s) => s.updateTask);
  const toggleTask = useResearchStore((s) => s.toggleTask);
  const deleteTask = useResearchStore((s) => s.deleteTask);
  const addMessage = useResearchStore((s) => s.addMessage);
  const clearConversation = useResearchStore((s) => s.clearConversation);

  // ARENA+ blocks for import from ARENA+
  const arenaBlocks = useStore((s) => s.blocks);

  const project = projects.find((p) => p.id === projectId);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2400);
  };

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <p className="text-gray-500 mb-4">Research project not found or was removed.</p>
        <button onClick={onBack} className="btn-primary">
          Back to Research Studio
        </button>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <ProjectOverview
            project={project}
            sources={sources}
            notes={notes}
            flashcards={flashcards}
            milestones={milestones}
            gaps={gaps}
            tasks={tasks}
            onTabChange={setActiveTab}
            onStatusChange={(status) => {
              updateProject(projectId, { status });
              showToast(`Status updated to ${status}`);
            }}
          />
        );
      case 'sources':
        return (
          <ProjectSources
            projectId={projectId}
            sources={sources}
            arenaBlocks={arenaBlocks}
            onAdd={(data) => { addSource(data); showToast('Source added.'); }}
            onUpdate={(id, updates) => { updateSource(id, updates); showToast('Source updated.'); }}
            onRemove={(id) => { removeSource(id); showToast('Source removed.', 'info'); }}
            onConvertIntoTask={(data) => { createTask(data); showToast('Action task created!'); }}
            onConvertIntoGap={(data) => { createGap(data); showToast('Research gap created!'); }}
            onConvertIntoFlashcard={(data) => { createFlashcard(data); showToast('Flashcard created!'); }}
            onConvertIntoMilestone={(data) => { createMilestone(data); showToast('Milestone created!'); }}
          />
        );
      case 'notes':
        return (
          <ProjectNotes
            projectId={projectId}
            notes={notes}
            sources={sources}
            flashcards={flashcards}
            onCreate={(data) => { createNote(data); showToast('Note saved.'); }}
            onEdit={(id, updates) => { updateNote(id, updates); showToast('Note updated.'); }}
            onDelete={(id) => { deleteNote(id); showToast('Note deleted.', 'info'); }}
            onConvertIntoTask={(data) => { createTask(data); showToast('Task created from note!'); }}
            onConvertIntoFlashcard={(data) => { createFlashcard(data); showToast('Flashcard created from note!'); }}
            onConvertIntoGap={(data) => { createGap(data); showToast('Research gap created from note!'); }}
          />
        );
      case 'flashcards':
        return (
          <ProjectFlashcards
            projectId={projectId}
            flashcards={flashcards}
            sources={sources}
            notes={notes}
            onCreate={(data) => { createFlashcard(data); showToast('Flashcard created.'); }}
            onEdit={(id, updates) => { updateFlashcard(id, updates); showToast('Card updated.'); }}
            onDelete={(id) => { deleteFlashcard(id); showToast('Card deleted.', 'info'); }}
            onReview={(id, grade) => {
              reviewFlashcard(id, grade);
              const label = grade === 'know_it' ? '✓ Mastered!' : grade === 'difficult' ? '↻ Marked difficult.' : '↻ Added to practice.';
              showToast(label, grade === 'know_it' ? 'success' : 'info');
            }}
          />
        );
      case 'ask':
        return (
          <ProjectAskResearch
            project={project}
            sources={sources}
            notes={notes}
            gaps={gaps}
            messages={messages}
            onAddMessage={(msg) => addMessage(projectId, msg)}
            onClearConversation={() => clearConversation(projectId)}
          />
        );
      case 'progress':
        return (
          <ProjectProgress
            projectId={projectId}
            project={project}
            sources={sources}
            notes={notes}
            flashcards={flashcards}
            milestones={milestones}
            gaps={gaps}
            tasks={tasks}
            onCreateMilestone={(data) => { createMilestone(data); showToast('Milestone added.'); }}
            onToggleMilestone={(id) => toggleMilestone(id)}
            onUpdateMilestone={(id, updates) => updateMilestone(id, updates)}
            onDeleteMilestone={(id) => { deleteMilestone(id); showToast('Milestone removed.', 'info'); }}
            onCreateTask={(data) => { createTask(data); showToast('Action task created.'); }}
            onToggleTask={(id) => toggleTask(id)}
            onUpdateTask={(id, updates) => updateTask(id, updates)}
            onDeleteTask={(id) => { deleteTask(id); showToast('Task removed.', 'info'); }}
          />
        );
      case 'gaps':
        return (
          <ProjectGaps
            projectId={projectId}
            gaps={gaps}
            sources={sources}
            onCreate={(data) => { createGap(data); showToast('Research gap added.'); }}
            onUpdate={(id, updates) => updateGap(id, updates)}
            onDelete={(id) => { deleteGap(id); showToast('Gap removed.', 'info'); }}
            onCreateMilestone={(data) => { createMilestone(data); showToast('Converted to milestone.'); }}
            onCreateTask={(data) => { createTask(data); showToast('Converted to task.'); }}
          />
        );
      case 'compare':
        return (
          <ProjectCompareSources
            projectId={projectId}
            sources={sources}
            onSaveAsNote={(data) => { createNote(data); showToast('Comparison saved as note!'); }}
            onCreateFlashcard={(data) => { createFlashcard(data); showToast('Flashcard created from comparison!'); }}
            onCreateGap={(data) => { createGap(data); showToast('Research gap created from comparison!'); }}
          />
        );
      case 'reports':
        return (
          <ProjectReports
            project={project}
            sources={sources}
            notes={notes}
            gaps={gaps}
            milestones={milestones}
            flashcards={flashcards}
            tasks={tasks}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-sm shadow-2xl text-xs font-bold tracking-wide transition-all ${
            toast.type === 'success' ? 'bg-[#a3e635] text-[#08090a] shadow-[0_0_20px_rgba(163,230,53,0.4)]' : 'bg-[#181b22] text-white border border-[#222732]'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Back button & Title breadcrumb */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#a3e635] transition-colors mb-3 font-semibold"
        >
          <ArrowLeft size={13} /> Back to Research Studio
        </button>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-sm shrink-0 flex items-center justify-center border border-[#1c2028]"
              style={{ backgroundColor: project.coverColor || '#14171d' }}
            >
              <BookOpen size={16} className="text-[#a3e635]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#a3e635] leading-tight tracking-tight">{project.title}</h1>
              {project.description && (
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{project.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={project.status || 'active'}
              onChange={(e) => {
                updateProject(project.id, { status: e.target.value });
                showToast(`Status: ${e.target.value}`);
              }}
              className="text-xs border border-[#1c2028] rounded-sm px-2.5 py-1.5 bg-[#0e1014] font-medium text-[#f3f4f6] focus:outline-none focus:border-[#a3e635] cursor-pointer"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── 9 Tabs Navigation ── */}
      <div className="flex border-b border-[#1c2028] overflow-x-auto no-scrollbar gap-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const counts = {
            sources: sources.length,
            notes: notes.length,
            flashcards: flashcards.length,
            gaps: gaps.filter((g) => g.status === 'open').length,
          };
          const count = counts[id];

          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors shrink-0 ${
                activeTab === id
                  ? 'border-[#a3e635] text-[#a3e635]'
                  : 'border-transparent text-gray-400 hover:text-[#a3e635]'
              }`}
            >
              <Icon size={13} />
              {label}
              {count !== undefined && count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    activeTab === id ? 'bg-[#a3e635] text-[#08090a]' : 'bg-[#181b22] text-gray-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Active Tab Component ── */}
      <main className="min-h-[480px]">
        {renderTab()}
      </main>
    </div>
  );
}
