// src/pages/research/ProjectAskResearch.jsx
// Project-specific research assistant scoped strictly to the current project's assets
import { useState, useRef, useEffect } from 'react';
import {
  Send, Brain, Trash2, AlertCircle, FileText, Link as LinkIcon,
  HelpCircle, Sparkles, ExternalLink, ShieldCheck, CheckCircle2, RotateCcw
} from 'lucide-react';
import { computeSimilarity, truncate } from '../../utils/helpers';

function generateProjectGroundedAnswer(question, project, sources, notes, gaps) {
  const q = question.toLowerCase();

  // Aggregate project text units with metadata
  const textUnits = [
    ...sources.map((s) => ({
      id: s.id,
      title: s.title,
      type: 'Source',
      category: s.category || 'Source',
      url: s.url,
      text: [s.title, s.content, s.description, s.personalAnnotations, (s.keyTakeaways || []).join(' ')].filter(Boolean).join(' '),
    })),
    ...notes.map((n) => ({
      id: n.id,
      title: n.title,
      type: 'Note',
      category: n.format || 'Note',
      url: null,
      text: [n.title, n.content].filter(Boolean).join(' '),
    })),
    ...gaps.map((g) => ({
      id: g.id,
      title: g.question,
      type: 'Research Gap',
      category: g.status,
      url: null,
      text: [g.question, g.description, g.notes, g.answer].filter(Boolean).join(' '),
    })),
  ];

  // Specific query handlers
  if (q.includes('summary') || q.includes('overview') || q.includes('summarize')) {
    const summaryLines = [
      `### Project Research Synthesis for "${project.title}"\n`,
      `Your research project currently aggregates **${sources.length} sources**, **${notes.length} notes**, and **${gaps.length} research gaps**.\n`,
    ];

    if (sources.length > 0) {
      summaryLines.push(`**Key Collected Evidence:**\n`);
      sources.slice(0, 3).forEach((s) => {
        summaryLines.push(`• **${s.title}** (${s.category}): ${truncate(s.description || s.content, 140)}`);
      });
    }

    if (notes.length > 0) {
      summaryLines.push(`\n**Synthesized Notes & Hypotheses:**\n`);
      notes.slice(0, 2).forEach((n) => {
        summaryLines.push(`• **${n.title}**: ${truncate(n.content.replace(/##|\*|-/g, ''), 140)}`);
      });
    }

    return {
      text: summaryLines.join('\n'),
      sourceRefs: sources.slice(0, 3).map((s) => ({ id: s.id, title: s.title, type: 'source' })),
    };
  }

  if (q.includes('finding') || q.includes('key finding') || q.includes('insight')) {
    const findingsSources = sources.filter((s) => (s.keyTakeaways && s.keyTakeaways.length > 0) || s.content);
    if (findingsSources.length === 0) {
      return {
        text: `No key takeaways explicitly documented yet in "${project.title}". Add annotations or notes to build findings.`,
        sourceRefs: [],
      };
    }

    const lines = [`### Key Findings Documented in "${project.title}":\n`];
    findingsSources.slice(0, 4).forEach((s) => {
      lines.push(`• **From ${s.title}** (${s.confidence || 'unverified'}):`);
      if (s.keyTakeaways && s.keyTakeaways.length > 0) {
        s.keyTakeaways.forEach((t) => lines.push(`  - ${t}`));
      } else {
        lines.push(`  - ${truncate(s.content, 120)}`);
      }
    });

    return {
      text: lines.join('\n'),
      sourceRefs: findingsSources.slice(0, 3).map((s) => ({ id: s.id, title: s.title, type: 'source' })),
    };
  }

  if (q.includes('competitor') || q.includes('compare')) {
    const competitorSources = sources.filter((s) => s.category === 'Competitor Research' || s.title.toLowerCase().includes('competitor'));
    const competitorNotes = notes.filter((n) => n.title.toLowerCase().includes('competitor') || n.title.toLowerCase().includes('matrix'));

    if (competitorSources.length === 0 && competitorNotes.length === 0) {
      return {
        text: `There are currently no competitor research sources tagged in "${project.title}". You can add competitor links or notes under the "Sources" tab.`,
        sourceRefs: [],
      };
    }

    const lines = [`### Competitor Analysis from Project Data:\n`];
    [...competitorSources, ...competitorNotes].forEach((item) => {
      lines.push(`• **${item.title}**: ${truncate(item.content || item.description, 160)}`);
    });

    return {
      text: lines.join('\n'),
      sourceRefs: competitorSources.map((s) => ({ id: s.id, title: s.title, type: 'source' })),
    };
  }

  if (q.includes('missing') || q.includes('gap') || q.includes('unanswered') || q.includes('what should i research')) {
    const openGaps = gaps.filter((g) => g.status === 'open' || g.status === 'investigating');
    if (openGaps.length === 0) {
      return {
        text: `All tracked research gaps in "${project.title}" are marked as resolved! To explore new frontiers, consider researching regulatory hurdles, long-term retention, or distribution channels.`,
        sourceRefs: [],
      };
    }

    const lines = [`### Open Questions & Missing Evidence in "${project.title}":\n`];
    openGaps.forEach((g, i) => {
      lines.push(`${i + 1}. **[${g.priority?.toUpperCase() || 'MEDIUM'}]** ${g.question}`);
      if (g.notes) lines.push(`   *Context: ${g.notes}*`);
    });

    return {
      text: lines.join('\n'),
      sourceRefs: [],
    };
  }

  // General similarity scoring across project units
  const scored = textUnits
    .map((item) => ({ ...item, score: computeSimilarity(q, item.text) }))
    .filter((x) => x.score > 0.04)
    .sort((a, b) => b.score - a.score);

  const topItems = scored.slice(0, 3);

  if (topItems.length === 0) {
    return {
      text: `I searched across the ${sources.length} sources and ${notes.length} notes in **"${project.title}"**, but did not find sufficient evidence matching "${question}".\n\n*To ensure rigor, I do not hallucinate external claims. Please add a source or note on this topic to your project.*`,
      sourceRefs: [],
    };
  }

  const matches = topItems.map((item) => `• **${item.title}** (${item.type}): ${truncate(item.text, 140)}`).join('\n\n');

  return {
    text: `Grounded matches from **"${project.title}"**:\n\n${matches}`,
    sourceRefs: topItems.map((item) => ({ id: item.id, title: item.title, type: item.type })),
  };
}

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';

  const renderText = (text) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('### ')) {
        return <h4 key={i} className="text-sm font-bold text-charcoal-900 mt-2 mb-1 first:mt-0">{line.slice(4)}</h4>;
      }
      if (line.startsWith('• ') || line.startsWith('- ')) {
        return (
          <div key={i} className="flex gap-2 my-0.5 ml-1">
            <span className="text-charcoal-900 font-bold shrink-0">·</span>
            <span className="text-xs text-gray-700 leading-relaxed">{line.slice(2)}</span>
          </div>
        );
      }
      if (/^\d+\.\s/.test(line)) {
        return <p key={i} className="text-xs text-gray-800 my-1 font-medium">{line}</p>;
      }
      if (line.trim() === '') return <div key={i} className="h-1.5" />;

      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="text-xs text-gray-700 leading-relaxed">
          {parts.map((p, j) =>
            p.startsWith('**') && p.endsWith('**') ? (
              <strong key={j} className="font-semibold text-charcoal-900">{p.slice(2, -2)}</strong>
            ) : (
              p
            )
          )}
        </p>
      );
    });
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="w-7 h-7 bg-charcoal-900 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
          <Brain size={13} className="text-white" />
        </div>
      )}
      <div className={`max-w-lg ${isUser ? 'max-w-sm' : ''}`}>
        <div
          className={`px-4 py-3 rounded-sm text-xs leading-relaxed ${
            isUser ? 'bg-charcoal-900 text-white ml-auto' : 'bg-white border border-gray-200 text-gray-800 shadow-2xs'
          }`}
        >
          {renderText(msg.text)}
        </div>

        {/* Grounded Source Citations */}
        {msg.sourceRefs && msg.sourceRefs.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider ml-1">
              Grounded in Project Sources:
            </p>
            <div className="flex gap-1 flex-wrap">
              {msg.sourceRefs.map((ref, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 px-2 py-0.5 bg-cream-100 border border-gray-200 rounded-sm text-[10px] text-gray-700 font-medium"
                >
                  <FileText size={10} className="text-charcoal-900" />
                  <span className="truncate max-w-[180px]">{ref.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {msg.isFallback && (
          <p className="text-[10px] text-amber-800 mt-1 ml-1 flex items-center gap-1">
            <AlertCircle size={10} /> Grounded strictly in project content (no external API key required)
          </p>
        )}
      </div>
    </div>
  );
}

export default function ProjectAskResearch({
  project,
  sources,
  notes,
  gaps = [],
  messages,
  onAddMessage,
  onClearConversation,
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (questionText = input) => {
    const q = (questionText || '').trim();
    if (!q || loading) return;

    onAddMessage({ role: 'user', text: q });
    setInput('');
    setLoading(true);

    await new Promise((r) => setTimeout(r, 600));

    const { text, sourceRefs } = generateProjectGroundedAnswer(q, project, sources, notes, gaps);
    onAddMessage({
      role: 'ai',
      text,
      sourceRefs,
      isFallback: true,
    });
    setLoading(false);
  };

  const PROMPT_CHIPS = [
    'Summarize my research so far',
    'What are the main findings?',
    'Compare my competitors',
    'What information is missing?',
    'What should I research next?',
    'Identify conflicting claims',
  ];

  return (
    <div className="flex flex-col h-[560px] bg-white border border-gray-200 rounded-sm overflow-hidden shadow-2xs">
      {/* ── Chat Header ── */}
      <div className="px-5 py-3 border-b border-gray-200 bg-cream-50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <div>
            <h3 className="text-xs font-bold text-charcoal-900">
              Ask Research — Scoped to: <span className="font-semibold underline">{project.title}</span>
            </h3>
            <p className="text-[10px] text-gray-500">
              Ground truth responses restricted solely to this project's sources ({sources.length}) and notes ({notes.length})
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={onClearConversation}
            className="text-xs text-gray-400 hover:text-red-600 transition-colors flex items-center gap-1 font-medium"
          >
            <Trash2 size={12} /> Clear Chat
          </button>
        )}
      </div>

      {/* ── Messages Stream ── */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12 text-gray-400 space-y-3">
            <Brain size={36} className="mx-auto text-gray-300" />
            <div>
              <p className="text-sm font-semibold text-charcoal-900">Ask anything about "{project.title}"</p>
              <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto leading-relaxed">
                Unlike the global AI Brain which searches your entire ARENA+ library, Ask Research answers exclusively using evidence collected inside this project.
              </p>
            </div>

            {/* Prompt Chips */}
            <div className="flex gap-2 flex-wrap justify-center pt-2 max-w-lg mx-auto">
              {PROMPT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSend(chip)}
                  className="text-xs px-2.5 py-1 bg-cream-100 hover:bg-cream-200 border border-gray-200 rounded-full text-charcoal-900 transition-colors font-medium"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={i} msg={msg} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 bg-charcoal-900 rounded-full flex items-center justify-center shrink-0">
              <Brain size={13} className="text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-sm px-4 py-3 shadow-2xs">
              <div className="flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* ── Input Bar ── */}
      <div className="p-4 border-t border-gray-200 bg-white space-y-2">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Ask a question grounded in ${project.title}...`}
            className="input-field text-xs flex-1"
            disabled={loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="btn-primary text-xs flex items-center gap-1.5 px-4 disabled:opacity-50"
          >
            <Send size={13} /> Ask
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center">
          Grounding check: Responses synthesize only uploaded/annotated source data. External unverified claims are omitted.
        </p>
      </div>
    </div>
  );
}
