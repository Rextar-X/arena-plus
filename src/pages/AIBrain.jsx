// src/pages/AIBrain.jsx
import { useState, useRef, useEffect } from 'react';
import {
  Brain, Send, Sparkles, Layers, ChevronDown, FileText, Link as LinkIcon, Image,
  Lightbulb, AlertCircle, Map, Search, Clock, GitBranch, Calendar
} from 'lucide-react';
import { computeSimilarity, getBlockText, truncate, formatRelativeTime } from '../utils/helpers';
import useStore from '../store/useStore';

// ── Keyword fallback AI ──────────────────────────────────────────────────
const STOPWORDS = new Set(['the','a','an','and','or','but','in','on','at','to','for','of','with','is','was','are','were','this','that','it','its','from','by','be','as','have','has','been','not','will','can','they','which','who','what','there','their','about','into','through','more','so','if','do','did','than','then','just','also','some','most','other','these','those','such','very','only','how','when','where','why']);

function extractTopWords(blocks, n = 8) {
  const freq = {};
  blocks.forEach((b) => {
    getBlockText(b).toLowerCase().split(/\W+/).forEach((w) => {
      if (w.length > 4 && !STOPWORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
    });
  });
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, n).map(([w]) => w);
}

function generateLocalSummary(channel, blocks) {
  if (blocks.length === 0) {
    return `The channel "${channel.title}" currently has no blocks. Add some content to generate a summary.`;
  }
  const textBlocks = blocks.filter((b) => b.type === 'text');
  const linkBlocks = blocks.filter((b) => b.type === 'link');
  const imageBlocks = blocks.filter((b) => b.type === 'image');
  const topWords = extractTopWords(blocks);

  const parts = [
    `**${channel.title}** contains ${blocks.length} block${blocks.length !== 1 ? 's' : ''}: ${textBlocks.length} text note${textBlocks.length !== 1 ? 's' : ''}, ${linkBlocks.length} link${linkBlocks.length !== 1 ? 's' : ''}, and ${imageBlocks.length} image${imageBlocks.length !== 1 ? 's' : ''}.`,
  ];
  if (topWords.length > 0) parts.push(`**Key themes detected:** ${topWords.join(', ')}.`);
  if (textBlocks.length > 0) {
    const sample = textBlocks[0];
    parts.push(`A key text block is titled "${sample.title || 'Untitled'}" which begins: "${truncate(sample.content, 120)}"`);
  }
  if (linkBlocks.length > 0) {
    parts.push(`Notable links include: ${linkBlocks.slice(0, 3).map((b) => `"${b.title || b.url}"`).join(', ')}.`);
  }
  return parts.join('\n\n');
}

function generateLocalAnswer(question, channel, blocks, allBlocks, allChannels) {
  const q = question.toLowerCase();
  const textBlocks = blocks.filter((b) => b.type === 'text');
  const linkBlocks = blocks.filter((b) => b.type === 'link');

  // Cross-channel flag
  const isAllChannels = channel === null;
  const targetBlocks = isAllChannels ? allBlocks : blocks;
  const targetChannel = isAllChannels ? { title: 'all your channels' } : channel;

  const scored = targetBlocks
    .map((b) => ({ block: b, score: computeSimilarity(q, getBlockText(b)) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const relevant = scored.slice(0, 4).map((x) => x.block);

  if (q.includes('summary') || q.includes('about') || q.includes('main idea') || q.includes('overview')) {
    if (isAllChannels) {
      const topWords = extractTopWords(allBlocks);
      return {
        text: `Across all ${allChannels.length} channels, you have ${allBlocks.length} blocks.\n\n**Top themes across all knowledge:** ${topWords.join(', ')}.`,
        sources: relevant,
      };
    }
    return { text: generateLocalSummary(targetChannel, targetBlocks), sources: relevant };
  }

  if (q.includes('link') || q.includes('url') || q.includes('website') || q.includes('resource')) {
    const links = isAllChannels ? allBlocks.filter((b) => b.type === 'link') : linkBlocks;
    if (links.length === 0) return { text: 'There are no link blocks yet.', sources: [] };
    return {
      text: `You have ${links.length} link block${links.length !== 1 ? 's' : ''}:\n\n${links.slice(0, 5).map((b) => `• **${b.title || 'Link'}** — ${b.url}\n  ${b.description || ''}`).join('\n\n')}`,
      sources: links.slice(0, 5),
    };
  }

  if (q.includes('note') || q.includes('text') || q.includes('wrote') || q.includes('writing')) {
    const texts = isAllChannels ? allBlocks.filter((b) => b.type === 'text') : textBlocks;
    if (texts.length === 0) return { text: 'There are no text notes yet.', sources: [] };
    return {
      text: `You have ${texts.length} text block${texts.length !== 1 ? 's' : ''}:\n\n${texts.slice(0, 4).map((b) => `• **${b.title || 'Note'}**: ${truncate(b.content, 100)}`).join('\n\n')}`,
      sources: texts.slice(0, 4),
    };
  }

  if (relevant.length > 0) {
    return {
      text: `Based on keyword matching in ${targetChannel.title}, here are the most relevant blocks:\n\n${relevant.map((b) => `• **${b.title || b.type + ' block'}**: ${truncate(getBlockText(b), 120)}`).join('\n\n')}`,
      sources: relevant,
    };
  }

  return {
    text: `I couldn't find relevant blocks for your question. Try asking about specific topics, links, or notes.`,
    sources: [],
  };
}

function findSmartConnections(targetBlock, allBlocks, currentChannelId) {
  return allBlocks
    .filter((b) => b.channelId !== currentChannelId && b.id !== targetBlock.id)
    .map((b) => ({
      block: b,
      score: computeSimilarity(getBlockText(targetBlock), getBlockText(b)),
    }))
    .filter((x) => x.score > 0.05)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}

function computeIdeaDiscoveries(allBlocks, allChannels) {
  const discoveries = [];
  for (let i = 0; i < allBlocks.length; i++) {
    for (let j = i + 1; j < allBlocks.length; j++) {
      const a = allBlocks[i];
      const b = allBlocks[j];
      if (a.channelId === b.channelId) continue;
      const score = computeSimilarity(getBlockText(a), getBlockText(b));
      if (score > 0.12) {
        discoveries.push({ blockA: a, blockB: b, score });
      }
    }
  }
  return discoveries.sort((a, b) => b.score - a.score).slice(0, 8);
}

// ── Message rendering ───────────────────────────────────────────────────
function MessageBubble({ msg, channels }) {
  const isUser = msg.role === 'user';
  const getChannelTitle = (channelId) => channels.find((c) => c.id === channelId)?.title || '';

  const renderText = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) =>
      part.startsWith('**') && part.endsWith('**')
        ? <strong key={i}>{part.slice(2, -2)}</strong>
        : part
    );
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="w-7 h-7 bg-charcoal-900 rounded-full flex items-center justify-center shrink-0 mt-0.5">
          <Brain size={13} className="text-white" />
        </div>
      )}
      <div className={`max-w-lg ${isUser ? 'max-w-sm' : ''}`}>
        <div className={`px-4 py-3 rounded-sm text-sm leading-relaxed ${
          isUser
            ? 'bg-charcoal-900 text-white ml-auto'
            : 'bg-white border border-gray-200 text-gray-700'
        }`}>
          {msg.text.split('\n\n').map((para, i) => (
            <p key={i} className={i > 0 ? 'mt-2' : ''}>{renderText(para)}</p>
          ))}
        </div>
        {msg.sources && msg.sources.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-400 ml-1">Source blocks:</p>
            {msg.sources.map((blk) => (
              <div key={blk.id} className="flex items-center gap-2 px-3 py-1.5 bg-cream-100 border border-gray-200 rounded-sm">
                {blk.type === 'text' && <FileText size={11} className="text-blue-500 shrink-0" />}
                {blk.type === 'link' && <LinkIcon size={11} className="text-purple-500 shrink-0" />}
                {blk.type === 'image' && <Image size={11} className="text-green-500 shrink-0" />}
                <span className="text-xs text-gray-600 truncate">{blk.title || blk.url || 'Block'}</span>
                <span className="text-xs text-gray-400 ml-auto shrink-0">{getChannelTitle(blk.channelId)}</span>
              </div>
            ))}
          </div>
        )}
        {msg.isFallback && (
          <p className="text-xs text-amber-600 mt-1 ml-1 flex items-center gap-1">
            <AlertCircle size={10} /> Keyword-based response (no AI API configured)
          </p>
        )}
      </div>
    </div>
  );
}

// ── Knowledge Map (SVG) ─────────────────────────────────────────────────
function KnowledgeMap({ channels, blocks, onNavigate }) {
  if (channels.length === 0) {
    return (
      <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm">
        <Map size={28} className="mx-auto text-gray-300 mb-2" />
        <p className="text-sm text-gray-400">Create some channels to see the knowledge map.</p>
      </div>
    );
  }

  const W = 600, H = 380, CX = W / 2, CY = H / 2;
  const radius = Math.min(CX, CY) - 70;

  // Position channels in a circle
  const positions = channels.map((ch, i) => {
    const angle = (2 * Math.PI * i) / channels.length - Math.PI / 2;
    return {
      ch,
      x: CX + radius * Math.cos(angle),
      y: CY + radius * Math.sin(angle),
    };
  });

  // Compute similarity between channel pairs
  const edges = [];
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const blocksA = blocks.filter((b) => b.channelId === positions[i].ch.id);
      const blocksB = blocks.filter((b) => b.channelId === positions[j].ch.id);
      if (blocksA.length === 0 || blocksB.length === 0) continue;
      const textA = blocksA.map(getBlockText).join(' ');
      const textB = blocksB.map(getBlockText).join(' ');
      const score = computeSimilarity(textA, textB);
      if (score > 0.05) {
        edges.push({ i, j, score });
      }
    }
  }

  return (
    <div>
      <p className="text-xs text-gray-500 mb-4">
        Channels connected by shared topics. Line thickness = similarity strength. Click a node to open the channel.
      </p>
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 380 }}>
          {/* Edges */}
          {edges.map(({ i, j, score }, k) => (
            <line
              key={k}
              x1={positions[i].x} y1={positions[i].y}
              x2={positions[j].x} y2={positions[j].y}
              stroke="#d1d5db"
              strokeWidth={Math.max(1, score * 8)}
              strokeOpacity={0.6}
            />
          ))}
          {/* Nodes */}
          {positions.map(({ ch, x, y }) => (
            <g key={ch.id} onClick={() => onNavigate('channel', ch.id)} style={{ cursor: 'pointer' }}>
              <circle
                cx={x} cy={y} r={28}
                fill={ch.color || '#faf8f3'}
                stroke="#9ca3af"
                strokeWidth={1.5}
              />
              <circle cx={x} cy={y} r={28} fill="transparent" className="hover:fill-cream-200" />
              <text
                x={x} y={y + 4}
                textAnchor="middle"
                fontSize={8.5}
                fill="#1a1a1a"
                fontFamily="Inter, sans-serif"
                fontWeight="500"
              >
                {ch.title.length > 12 ? ch.title.slice(0, 12) + '…' : ch.title}
              </text>
              <text
                x={x} y={y + 46}
                textAnchor="middle"
                fontSize={8}
                fill="#9ca3af"
                fontFamily="Inter, sans-serif"
              >
                {blocks.filter((b) => b.channelId === ch.id).length} blocks
              </text>
            </g>
          ))}
        </svg>
      </div>
      {edges.length === 0 && (
        <p className="text-xs text-gray-400 mt-3 text-center">
          No strong connections detected yet — add more content to your channels.
        </p>
      )}
    </div>
  );
}

// ── Idea Discovery ──────────────────────────────────────────────────────
function IdeaDiscovery({ blocks, channels }) {
  const [discoveries, setDiscoveries] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleDiscover = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setDiscoveries(computeIdeaDiscoveries(blocks, channels));
    setLoading(false);
  };

  const getChannelTitle = (channelId) => channels.find((c) => c.id === channelId)?.title || 'Unknown';

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Find unexpected connections between ideas stored in different channels, powered by keyword similarity.
      </p>
      {!discoveries ? (
        <button onClick={handleDiscover} disabled={loading} className="btn-secondary flex items-center gap-1.5">
          <Lightbulb size={14} />
          {loading ? 'Analyzing…' : 'Discover Connections'}
        </button>
      ) : (
        <div>
          {discoveries.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-gray-200 rounded-sm">
              <p className="text-sm text-gray-400">No surprising connections found yet. Add more blocks across channels.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {discoveries.map(({ blockA, blockB, score }, i) => (
                <div key={i} className="border border-gray-200 rounded-sm p-4 bg-white">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-cream-50 rounded-sm p-3">
                      <p className="text-xs text-gray-400 mb-1">{getChannelTitle(blockA.channelId)}</p>
                      <p className="text-sm font-medium text-charcoal-900">{blockA.title || 'Block'}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{truncate(getBlockText(blockA), 80)}</p>
                    </div>
                    <div className="bg-cream-50 rounded-sm p-3">
                      <p className="text-xs text-gray-400 mb-1">{getChannelTitle(blockB.channelId)}</p>
                      <p className="text-sm font-medium text-charcoal-900">{blockB.title || 'Block'}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{truncate(getBlockText(blockB), 80)}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      {Math.round(score * 100)}% keyword overlap
                    </span>
                    <span className="text-xs text-amber-600 flex items-center gap-1">
                      <AlertCircle size={10} /> Based on keyword similarity
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => setDiscoveries(null)} className="btn-ghost text-xs mt-3 border border-gray-200">
            Reset
          </button>
        </div>
      )}
    </div>
  );
}

// ── Knowledge Gaps ──────────────────────────────────────────────────────
function KnowledgeGaps({ blocks, channels }) {
  const [gaps, setGaps] = useState([]);
  const [newGap, setNewGap] = useState('');
  const [priority, setPriority] = useState('medium');

  const addGap = () => {
    if (!newGap.trim()) return;
    setGaps((g) => [...g, { id: Date.now(), question: newGap.trim(), priority, createdAt: new Date().toISOString() }]);
    setNewGap('');
  };

  const removeGap = (id) => setGaps((g) => g.filter((x) => x.id !== id));

  const PRIORITY_COLORS = {
    high: 'bg-red-50 text-red-700 border-red-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    low: 'bg-green-50 text-green-700 border-green-200',
  };

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Track questions your current research doesn't yet answer. Add them here to guide future learning.
      </p>

      {/* Add gap */}
      <div className="flex gap-2 mb-5">
        <input
          value={newGap}
          onChange={(e) => setNewGap(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addGap()}
          placeholder="What question does your knowledge not answer?"
          className="input-field flex-1"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="border border-gray-200 rounded-sm text-sm px-2 bg-white"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button onClick={addGap} className="btn-primary shrink-0">Add</button>
      </div>

      {gaps.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-gray-200 rounded-sm">
          <Search size={24} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm text-gray-400">No knowledge gaps tracked yet.</p>
          <p className="text-xs text-gray-400 mt-1">Add questions above to track what you still need to learn.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {gaps.sort((a, b) => {
            const p = { high: 0, medium: 1, low: 2 };
            return p[a.priority] - p[b.priority];
          }).map((gap) => (
            <div key={gap.id} className="flex items-start gap-3 border border-gray-200 rounded-sm p-3 bg-white">
              <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 mt-0.5 ${PRIORITY_COLORS[gap.priority]}`}>
                {gap.priority}
              </span>
              <p className="flex-1 text-sm text-charcoal-900">{gap.question}</p>
              <button onClick={() => removeGap(gap.id)} className="text-gray-300 hover:text-red-400 transition-colors shrink-0">
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Weekly Review ───────────────────────────────────────────────────────
function WeeklyReview({ blocks, channels }) {
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentBlocks = blocks.filter((b) => new Date(b.createdAt).getTime() > sevenDaysAgo);
  const recentChannels = channels.filter((c) => new Date(c.createdAt).getTime() > sevenDaysAgo);

  const getChannelTitle = (channelId) => channels.find((c) => c.id === channelId)?.title || 'Unknown';

  const byType = (type) => recentBlocks.filter((b) => b.type === type);

  return (
    <div>
      <p className="text-sm text-gray-500 mb-5">Your knowledge activity in the last 7 days.</p>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'New blocks', value: recentBlocks.length, color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { label: 'Text notes', value: byType('text').length, color: 'bg-green-50 border-green-200 text-green-700' },
          { label: 'Links saved', value: byType('link').length, color: 'bg-purple-50 border-purple-200 text-purple-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`border rounded-sm p-3 text-center ${color}`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* New channels */}
      {recentChannels.length > 0 && (
        <div className="mb-5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">New channels created</h3>
          <div className="space-y-1">
            {recentChannels.map((ch) => (
              <div key={ch.id} className="flex items-center gap-2 text-sm text-charcoal-900">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ch.color || '#d1d5db' }} />
                {ch.title}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent blocks list */}
      {recentBlocks.length > 0 ? (
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Blocks added this week</h3>
          <div className="space-y-1 border border-gray-200 rounded-sm overflow-hidden">
            {recentBlocks.slice(0, 10).map((blk) => (
              <div key={blk.id} className="flex items-center gap-3 px-3 py-2 border-b border-gray-100 last:border-0 bg-white">
                {blk.type === 'text' && <FileText size={11} className="text-blue-500 shrink-0" />}
                {blk.type === 'link' && <LinkIcon size={11} className="text-purple-500 shrink-0" />}
                {blk.type === 'image' && <Image size={11} className="text-green-500 shrink-0" />}
                <span className="flex-1 text-sm text-charcoal-900 truncate">{blk.title || blk.url || 'Untitled'}</span>
                <span className="text-xs text-gray-400 shrink-0">{getChannelTitle(blk.channelId)}</span>
                <span className="text-xs text-gray-400 shrink-0">{formatRelativeTime(blk.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 border border-dashed border-gray-200 rounded-sm">
          <Clock size={24} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm text-gray-400">No new blocks added this week.</p>
        </div>
      )}
    </div>
  );
}

// ── Timeline ────────────────────────────────────────────────────────────
function Timeline({ blocks, channels }) {
  const [days, setDays] = useState(30);
  const since = Date.now() - days * 86400000;
  const filtered = [...blocks]
    .filter((b) => new Date(b.createdAt).getTime() > since)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const getChannelTitle = (channelId) => channels.find((c) => c.id === channelId)?.title || 'Unknown';
  const getChannelColor = (channelId) => channels.find((c) => c.id === channelId)?.color || '#d1d5db';

  // Group by date
  const grouped = {};
  filtered.forEach((blk) => {
    const date = new Date(blk.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(blk);
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">Chronological view of your knowledge activity.</p>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="border border-gray-200 rounded-sm text-sm px-2 py-1 bg-white"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-10 border border-dashed border-gray-200 rounded-sm">
          <Calendar size={24} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm text-gray-400">No blocks in the last {days} days.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([date, dayBlocks]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-charcoal-900 shrink-0" />
                <p className="text-xs font-semibold text-gray-500">{date}</p>
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-400">{dayBlocks.length} block{dayBlocks.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="ml-3.5 pl-4 border-l border-gray-200 space-y-1.5">
                {dayBlocks.map((blk) => (
                  <div key={blk.id} className="flex items-center gap-2 text-sm">
                    {blk.type === 'text' && <FileText size={11} className="text-blue-500 shrink-0" />}
                    {blk.type === 'link' && <LinkIcon size={11} className="text-purple-500 shrink-0" />}
                    {blk.type === 'image' && <Image size={11} className="text-green-500 shrink-0" />}
                    <span className="text-charcoal-900 truncate flex-1">{blk.title || blk.url || 'Untitled'}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full border shrink-0"
                      style={{ backgroundColor: getChannelColor(blk.channelId) + '40', borderColor: getChannelColor(blk.channelId) }}
                    >
                      {getChannelTitle(blk.channelId)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────
const TABS = [
  { id: 'chat', label: 'Ask Knowledge', icon: Sparkles },
  { id: 'connections', label: 'Smart Connections', icon: Lightbulb },
  { id: 'map', label: 'Knowledge Map', icon: Map },
  { id: 'discovery', label: 'Idea Discovery', icon: GitBranch },
  { id: 'gaps', label: 'Knowledge Gaps', icon: Search },
  { id: 'review', label: 'Weekly Review', icon: Clock },
  { id: 'timeline', label: 'Timeline', icon: Calendar },
];

export default function AIBrain({ channels, blocks }) {
  const [selectedChannelId, setSelectedChannelId] = useState('all');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [tab, setTab] = useState('chat');
  const [connectionsTarget, setConnectionsTarget] = useState(null);
  const chatEndRef = useRef();
  const onNavigate = useStore((s) => s.trackView); // just to reference store

  const selectedChannel = selectedChannelId === 'all' ? null : channels.find((c) => c.id === selectedChannelId);
  const channelBlocks = selectedChannelId === 'all' ? blocks : blocks.filter((b) => b.channelId === selectedChannelId);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', text: input.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const { text, sources } = generateLocalAnswer(input, selectedChannel, channelBlocks, blocks, channels);
    setMessages((m) => [...m, { role: 'ai', text, sources, isFallback: true }]);
    setLoading(false);
  };

  const handleSummarize = async () => {
    if (summaryLoading) return;
    setSummaryLoading(true);
    setMessages([]);
    await new Promise((r) => setTimeout(r, 800));
    const target = selectedChannel || { title: 'All Channels' };
    const summary = generateLocalSummary(target, channelBlocks);
    setMessages([{ role: 'ai', text: `## Channel Summary\n\n${summary}`, sources: channelBlocks.slice(0, 3), isFallback: true }]);
    setSummaryLoading(false);
  };

  const exampleQuestions = [
    'What are the main ideas here?',
    'Summarize the key insights.',
    'What links are saved?',
    'What notes have I written?',
  ];

  const connectionsBlocks = channelBlocks.slice(0, 8);

  return (
    <div className="max-w-5xl mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex items-start gap-3 mb-5">
        <div className="w-9 h-9 bg-[#a3e635] rounded-sm flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(163,230,53,0.35)]">
          <Brain size={18} className="text-[#08090a]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#a3e635] tracking-tight">AI Brain</h1>
          <p className="text-sm text-gray-400">Understand, summarize, and explore your saved knowledge</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-amber-950/40 border border-amber-500/30 rounded-sm text-xs text-amber-400">
          <AlertCircle size={12} />
          Using keyword analysis (no AI API configured)
        </div>
      </div>

      {/* Tabs - scrollable on mobile */}
      <div className="flex border-b border-[#1c2028] mb-5 gap-0 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 pb-3 px-3 text-xs whitespace-nowrap border-b-2 transition-colors ${
              tab === id
                ? 'border-[#a3e635] text-[#a3e635] font-bold'
                : 'border-transparent text-gray-400 hover:text-[#a3e635]'
            }`}
          >
            <Icon size={12} /> {label}
          </button>
        ))}
      </div>

      {/* Ask Knowledge tab */}
      {tab === 'chat' && (
        <div className="flex flex-col h-[520px]">
          {/* Channel selector */}
          <div className="mb-4 flex items-center gap-3">
            <div className="relative inline-block">
              <select
                value={selectedChannelId}
                onChange={(e) => { setSelectedChannelId(e.target.value); setMessages([]); }}
                className="appearance-none pl-3 pr-8 py-2 text-sm border border-[#222732] rounded-sm bg-[#0e1014] text-[#f3f4f6] focus:outline-none focus:border-[#a3e635] cursor-pointer min-w-48"
              >
                <option value="all">All Channels ({blocks.length} blocks)</option>
                {channels.map((ch) => (
                  <option key={ch.id} value={ch.id}>{ch.title} ({blocks.filter((b) => b.channelId === ch.id).length})</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            <div className="flex gap-2 flex-wrap">
              <button
                onClick={handleSummarize}
                disabled={summaryLoading || channelBlocks.length === 0}
                className="btn-secondary flex items-center gap-1.5 text-xs"
              >
                <Sparkles size={13} />
                {summaryLoading ? 'Summarizing…' : 'Summarize'}
              </button>
              {exampleQuestions.map((q) => (
                <button key={q} onClick={() => setInput(q)} className="btn-ghost text-xs border border-[#1c2028] bg-[#0e1014] text-gray-300 hover:text-[#a3e635] hidden sm:block">
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
            {messages.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <Brain size={36} className="mx-auto mb-3 text-gray-200" />
                <p className="text-sm">Ask anything about your saved content</p>
                <p className="text-xs mt-1">Try: "What are the main ideas?" or "What links are saved?"</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} channels={channels} />
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 bg-charcoal-900 rounded-full flex items-center justify-center shrink-0">
                  <Brain size={13} className="text-white" />
                </div>
                <div className="bg-white border border-gray-200 rounded-sm px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 border-t border-gray-200 pt-4">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder={selectedChannel ? `Ask about "${selectedChannel.title}"…` : 'Ask anything about all your channels…'}
              className="input-field flex-1"
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="btn-primary flex items-center gap-1.5 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={14} /> Ask
            </button>
          </div>
        </div>
      )}

      {/* Smart Connections tab */}
      {tab === 'connections' && (
        <div>
          {/* Channel selector for connections */}
          <div className="mb-4 flex items-center gap-3">
            <div className="relative inline-block">
              <select
                value={selectedChannelId === 'all' ? (channels[0]?.id || '') : selectedChannelId}
                onChange={(e) => setSelectedChannelId(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-200 rounded-sm bg-white focus:outline-none focus:border-gray-400 cursor-pointer min-w-48"
              >
                {channels.map((ch) => (
                  <option key={ch.id} value={ch.id}>{ch.title}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Select a block to find related content in your other channels, powered by keyword similarity.
          </p>

          {channelBlocks.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-200 rounded-sm">
              <Layers size={28} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-400">This channel has no blocks to analyze.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Blocks in {selectedChannel?.title || channels[0]?.title}
                </h3>
                <div className="space-y-1.5">
                  {channelBlocks.map((blk) => {
                    const isSelected = connectionsTarget?.id === blk.id;
                    return (
                      <button
                        key={blk.id}
                        onClick={() => setConnectionsTarget(isSelected ? null : blk)}
                        className={`w-full text-left px-3 py-2.5 rounded-sm border text-sm transition-all ${
                          isSelected
                            ? 'border-charcoal-900 bg-cream-200'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-cream-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {blk.type === 'text' && <FileText size={12} className="text-blue-500 shrink-0" />}
                          {blk.type === 'link' && <LinkIcon size={12} className="text-purple-500 shrink-0" />}
                          {blk.type === 'image' && <Image size={12} className="text-green-500 shrink-0" />}
                          <span className="font-medium truncate">{blk.title || blk.url || 'Block'}</span>
                        </div>
                        {blk.type === 'text' && (
                          <p className="text-xs text-gray-500 mt-0.5 ml-5 line-clamp-2">{blk.content}</p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Related in Other Channels</h3>
                {!connectionsTarget ? (
                  <div className="border border-dashed border-gray-200 rounded-sm py-10 text-center">
                    <p className="text-xs text-gray-400">Select a block to find connections</p>
                  </div>
                ) : (() => {
                  const conns = findSmartConnections(connectionsTarget, blocks, selectedChannelId === 'all' ? '' : selectedChannelId);
                  return conns.length === 0 ? (
                    <div className="border border-dashed border-gray-200 rounded-sm py-10 text-center">
                      <p className="text-xs text-gray-400">No related blocks found in other channels.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {conns.map(({ block: blk, score }) => {
                        const ch = channels.find((c) => c.id === blk.channelId);
                        return (
                          <div key={blk.id} className="border border-gray-200 rounded-sm p-3 bg-white">
                            <div className="flex items-start gap-2 mb-1">
                              {blk.type === 'text' && <FileText size={12} className="text-blue-500 mt-0.5 shrink-0" />}
                              {blk.type === 'link' && <LinkIcon size={12} className="text-purple-500 mt-0.5 shrink-0" />}
                              {blk.type === 'image' && <Image size={12} className="text-green-500 mt-0.5 shrink-0" />}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-charcoal-900 truncate">{blk.title || blk.url || 'Block'}</p>
                                <p className="text-xs text-gray-500 truncate">in {ch?.title || 'Unknown'}</p>
                              </div>
                              <span className="text-xs text-gray-400 shrink-0 bg-cream-100 px-1.5 py-0.5 rounded-sm">
                                {Math.round(score * 100)}%
                              </span>
                            </div>
                            {blk.type === 'text' && (
                              <p className="text-xs text-gray-500 ml-5 line-clamp-2">{truncate(blk.content, 100)}</p>
                            )}
                          </div>
                        );
                      })}
                      <p className="text-xs text-amber-600 flex items-center gap-1 mt-1">
                        <AlertCircle size={10} /> Connections based on keyword similarity
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'map' && (
        <KnowledgeMap
          channels={channels}
          blocks={blocks}
          onNavigate={(type, id) => {
            // Can't navigate from here directly — show a note
          }}
        />
      )}

      {tab === 'discovery' && <IdeaDiscovery blocks={blocks} channels={channels} />}
      {tab === 'gaps' && <KnowledgeGaps blocks={blocks} channels={channels} />}
      {tab === 'review' && <WeeklyReview blocks={blocks} channels={channels} />}
      {tab === 'timeline' && <Timeline blocks={blocks} channels={channels} />}
    </div>
  );
}
