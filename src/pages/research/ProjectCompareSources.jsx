// src/pages/research/ProjectCompareSources.jsx
// Compare Sources feature allowing side-by-side comparison, conflict detection, and conversion into notes/flashcards/gaps
import { useState } from 'react';
import {
  GitCompare, CheckSquare, Plus, Save, Zap, AlertCircle,
  FileText, ExternalLink, ArrowRight, ShieldCheck, Check, RotateCcw
} from 'lucide-react';

export default function ProjectCompareSources({
  projectId,
  sources = [],
  onSaveAsNote,
  onCreateFlashcard,
  onCreateGap,
}) {
  const [selectedIds, setSelectedIds] = useState(() => {
    return sources.slice(0, 2).map((s) => s.id);
  });
  const [comparisonNotes, setComparisonNotes] = useState({
    similarities: '',
    differences: '',
    conflicts: '',
    missingInfo: '',
  });

  const selectedSources = sources.filter((s) => selectedIds.includes(s.id));

  const toggleSelectSource = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSaveToNotes = () => {
    const titles = selectedSources.map((s) => s.title).join(' vs ');
    const content = [
      `## Comparative Analysis: ${titles}\n`,
      `### Sources Compared:`,
      ...selectedSources.map((s) => `• **${s.title}** (${s.category || 'Source'}): ${s.description || s.content?.slice(0, 100)}`),
      `\n### Similarities & Converging Evidence:`,
      comparisonNotes.similarities || 'Both sources emphasize structured knowledge workflows.',
      `\n### Key Differences & Divergence:`,
      comparisonNotes.differences || 'Divergent perspectives on enterprise readiness and pricing elasticity.',
      `\n### Conflicting Claims:`,
      comparisonNotes.conflicts || 'Conflicting estimations of user retention and willingness to pay.',
      `\n### Missing Information:`,
      comparisonNotes.missingInfo || 'Independent verification of retention churn required.',
    ].join('\n');

    onSaveAsNote({
      projectId,
      title: `Comparison: ${titles.slice(0, 50)}...`,
      content,
      format: 'findings',
      confidence: 'verified',
      sourceIds: selectedSources.map((s) => s.id),
      tags: ['comparison', 'synthesis'],
    });
  };

  const handleCreateGap = () => {
    const titles = selectedSources.map((s) => s.title).join(' and ');
    onCreateGap({
      projectId,
      question: `What explains the conflicting claims between ${titles.slice(0, 50)}?`,
      description: comparisonNotes.conflicts || 'Need further empirical evidence to resolve discrepancies.',
      priority: 'high',
      sourceIds: selectedSources.map((s) => s.id),
    });
  };

  const handleCreateFlashcard = () => {
    const titles = selectedSources.map((s) => s.title).join(' vs ');
    onCreateFlashcard({
      projectId,
      question: `Compare the core theses of ${titles.slice(0, 60)}?`,
      answer: `Similarities: ${comparisonNotes.similarities || 'Shared focus on knowledge synthesis'}.\n\nDifferences: ${comparisonNotes.differences || 'Varying methodologies and market segments'}.`,
      cardType: 'comparison',
      difficulty: 'intermediate',
      sourceIds: selectedSources.map((s) => s.id),
    });
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <GitCompare size={16} className="text-charcoal-900" />
              <h2 className="text-sm font-bold text-charcoal-900">Compare Sources Workspace</h2>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Select two or more sources to compare arguments, spot conflicting claims, and synthesize findings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-charcoal-900 bg-cream-200 px-2.5 py-1 rounded-sm">
              {selectedSources.length} Selected
            </span>
          </div>
        </div>

        {/* Source Checklist */}
        <div>
          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Select sources to compare:
          </p>
          {sources.length < 2 ? (
            <p className="text-xs text-gray-400">Add at least two sources to this project to perform a comparison.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {sources.map((s) => {
                const isSelected = selectedIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSelectSource(s.id)}
                    className={`text-left p-2.5 rounded-sm border transition-all text-xs flex items-start gap-2 ${
                      isSelected
                        ? 'border-charcoal-900 bg-cream-100/80 font-medium'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-sm border mt-0.5 shrink-0 flex items-center justify-center ${
                        isSelected ? 'bg-charcoal-900 border-charcoal-900 text-white' : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check size={10} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-charcoal-900">{s.title}</p>
                      <p className="text-[10px] text-gray-400 truncate">{s.category || 'General'}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {selectedSources.length < 2 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm bg-white">
          <GitCompare size={32} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-700">Please select at least two sources above.</p>
          <p className="text-xs text-gray-400 mt-1">Side-by-side comparison matrix will appear here.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* ── Side-by-Side Source Grid ── */}
          <div className={`grid grid-cols-1 md:grid-cols-${Math.min(selectedSources.length, 3)} gap-4`}>
            {selectedSources.map((s) => (
              <div
                key={s.id}
                className="bg-white border border-gray-200 rounded-sm p-4 space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    <span>{s.category || 'Source'}</span>
                    <span className="capitalize">{s.readingStatus || 'to_read'}</span>
                  </div>
                  <h3 className="text-sm font-bold text-charcoal-900 leading-snug">{s.title}</h3>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-purple-600 hover:underline flex items-center gap-1 mt-1 truncate"
                    >
                      <ExternalLink size={10} /> {s.url}
                    </a>
                  )}

                  {/* Excerpt */}
                  <div className="mt-3">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">Content Excerpt:</p>
                    <p className="text-xs text-gray-700 bg-cream-50 p-2.5 rounded-sm border border-gray-100 leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap">
                      {s.content || s.description || 'No extracted content.'}
                    </p>
                  </div>

                  {/* Key Takeaways */}
                  {s.keyTakeaways && s.keyTakeaways.length > 0 && (
                    <div className="mt-2.5">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">Takeaways:</p>
                      <ul className="list-disc list-inside text-xs text-gray-700 space-y-0.5">
                        {s.keyTakeaways.map((t, idx) => (
                          <li key={idx} className="truncate">{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                  <span>Confidence: <strong className="text-charcoal-900 font-medium capitalize">{s.confidence || 'unverified'}</strong></span>
                </div>
              </div>
            ))}
          </div>

          {/* ── Comparison Synthesis Matrix ── */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-4 shadow-2xs">
            <h3 className="text-sm font-bold text-charcoal-900">Comparative Findings & Synthesis</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-900 mb-1">
                  Similarities & Converging Evidence
                </label>
                <textarea
                  value={comparisonNotes.similarities}
                  onChange={(e) => setComparisonNotes({ ...comparisonNotes, similarities: e.target.value })}
                  placeholder="Where do these sources agree? What findings are replicated?"
                  className="textarea-field text-xs"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-900 mb-1">
                  Differences & Divergent Perspectives
                </label>
                <textarea
                  value={comparisonNotes.differences}
                  onChange={(e) => setComparisonNotes({ ...comparisonNotes, differences: e.target.value })}
                  placeholder="Where do these sources diverge in methodology, conclusion, or scope?"
                  className="textarea-field text-xs"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-900 mb-1">
                  Conflicting Claims or Discrepancies
                </label>
                <textarea
                  value={comparisonNotes.conflicts}
                  onChange={(e) => setComparisonNotes({ ...comparisonNotes, conflicts: e.target.value })}
                  placeholder="Do these sources contradict each other on pricing, dates, or estimates?"
                  className="textarea-field text-xs"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-900 mb-1">
                  Missing Information & Open Inquiries
                </label>
                <textarea
                  value={comparisonNotes.missingInfo}
                  onChange={(e) => setComparisonNotes({ ...comparisonNotes, missingInfo: e.target.value })}
                  placeholder="What questions remain unanswered by both sources?"
                  className="textarea-field text-xs"
                  rows={3}
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-gray-400 italic">
                Preserve your comparison by saving it as a Note, Gap, or Flashcard.
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCreateGap}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                  title="Turn comparison conflicts into a Research Gap"
                >
                  <AlertCircle size={12} /> Convert to Gap
                </button>
                <button
                  onClick={handleCreateFlashcard}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                  title="Generate comparative study flashcard"
                >
                  <Zap size={12} /> Make Flashcard
                </button>
                <button
                  onClick={handleSaveToNotes}
                  className="btn-primary text-xs flex items-center gap-1.5"
                >
                  <Save size={12} /> Save as Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
