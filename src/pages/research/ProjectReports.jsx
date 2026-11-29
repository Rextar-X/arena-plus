// src/pages/research/ProjectReports.jsx
// Comprehensive Report Builder (9 modular sections) and Weekly Knowledge Report with Markdown export
import { useState } from 'react';
import {
  Download, FileText, Calendar, CheckCircle, AlertCircle,
  ExternalLink, Edit3, Trash2, Plus, ArrowUp, ArrowDown, Save, Sparkles
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/helpers';

function downloadFile(content, filename, type = 'text/markdown') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ProjectReports({
  project,
  sources = [],
  notes = [],
  gaps = [],
  milestones = [],
  flashcards = [],
  tasks = [],
}) {
  const [activeView, setActiveView] = useState('builder'); // 'builder' | 'weekly'
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // ── Weekly Report Calculations ──
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const sourcesAddedThisWeek = sources.filter((s) => new Date(s.addedAt).getTime() >= sevenDaysAgo);
  const sourcesReadThisWeek = sources.filter(
    (s) => s.readingStatus === 'completed' && new Date(s.addedAt).getTime() >= sevenDaysAgo
  );
  const notesCreatedThisWeek = notes.filter((n) => new Date(n.createdAt).getTime() >= sevenDaysAgo);
  const cardsReviewedThisWeek = flashcards.filter(
    (c) => c.lastReviewedAt && new Date(c.lastReviewedAt).getTime() >= sevenDaysAgo
  );
  const cardsMasteredThisWeek = flashcards.filter(
    (c) => c.reviewStatus === 'mastered' && c.lastReviewedAt && new Date(c.lastReviewedAt).getTime() >= sevenDaysAgo
  );
  const milestonesCompletedThisWeek = milestones.filter(
    (m) => m.completed && m.completedAt && new Date(m.completedAt).getTime() >= sevenDaysAgo
  );
  const answeredGaps = gaps.filter((g) => g.status === 'answered');
  const openGaps = gaps.filter((g) => g.status === 'open');

  // ── Modular Report Builder State (9 Sections) ──
  const [sections, setSections] = useState(() => [
    {
      id: 'sec-1',
      title: '1. Research Objective',
      content: project.description || 'Define the core problem space, target customers, and unit economics.',
      enabled: true,
    },
    {
      id: 'sec-2',
      title: '2. Executive Summary',
      content:
        notes[0]?.content ||
        'The intersection of structured knowledge capture and spaced repetition presents a high-retention software opportunity.',
      enabled: true,
    },
    {
      id: 'sec-3',
      title: '3. Research Methodology',
      content:
        `Qualitative customer interviews, competitor teardowns, and macro industry reports compiled across ${sources.length} primary and secondary sources.`,
      enabled: true,
    },
    {
      id: 'sec-4',
      title: '4. Sources & Literature Ingested',
      content: sources
        .map((s, idx) => `${idx + 1}. **${s.title}** (${s.category || 'General'}) — ${s.url || 'Internal documentation'}`)
        .join('\n'),
      enabled: true,
    },
    {
      id: 'sec-5',
      title: '5. Key Findings & Empirical Takeaways',
      content:
        notes.map((n) => `### ${n.title}\n${n.content.slice(0, 180)}...`).join('\n\n') ||
        'Founders lose 3-6 hours weekly on fragmented recall. Users exhibit strong willingness to pay for active study loops.',
      enabled: true,
    },
    {
      id: 'sec-6',
      title: '6. Competitor Comparison',
      content:
        'Competitors (Notion AI, Mem, Obsidian) focus on passive storage rather than active recall loops, leaving an open market wedge.',
      enabled: true,
    },
    {
      id: 'sec-7',
      title: '7. Conclusions & Strategic Synthesis',
      content:
        'Proceed with building an integrated research-to-mastery workflow. Prioritize spaced repetition flashcards and gap resolution.',
      enabled: true,
    },
    {
      id: 'sec-8',
      title: '8. Unanswered Questions & Research Gaps',
      content:
        openGaps.map((g, idx) => `${idx + 1}. [${g.priority.toUpperCase()}] ${g.question}`).join('\n') ||
        'All current research hypotheses have been verified.',
      enabled: true,
    },
    {
      id: 'sec-9',
      title: '9. References & Traceability',
      content: sources
        .filter((s) => s.url)
        .map((s) => `- ${s.title}: <${s.url}>`)
        .join('\n') || '- All primary data stored locally in ARENA+ Research Studio.',
      enabled: true,
    },
  ]);

  const [editingSectionId, setEditingSectionId] = useState(null);

  const toggleSection = (id) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const updateSectionContent = (id, newContent) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, content: newContent } : s))
    );
  };

  const moveSection = (idx, direction) => {
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= sections.length) return;
    const reordered = [...sections];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(newIdx, 0, moved);
    setSections(reordered);
  };

  const handleExportFullReport = () => {
    const enabledSections = sections.filter((s) => s.enabled);
    const lines = [
      `# Research Report: ${project.title}`,
      `*Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} via ARENA+ Research Studio*\n`,
      `---\n`,
    ];

    enabledSections.forEach((sec) => {
      lines.push(`## ${sec.title}\n`);
      lines.push(`${sec.content}\n\n---\n`);
    });

    downloadFile(lines.join('\n'), `${project.title.toLowerCase().replace(/\s+/g, '-')}-report.md`);
    showToast('Report downloaded as Markdown!');
  };

  const handleExportWeeklyReport = () => {
    const lines = [
      `# Weekly Knowledge Report: ${project.title}`,
      `*Reporting Period: ${new Date(sevenDaysAgo).toLocaleDateString()} to ${new Date().toLocaleDateString()}*\n`,
      `---\n`,
      `### Weekly Activity Metrics:`,
      `- Sources Added This Week: ${sourcesAddedThisWeek.length}`,
      `- Sources Completed / Read: ${sourcesReadThisWeek.length}`,
      `- Notes Created: ${notesCreatedThisWeek.length}`,
      `- Flashcards Reviewed: ${cardsReviewedThisWeek.length}`,
      `- Flashcards Mastered: ${cardsMasteredThisWeek.length}`,
      `- Milestones Completed: ${milestonesCompletedThisWeek.length}`,
      `- Research Gaps Answered: ${answeredGaps.length}\n`,
      `### Important Findings Documented This Week:`,
      notesCreatedThisWeek.map((n) => `• **${n.title}**: ${n.content.slice(0, 120)}...`).join('\n') || '• No notes logged this week.',
      `\n### Remaining Unanswered Questions:`,
      openGaps.map((g) => `• [${g.priority.toUpperCase()}] ${g.question}`).join('\n') || '• All tracked questions answered.',
      `\n### Suggested Next Actions:`,
      tasks.filter((t) => t.status !== 'completed').map((t) => `• [${t.priority.toUpperCase()}] ${t.title}`).join('\n') || '• No urgent pending tasks.',
    ];

    downloadFile(lines.join('\n'), `${project.title.toLowerCase().replace(/\s+/g, '-')}-weekly-report.md`);
    showToast('Weekly report downloaded as Markdown!');
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-sm shadow-xl text-xs font-semibold bg-charcoal-900 text-white">
          {toast}
        </div>
      )}

      {/* ── View Switcher & Export Header ── */}
      <div className="bg-white border border-gray-200 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView('builder')}
            className={`text-xs px-3 py-1.5 rounded-sm transition-all font-semibold ${
              activeView === 'builder'
                ? 'bg-charcoal-900 text-white shadow-xs'
                : 'text-gray-600 hover:text-charcoal-900 bg-cream-100'
            }`}
          >
            Report Builder (9 Sections)
          </button>
          <button
            onClick={() => setActiveView('weekly')}
            className={`text-xs px-3 py-1.5 rounded-sm transition-all font-semibold ${
              activeView === 'weekly'
                ? 'bg-charcoal-900 text-white shadow-xs'
                : 'text-gray-600 hover:text-charcoal-900 bg-cream-100'
            }`}
          >
            Weekly Knowledge Report
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeView === 'builder' ? (
            <button
              onClick={handleExportFullReport}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Download size={13} /> Export Full Report (.md)
            </button>
          ) : (
            <button
              onClick={handleExportWeeklyReport}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Download size={13} /> Export Weekly Report (.md)
            </button>
          )}
        </div>
      </div>

      {/* ── Report Builder View ── */}
      {activeView === 'builder' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Modular report structure. Toggle, edit, or reorder sections before exporting.</span>
            <span>{sections.filter((s) => s.enabled).length} of {sections.length} sections included</span>
          </div>

          <div className="space-y-3">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className={`bg-white border rounded-sm transition-all overflow-hidden ${
                  sec.enabled ? 'border-gray-200 shadow-2xs' : 'border-gray-200 opacity-50 bg-gray-50'
                }`}
              >
                <div className="p-3.5 bg-cream-50/60 border-b border-gray-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={sec.enabled}
                      onChange={() => toggleSection(sec.id)}
                      className="rounded text-charcoal-900 focus:ring-0 cursor-pointer"
                    />
                    <h3 className="text-xs font-bold text-charcoal-900">{sec.title}</h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-gray-400 hover:text-charcoal-900 disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sections.length - 1}
                      className="p-1 text-gray-400 hover:text-charcoal-900 disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown size={12} />
                    </button>
                    {editingSectionId !== sec.id ? (
                      <button
                        onClick={() => setEditingSectionId(sec.id)}
                        className="p-1 text-gray-400 hover:text-charcoal-900"
                        title="Edit section content"
                      >
                        <Edit3 size={12} />
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditingSectionId(null)}
                        className="p-1 text-green-700 hover:text-green-800"
                        title="Done editing"
                      >
                        <CheckCircle size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 text-xs leading-relaxed text-gray-700 whitespace-pre-wrap">
                  {editingSectionId === sec.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={sec.content}
                        onChange={(e) => updateSectionContent(sec.id, e.target.value)}
                        className="textarea-field text-xs leading-relaxed"
                        rows={6}
                      />
                      <div className="flex justify-end">
                        <button
                          onClick={() => setEditingSectionId(null)}
                          className="btn-primary text-xs py-1 px-3"
                        >
                          Save Section
                        </button>
                      </div>
                    </div>
                  ) : (
                    sec.content
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Weekly Knowledge Report View ── */}
      {activeView === 'weekly' && (
        <div className="bg-white border border-gray-200 rounded-sm p-6 space-y-6 shadow-2xs">
          <div className="border-b border-gray-100 pb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-900 bg-cream-200 px-2 py-0.5 rounded-sm">
              Weekly Knowledge Summary
            </span>
            <h3 className="text-base font-bold text-charcoal-900 mt-2">
              Progress & Discoveries for "{project.title}"
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Review what was collected, learned, and resolved over the past 7 days.
            </p>
          </div>

          {/* Metric Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
              <p className="text-xl font-bold text-charcoal-900">{sourcesAddedThisWeek.length}</p>
              <p className="text-[11px] text-gray-600">Sources Ingested</p>
            </div>
            <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
              <p className="text-xl font-bold text-charcoal-900">{notesCreatedThisWeek.length}</p>
              <p className="text-[11px] text-gray-600">Notes Drafted</p>
            </div>
            <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
              <p className="text-xl font-bold text-charcoal-900">{cardsReviewedThisWeek.length}</p>
              <p className="text-[11px] text-gray-600">Cards Reviewed</p>
            </div>
            <div className="p-3 bg-cream-50 rounded-sm border border-gray-100">
              <p className="text-xl font-bold text-charcoal-900">{milestonesCompletedThisWeek.length}</p>
              <p className="text-[11px] text-gray-600">Milestones Done</p>
            </div>
          </div>

          {/* Synthesized Findings */}
          <div>
            <h4 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider mb-2">
              Important Findings Synthesized
            </h4>
            {notesCreatedThisWeek.length === 0 ? (
              <p className="text-xs text-gray-400 bg-cream-50 p-3 rounded-sm">
                No new notes were created during this 7-day period.
              </p>
            ) : (
              <div className="space-y-2">
                {notesCreatedThisWeek.map((n) => (
                  <div key={n.id} className="p-3 bg-cream-50 rounded-sm border border-gray-100 text-xs">
                    <p className="font-semibold text-charcoal-900">{n.title}</p>
                    <p className="text-gray-600 mt-1 line-clamp-2 leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Unanswered Gaps */}
          <div>
            <h4 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider mb-2">
              Remaining Unanswered Questions ({openGaps.length})
            </h4>
            {openGaps.length === 0 ? (
              <p className="text-xs text-green-700 bg-green-50 p-3 rounded-sm border border-green-200">
                All tracked research gaps have been resolved!
              </p>
            ) : (
              <div className="space-y-1.5">
                {openGaps.map((g) => (
                  <div key={g.id} className="p-2.5 bg-amber-50/60 rounded-sm border border-amber-200 text-xs flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-amber-800">[{g.priority}]</span>
                      <span className="text-amber-950 font-medium">{g.question}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
