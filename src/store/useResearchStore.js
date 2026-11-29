// src/store/useResearchStore.js
// Separate persisted store for all Research Studio data
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  SAMPLE_RESEARCH_PROJECTS,
  SAMPLE_PROJECT_SOURCES,
  SAMPLE_RESEARCH_NOTES,
  SAMPLE_FLASHCARDS,
  SAMPLE_MILESTONES,
  SAMPLE_GAPS,
  SAMPLE_TASKS,
  SAMPLE_INBOX,
  SAMPLE_ACTIVITIES,
} from '../data/researchSampleData';

const uid = () => `r-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const useResearchStore = create(
  persist(
    (set, get) => ({
      // ── State ───────────────────────────────────────────────
      projects: [],
      sources: [],
      notes: [],
      flashcards: [],
      milestones: [],
      gaps: [],
      tasks: [],
      inbox: [],
      activities: [],
      conversations: [], // { id, projectId, messages: [] }
      hasSeededResearch: false,

      // ── Seed ────────────────────────────────────────────────
      seedResearchData: () => {
        if (get().hasSeededResearch) return;
        set({
          projects: SAMPLE_RESEARCH_PROJECTS,
          sources: SAMPLE_PROJECT_SOURCES,
          notes: SAMPLE_RESEARCH_NOTES,
          flashcards: SAMPLE_FLASHCARDS,
          milestones: SAMPLE_MILESTONES,
          gaps: SAMPLE_GAPS,
          tasks: SAMPLE_TASKS,
          inbox: SAMPLE_INBOX,
          activities: SAMPLE_ACTIVITIES,
          hasSeededResearch: true,
        });
      },

      // ── Activity Logging ────────────────────────────────────
      logActivity: ({ projectId, type, title }) => {
        const activity = {
          id: uid(),
          projectId: projectId || null,
          type,
          title,
          timestamp: new Date().toISOString(),
        };
        set((s) => ({
          activities: [activity, ...s.activities].slice(0, 50),
        }));
      },

      // ── Projects ────────────────────────────────────────────
      createProject: ({ title, description, coverColor }) => {
        const project = {
          id: uid(),
          title,
          description: description || '',
          coverColor: coverColor || '#faf8f3',
          status: 'active', // 'active' | 'paused' | 'completed' | 'archived'
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ projects: [project, ...s.projects] }));
        get().logActivity({ projectId: project.id, type: 'project_created', title: `Created research project: ${title}` });
        return project;
      },

      updateProject: (id, updates) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      archiveProject: (id) => {
        const proj = get().projects.find((p) => p.id === id);
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, status: 'archived', updatedAt: new Date().toISOString() } : p
          ),
        }));
        if (proj) {
          get().logActivity({ projectId: id, type: 'project_archived', title: `Archived project: ${proj.title}` });
        }
      },

      duplicateProject: (id) => {
        const original = get().projects.find((p) => p.id === id);
        if (!original) return null;
        const newProjectId = uid();
        const duplicatedProject = {
          ...original,
          id: newProjectId,
          title: `${original.title} (Copy)`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const origSources = get().sources.filter((x) => x.projectId === id);
        const duplicatedSources = origSources.map((s) => ({
          ...s,
          id: uid(),
          projectId: newProjectId,
          addedAt: new Date().toISOString(),
        }));

        const origNotes = get().notes.filter((x) => x.projectId === id);
        const duplicatedNotes = origNotes.map((n) => ({
          ...n,
          id: uid(),
          projectId: newProjectId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));

        const origCards = get().flashcards.filter((x) => x.projectId === id);
        const duplicatedCards = origCards.map((c) => ({
          ...c,
          id: uid(),
          projectId: newProjectId,
          reviewStatus: 'new',
          timesReviewed: 0,
          timesCorrect: 0,
        }));

        const origMs = get().milestones.filter((x) => x.projectId === id);
        const duplicatedMs = origMs.map((m) => ({
          ...m,
          id: uid(),
          projectId: newProjectId,
          completed: false,
          completedAt: null,
        }));

        const origGaps = get().gaps.filter((x) => x.projectId === id);
        const duplicatedGaps = origGaps.map((g) => ({
          ...g,
          id: uid(),
          projectId: newProjectId,
          status: 'open',
          createdAt: new Date().toISOString(),
        }));

        set((s) => ({
          projects: [duplicatedProject, ...s.projects],
          sources: [...s.sources, ...duplicatedSources],
          notes: [...s.notes, ...duplicatedNotes],
          flashcards: [...s.flashcards, ...duplicatedCards],
          milestones: [...s.milestones, ...duplicatedMs],
          gaps: [...s.gaps, ...duplicatedGaps],
        }));

        get().logActivity({ projectId: newProjectId, type: 'project_duplicated', title: `Duplicated project into: ${duplicatedProject.title}` });
        return duplicatedProject;
      },

      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          sources: s.sources.filter((x) => x.projectId !== id),
          notes: s.notes.filter((x) => x.projectId !== id),
          flashcards: s.flashcards.filter((x) => x.projectId !== id),
          milestones: s.milestones.filter((x) => x.projectId !== id),
          gaps: s.gaps.filter((x) => x.projectId !== id),
          tasks: s.tasks.filter((x) => x.projectId !== id),
          conversations: s.conversations.filter((x) => x.projectId !== id),
          activities: s.activities.filter((x) => x.projectId !== id),
        })),

      // ── Sources ─────────────────────────────────────────────
      addSource: ({
        projectId,
        type,
        title,
        url,
        content,
        description,
        category,
        tags,
        readingStatus,
        confidence,
        personalAnnotations,
        keyTakeaways,
        linkedSourceIds,
        assignedGapIds,
        blockId,
      }) => {
        const source = {
          id: uid(),
          projectId: projectId || null,
          type: type || 'link',
          title: title || 'Untitled Source',
          url: url || '',
          content: content || '',
          description: description || '',
          category: category || 'Other',
          tags: Array.isArray(tags) ? tags : [],
          readingStatus: readingStatus || 'to_read', // 'to_read' | 'reading' | 'completed'
          confidence: confidence || 'unverified', // 'verified' | 'needs_evidence' | 'unverified'
          personalAnnotations: personalAnnotations || '',
          keyTakeaways: Array.isArray(keyTakeaways) ? keyTakeaways : [],
          linkedSourceIds: Array.isArray(linkedSourceIds) ? linkedSourceIds : [],
          assignedGapIds: Array.isArray(assignedGapIds) ? assignedGapIds : [],
          blockId: blockId || null,
          noteIds: [],
          addedAt: new Date().toISOString(),
        };
        set((s) => ({
          sources: [source, ...s.sources],
          projects: s.projects.map((p) =>
            p.id === projectId ? { ...p, updatedAt: new Date().toISOString() } : p
          ),
        }));
        get().logActivity({ projectId, type: 'source_added', title: `Added source: ${source.title}` });
        return source;
      },

      updateSource: (id, updates) => {
        set((s) => ({
          sources: s.sources.map((src) =>
            src.id === id ? { ...src, ...updates } : src
          ),
        }));
      },

      removeSource: (sourceId) => {
        const src = get().sources.find((x) => x.id === sourceId);
        set((s) => ({ sources: s.sources.filter((x) => x.id !== sourceId) }));
        if (src) {
          get().logActivity({ projectId: src.projectId, type: 'source_removed', title: `Removed source: ${src.title}` });
        }
      },

      getProjectSources: (projectId) => get().sources.filter((x) => x.projectId === projectId),

      // ── Notes ───────────────────────────────────────────────
      createNote: ({ projectId, title, content, format, tags, confidence, sourceIds, flashcardIds }) => {
        const note = {
          id: uid(),
          projectId,
          title: title || 'Untitled Note',
          content: content || '',
          format: format || 'detailed', // 'quick' | 'detailed' | 'findings' | 'revision'
          tags: Array.isArray(tags) ? tags : [],
          confidence: confidence || 'unverified',
          sourceIds: Array.isArray(sourceIds) ? sourceIds : [],
          flashcardIds: Array.isArray(flashcardIds) ? flashcardIds : [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          notes: [note, ...s.notes],
          projects: s.projects.map((p) =>
            p.id === projectId ? { ...p, updatedAt: new Date().toISOString() } : p
          ),
        }));
        get().logActivity({ projectId, type: 'note_created', title: `Created note: ${note.title}` });
        return note;
      },

      updateNote: (id, updates) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
          ),
        })),

      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      getProjectNotes: (projectId) => get().notes.filter((n) => n.projectId === projectId),

      // ── Flashcards & Spaced Repetition ──────────────────────
      createFlashcard: ({ projectId, question, answer, cardType, difficulty, tags, sourceIds }) => {
        const card = {
          id: uid(),
          projectId,
          question,
          answer,
          cardType: cardType || 'qa', // 'definition' | 'concept' | 'qa' | 'comparison' | 'facts'
          difficulty: difficulty || 'intermediate', // 'beginner' | 'intermediate' | 'advanced'
          tags: Array.isArray(tags) ? tags : [],
          sourceIds: Array.isArray(sourceIds) ? sourceIds : [],
          reviewStatus: 'new', // 'new' | 'practice' | 'mastered'
          lastReviewedAt: null,
          nextReviewAt: new Date().toISOString(),
          timesReviewed: 0,
          timesCorrect: 0,
          streak: 0,
        };
        set((s) => ({ flashcards: [card, ...s.flashcards] }));
        get().logActivity({ projectId, type: 'flashcard_created', title: `Created flashcard: ${card.question.slice(0, 40)}...` });
        return card;
      },

      updateFlashcard: (id, updates) =>
        set((s) => ({
          flashcards: s.flashcards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteFlashcard: (id) =>
        set((s) => ({ flashcards: s.flashcards.filter((c) => c.id !== id) })),

      reviewFlashcard: (id, grade) => {
        // grade: 'know_it' | 'practice' | 'difficult'
        const card = get().flashcards.find((c) => c.id === id);
        if (!card) return;

        const isMastered = grade === 'know_it';
        const isDifficult = grade === 'difficult';
        const newTimesReviewed = (card.timesReviewed || 0) + 1;
        const newTimesCorrect = (card.timesCorrect || 0) + (isMastered ? 1 : 0);
        const newStreak = isMastered ? (card.streak || 0) + 1 : 0;

        // Interval: difficult -> 1 day, practice -> 2 days, know_it -> 7 days
        const intervalDays = isDifficult ? 1 : grade === 'practice' ? 2 : 7;
        const nextReview = new Date(Date.now() + intervalDays * 86400000).toISOString();
        const status = isMastered ? 'mastered' : 'practice';

        set((s) => ({
          flashcards: s.flashcards.map((c) =>
            c.id === id
              ? {
                  ...c,
                  reviewStatus: status,
                  lastReviewedAt: new Date().toISOString(),
                  nextReviewAt: nextReview,
                  timesReviewed: newTimesReviewed,
                  timesCorrect: newTimesCorrect,
                  streak: newStreak,
                }
              : c
          ),
        }));

        get().logActivity({
          projectId: card.projectId,
          type: 'flashcard_reviewed',
          title: `Reviewed card: ${card.question.slice(0, 30)}... (${grade === 'know_it' ? 'Mastered' : grade})`,
        });
      },

      getProjectFlashcards: (projectId) =>
        get().flashcards.filter((c) => c.projectId === projectId),

      // ── Milestones ───────────────────────────────────────────
      createMilestone: ({ projectId, title, description, priority, dueDate, relatedSourceIds, relatedNoteIds }) => {
        const ms = {
          id: uid(),
          projectId,
          title,
          description: description || '',
          priority: priority || 'medium',
          status: 'pending', // 'pending' | 'in_progress' | 'completed'
          completed: false,
          completedAt: null,
          dueDate: dueDate || null,
          relatedSourceIds: Array.isArray(relatedSourceIds) ? relatedSourceIds : [],
          relatedNoteIds: Array.isArray(relatedNoteIds) ? relatedNoteIds : [],
          order: get().milestones.filter((m) => m.projectId === projectId).length + 1,
        };
        set((s) => ({ milestones: [ms, ...s.milestones] }));
        get().logActivity({ projectId, type: 'milestone_created', title: `Added milestone: ${title}` });
        return ms;
      },

      toggleMilestone: (id) => {
        const ms = get().milestones.find((m) => m.id === id);
        if (!ms) return;
        const newCompleted = !ms.completed;
        const newStatus = newCompleted ? 'completed' : 'pending';
        set((s) => ({
          milestones: s.milestones.map((m) =>
            m.id === id
              ? {
                  ...m,
                  completed: newCompleted,
                  status: newStatus,
                  completedAt: newCompleted ? new Date().toISOString() : null,
                }
              : m
          ),
        }));
        if (newCompleted) {
          get().logActivity({ projectId: ms.projectId, type: 'milestone_completed', title: `Completed milestone: ${ms.title}` });
        }
      },

      updateMilestone: (id, updates) =>
        set((s) => ({
          milestones: s.milestones.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        })),

      deleteMilestone: (id) =>
        set((s) => ({ milestones: s.milestones.filter((m) => m.id !== id) })),

      getProjectMilestones: (projectId) =>
        get()
          .milestones.filter((m) => m.projectId === projectId)
          .sort((a, b) => a.order - b.order),

      // ── Research Gaps ────────────────────────────────────────
      createGap: ({ projectId, question, description, priority, notes, answer, sourceIds }) => {
        const gap = {
          id: uid(),
          projectId,
          question,
          description: description || '',
          priority: priority || 'medium', // 'low' | 'medium' | 'high'
          status: 'open', // 'open' | 'investigating' | 'answered'
          sourceIds: Array.isArray(sourceIds) ? sourceIds : [],
          notes: notes || '',
          answer: answer || '',
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ gaps: [gap, ...s.gaps] }));
        get().logActivity({ projectId, type: 'gap_created', title: `Identified research gap: ${question.slice(0, 40)}...` });
        return gap;
      },

      updateGap: (id, updates) => {
        const gap = get().gaps.find((g) => g.id === id);
        set((s) => ({
          gaps: s.gaps.map((g) => (g.id === id ? { ...g, ...updates } : g)),
        }));
        if (updates.status === 'answered' && gap && gap.status !== 'answered') {
          get().logActivity({ projectId: gap.projectId, type: 'gap_answered', title: `Resolved research gap: ${gap.question.slice(0, 35)}...` });
        }
      },

      deleteGap: (id) => set((s) => ({ gaps: s.gaps.filter((g) => g.id !== id) })),

      getProjectGaps: (projectId) => get().gaps.filter((g) => g.projectId === projectId),

      // ── Tasks (Idea to Action) ──────────────────────────────
      createTask: ({ projectId, title, description, priority, dueDate, relatedSourceId, relatedNoteId }) => {
        const task = {
          id: uid(),
          projectId,
          title,
          description: description || '',
          status: 'pending', // 'pending' | 'in_progress' | 'completed'
          priority: priority || 'medium', // 'low' | 'medium' | 'high'
          dueDate: dueDate || null,
          relatedSourceId: relatedSourceId || null,
          relatedNoteId: relatedNoteId || null,
          createdAt: new Date().toISOString(),
          completedAt: null,
        };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        get().logActivity({ projectId, type: 'task_created', title: `Created action task: ${title}` });
        return task;
      },

      updateTask: (id, updates) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      toggleTask: (id) => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task) return;
        const isDone = task.status === 'completed';
        const newStatus = isDone ? 'pending' : 'completed';
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: newStatus,
                  completedAt: !isDone ? new Date().toISOString() : null,
                }
              : t
          ),
        }));
        if (!isDone) {
          get().logActivity({ projectId: task.projectId, type: 'task_completed', title: `Completed task: ${task.title}` });
        }
      },

      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      getProjectTasks: (projectId) => get().tasks.filter((t) => t.projectId === projectId),

      // ── Research Inbox ──────────────────────────────────────
      addToInbox: ({ type, title, url, content, description, category, tags, blockId }) => {
        const item = {
          id: uid(),
          type: type || 'link',
          title: title || 'Untitled Inbox Item',
          url: url || '',
          content: content || '',
          description: description || '',
          category: category || 'Other',
          tags: Array.isArray(tags) ? tags : [],
          blockId: blockId || null,
          addedAt: new Date().toISOString(),
        };
        set((s) => ({ inbox: [item, ...s.inbox] }));
        get().logActivity({ projectId: null, type: 'inbox_added', title: `Saved to Research Inbox: ${item.title}` });
        return item;
      },

      removeFromInbox: (id) => set((s) => ({ inbox: s.inbox.filter((x) => x.id !== id) })),

      assignInboxItemToProject: (inboxId, targetProjectId) => {
        const item = get().inbox.find((x) => x.id === inboxId);
        if (!item) return;

        // Add as a source in target project
        get().addSource({
          projectId: targetProjectId,
          type: item.type,
          title: item.title,
          url: item.url,
          content: item.content,
          description: item.description,
          category: item.category,
          tags: item.tags,
          blockId: item.blockId,
        });

        // Remove from inbox
        get().removeFromInbox(inboxId);
      },

      // ── Conversations (Ask Research) ─────────────────────────
      getConversation: (projectId) => {
        return get().conversations.find((c) => c.projectId === projectId) || null;
      },

      addMessage: (projectId, message) => {
        const existing = get().conversations.find((c) => c.projectId === projectId);
        if (existing) {
          set((s) => ({
            conversations: s.conversations.map((c) =>
              c.projectId === projectId
                ? { ...c, messages: [...c.messages, message] }
                : c
            ),
          }));
        } else {
          set((s) => ({
            conversations: [
              ...s.conversations,
              { id: uid(), projectId, messages: [message] },
            ],
          }));
        }
      },

      clearConversation: (projectId) =>
        set((s) => ({
          conversations: s.conversations.filter((c) => c.projectId !== projectId),
        })),

      // ── Computed Stats & Analytics ───────────────────────────
      getProjectStats: (projectId) => {
        const { sources, notes, flashcards, milestones, gaps, tasks } = get();
        const pSources = sources.filter((x) => x.projectId === projectId);
        const pNotes = notes.filter((x) => x.projectId === projectId);
        const pCards = flashcards.filter((x) => x.projectId === projectId);
        const pMilestones = milestones.filter((x) => x.projectId === projectId);
        const pGaps = gaps.filter((x) => x.projectId === projectId);
        const pTasks = tasks.filter((x) => x.projectId === projectId);

        const mastered = pCards.filter((c) => c.reviewStatus === 'mastered').length;
        const needsPractice = pCards.filter((c) => c.reviewStatus === 'practice').length;
        const newCards = pCards.filter((c) => c.reviewStatus === 'new').length;
        const reviewed = pCards.filter((c) => (c.timesReviewed || 0) > 0).length;
        const totalCorrect = pCards.reduce((a, c) => a + (c.timesCorrect || 0), 0);
        const totalReviews = pCards.reduce((a, c) => a + (c.timesReviewed || 0), 0);
        const accuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0;

        const completedMilestones = pMilestones.filter((m) => m.completed).length;
        const milestoneProgress =
          pMilestones.length > 0
            ? Math.round((completedMilestones / pMilestones.length) * 100)
            : 0;

        const sourcesRead = pSources.filter((s) => s.readingStatus === 'completed').length;
        const sourcesReading = pSources.filter((s) => s.readingStatus === 'reading').length;
        const sourcesToRead = pSources.filter((s) => s.readingStatus === 'to_read' || !s.readingStatus).length;
        const readingProgress =
          pSources.length > 0 ? Math.round((sourcesRead / pSources.length) * 100) : 0;

        const openGaps = pGaps.filter((g) => g.status === 'open').length;
        const investigatingGaps = pGaps.filter((g) => g.status === 'investigating').length;
        const answeredGaps = pGaps.filter((g) => g.status === 'answered').length;
        const gapProgress =
          pGaps.length > 0 ? Math.round((answeredGaps / pGaps.length) * 100) : 0;

        const completedTasks = pTasks.filter((t) => t.status === 'completed').length;
        const pendingTasks = pTasks.filter((t) => t.status !== 'completed').length;

        return {
          sourceCount: pSources.length,
          sourcesRead,
          sourcesReading,
          sourcesToRead,
          readingProgress,
          noteCount: pNotes.length,
          flashcardCount: pCards.length,
          mastered,
          needsPractice,
          newCards,
          reviewed,
          accuracy,
          completedMilestones,
          totalMilestones: pMilestones.length,
          milestoneProgress,
          openGaps,
          investigatingGaps,
          answeredGaps,
          totalGaps: pGaps.length,
          gapProgress,
          completedTasks,
          pendingTasks,
          totalTasks: pTasks.length,
        };
      },

      getGlobalResearchStats: () => {
        const { projects, sources, notes, flashcards, milestones, gaps, tasks } = get();
        const activeProjects = projects.filter((p) => p.status === 'active' || !p.status);
        const completedMilestones = milestones.filter((m) => m.completed).length;
        const answeredGaps = gaps.filter((g) => g.status === 'answered').length;
        const openGaps = gaps.filter((g) => g.status === 'open').length;
        const masteredCards = flashcards.filter((c) => c.reviewStatus === 'mastered').length;
        const practiceCards = flashcards.filter((c) => c.reviewStatus === 'practice').length;

        // Weekly activity calculation (last 7 days)
        const sevenDaysAgo = Date.now() - 7 * 86400000;
        const sourcesThisWeek = sources.filter((s) => new Date(s.addedAt).getTime() >= sevenDaysAgo).length;
        const notesThisWeek = notes.filter((n) => new Date(n.createdAt).getTime() >= sevenDaysAgo).length;
        const flashcardsReviewedThisWeek = flashcards.filter(
          (c) => c.lastReviewedAt && new Date(c.lastReviewedAt).getTime() >= sevenDaysAgo
        ).length;
        const milestonesCompletedThisWeek = milestones.filter(
          (m) => m.completedAt && new Date(m.completedAt).getTime() >= sevenDaysAgo
        ).length;

        return {
          totalProjects: projects.length,
          activeProjects: activeProjects.length,
          totalSources: sources.length,
          totalNotes: notes.length,
          totalFlashcards: flashcards.length,
          masteredCards,
          practiceCards,
          completedMilestones,
          totalMilestones: milestones.length,
          openGaps,
          answeredGaps,
          sourcesThisWeek,
          notesThisWeek,
          flashcardsReviewedThisWeek,
          milestonesCompletedThisWeek,
        };
      },

      getRecentActivities: (limit = 10) => {
        return get().activities.slice(0, limit);
      },

      getPendingNextActions: (limit = 5) => {
        const { sources, flashcards, gaps, tasks, projects } = get();
        const actions = [];

        // 1. Incomplete tasks
        tasks.filter((t) => t.status !== 'completed').forEach((t) => {
          const proj = projects.find((p) => p.id === t.projectId);
          actions.push({
            id: `act-task-${t.id}`,
            projectId: t.projectId,
            projectName: proj?.title || 'Project',
            type: 'task',
            title: `Task: ${t.title}`,
            urgency: t.priority === 'high' ? 'High' : 'Normal',
            linkTab: 'overview',
          });
        });

        // 2. Unread sources
        sources.filter((s) => s.readingStatus === 'to_read').slice(0, 3).forEach((s) => {
          const proj = projects.find((p) => p.id === s.projectId);
          actions.push({
            id: `act-src-${s.id}`,
            projectId: s.projectId,
            projectName: proj?.title || 'Project',
            type: 'source',
            title: `Review unread source: "${s.title}"`,
            urgency: 'Normal',
            linkTab: 'sources',
          });
        });

        // 3. Difficult / Practice flashcards
        flashcards.filter((c) => c.reviewStatus === 'practice').slice(0, 3).forEach((c) => {
          const proj = projects.find((p) => p.id === c.projectId);
          actions.push({
            id: `act-card-${c.id}`,
            projectId: c.projectId,
            projectName: proj?.title || 'Project',
            type: 'flashcard',
            title: `Practice card: "${c.question.slice(0, 40)}..."`,
            urgency: 'High',
            linkTab: 'flashcards',
          });
        });

        // 4. Open research gaps
        gaps.filter((g) => g.status === 'open' && g.priority === 'high').slice(0, 2).forEach((g) => {
          const proj = projects.find((p) => p.id === g.projectId);
          actions.push({
            id: `act-gap-${g.id}`,
            projectId: g.projectId,
            projectName: proj?.title || 'Project',
            type: 'gap',
            title: `Investigate high-priority gap: "${g.question.slice(0, 40)}..."`,
            urgency: 'High',
            linkTab: 'gaps',
          });
        });

        return actions.slice(0, limit);
      },
    }),
    {
      name: 'arena-plus-research',
      version: 2,
      migrate: (persisted, version) => {
        if (version < 2) {
          return {
            ...persisted,
            tasks: persisted?.tasks || [],
            inbox: persisted?.inbox || [],
            activities: persisted?.activities || [],
          };
        }
        return persisted;
      },
    }
  )
);

export default useResearchStore;
