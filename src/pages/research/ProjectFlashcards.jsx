// src/pages/research/ProjectFlashcards.jsx
// Flashcards and Learning System with Study Mode, Spaced Repetition, and Quiz Mode
import { useState } from 'react';
import {
  Plus, Edit3, Trash2, RotateCcw, ThumbsUp, ThumbsDown, Zap,
  CheckCircle2, AlertCircle, Play, Shuffle, ChevronLeft, ChevronRight,
  X, Award, HelpCircle, Layers, Check, RefreshCw, BarChart2, Flame
} from 'lucide-react';
import Modal from '../../components/Modal';

const CARD_TYPES = [
  { id: 'definition', label: 'Definition' },
  { id: 'concept', label: 'Concept' },
  { id: 'qa', label: 'Q & A' },
  { id: 'comparison', label: 'Comparison' },
  { id: 'facts', label: 'Important Facts' },
];

const DIFFICULTIES = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

const STATUS_BADGES = {
  new: { label: 'New', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  practice: { label: 'Need Practice', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  mastered: { label: 'Mastered', color: 'bg-green-50 text-green-700 border-green-200' },
};

function FlashcardForm({ card, sources = [], onSave, onCancel }) {
  const [question, setQuestion] = useState(card?.question || '');
  const [answer, setAnswer] = useState(card?.answer || '');
  const [cardType, setCardType] = useState(card?.cardType || 'concept');
  const [difficulty, setDifficulty] = useState(card?.difficulty || 'intermediate');
  const [selectedSourceId, setSelectedSourceId] = useState(card?.sourceIds?.[0] || '');
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    const e = {};
    if (!question.trim()) e.question = 'Question is required.';
    if (!answer.trim()) e.answer = 'Answer is required.';
    if (Object.keys(e).length) { setErrors(e); return; }

    onSave({
      question: question.trim(),
      answer: answer.trim(),
      cardType,
      difficulty,
      sourceIds: selectedSourceId ? [selectedSourceId] : [],
    });
  };

  return (
    <div className="bg-white border border-gray-300 rounded-sm p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <h3 className="text-sm font-semibold text-charcoal-900">
          {card ? 'Edit Flashcard' : 'Create New Flashcard'}
        </h3>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <X size={15} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Card Type</label>
          <select
            value={cardType}
            onChange={(e) => setCardType(e.target.value)}
            className="input-field text-xs"
          >
            {CARD_TYPES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="input-field text-xs"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Source Reference</label>
          <select
            value={selectedSourceId}
            onChange={(e) => setSelectedSourceId(e.target.value)}
            className="input-field text-xs"
          >
            <option value="">None / Project-wide</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Front: Question or Prompt *</label>
        <textarea
          autoFocus
          value={question}
          onChange={(e) => { setQuestion(e.target.value); setErrors({}); }}
          placeholder="What concept, question, or term are you testing?"
          className="textarea-field text-sm"
          rows={3}
        />
        {errors.question && <p className="mt-1 text-xs text-red-500">{errors.question}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Back: Answer or Explanation *</label>
        <textarea
          value={answer}
          onChange={(e) => { setAnswer(e.target.value); setErrors({}); }}
          placeholder="Clear, factual, and concise answer..."
          className="textarea-field text-sm"
          rows={4}
        />
        {errors.answer && <p className="mt-1 text-xs text-red-500">{errors.answer}</p>}
      </div>

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button onClick={handleSave} className="btn-primary flex-1">Save Flashcard</button>
      </div>
    </div>
  );
}

// ── Distraction-Free Study Mode ──
function StudyModeModal({ flashcards, sources, onClose, onReview }) {
  const [deck, setDeck] = useState([...flashcards]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = deck[currentIndex];
  const source = sources.find((s) => card?.sourceIds?.includes(s.id));

  const handleShuffle = () => {
    const shuffled = [...deck].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setCurrentIndex(0);
    setFlipped(false);
  };

  const handleNext = () => {
    if (currentIndex < deck.length - 1) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setFlipped(false);
    }
  };

  const handleReviewAction = (grade) => {
    onReview(card.id, grade);
    if (currentIndex < deck.length - 1) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
    } else {
      setFlipped(false);
    }
  };

  if (!card) return null;

  return (
    <div className="fixed inset-0 z-50 bg-charcoal-900/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-cream-50 rounded-sm shadow-2xl flex flex-col overflow-hidden border border-gray-200">
        {/* Top Control Bar */}
        <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-charcoal-900 bg-cream-200 px-2.5 py-1 rounded-sm">
              Card {currentIndex + 1} of {deck.length}
            </span>
            <span className="text-xs text-gray-400 capitalize">
              {card.cardType || 'Concept'} · {card.difficulty || 'Intermediate'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShuffle}
              className="p-1.5 rounded-sm hover:bg-cream-100 text-gray-500 hover:text-charcoal-900 transition-colors"
              title="Shuffle deck"
            >
              <Shuffle size={14} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-sm hover:bg-cream-100 text-gray-500 hover:text-charcoal-900 transition-colors"
              title="Exit study mode"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* The Card View */}
        <div
          onClick={() => setFlipped(!flipped)}
          className="min-h-[300px] p-8 flex flex-col justify-between cursor-pointer select-none bg-white transition-all hover:bg-cream-50/40"
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider mb-4">
              <span className={flipped ? 'text-green-700' : 'text-gray-400'}>
                {flipped ? 'Answer' : 'Question'}
              </span>
              <span className="text-gray-400 font-normal">Click anywhere to flip</span>
            </div>

            <p className="text-base sm:text-lg font-medium text-charcoal-900 leading-relaxed whitespace-pre-wrap">
              {flipped ? card.answer : card.question}
            </p>
          </div>

          {source && (
            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs text-gray-500">
              <span className="font-semibold">Source:</span>
              <span className="truncate">{source.title}</span>
            </div>
          )}
        </div>

        {/* Spaced Repetition Decision Bar */}
        <div className="px-6 py-4 bg-white border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-2 border border-gray-200 rounded-sm text-gray-600 hover:bg-cream-100 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex === deck.length - 1}
              className="p-2 border border-gray-200 rounded-sm text-gray-600 hover:bg-cream-100 disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {/* Three Spaced Repetition Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => handleReviewAction('difficult')}
              className="flex-1 sm:flex-initial px-3 py-2 text-xs font-semibold rounded-sm bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
            >
              Difficult (1d)
            </button>
            <button
              onClick={() => handleReviewAction('practice')}
              className="flex-1 sm:flex-initial px-3 py-2 text-xs font-semibold rounded-sm bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
            >
              Need Practice (2d)
            </button>
            <button
              onClick={() => handleReviewAction('know_it')}
              className="flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold rounded-sm bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors flex items-center justify-center gap-1.5"
            >
              <ThumbsUp size={12} /> Know It (7d)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Multiple-Choice Quiz Mode ──
function QuizModeModal({ flashcards, onClose }) {
  const [questions, setQuestions] = useState(() => {
    // Generate up to 6 quiz questions from available flashcards
    const available = [...flashcards].filter((c) => c.answer && c.answer.length > 5);
    return available.slice(0, 6).map((c, i) => {
      // Pick 3 distractor answers from other cards
      const otherAnswers = flashcards
        .filter((o) => o.id !== c.id)
        .map((o) => o.answer)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      const options = [c.answer, ...otherAnswers].sort(() => Math.random() - 0.5);
      return {
        id: c.id,
        question: c.question,
        correctAnswer: c.answer,
        options,
        userAnswer: null,
      };
    });
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (opt) => {
    if (currentQ.userAnswer) return; // already answered
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === currentIndex ? { ...q, userAnswer: opt } : q))
    );
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setIsFinished(true);
    }
  };

  const score = questions.filter((q) => q.userAnswer === q.correctAnswer).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-charcoal-900/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-sm shadow-2xl flex flex-col overflow-hidden border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award size={16} className="text-charcoal-900" />
            <h3 className="text-sm font-bold text-charcoal-900">Research Knowledge Quiz</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>

        {!isFinished ? (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span className="font-semibold">Question {currentIndex + 1} of {questions.length}</span>
              <span>Score: {score}</span>
            </div>

            <p className="text-sm font-semibold text-charcoal-900 leading-snug">
              {currentQ.question}
            </p>

            {/* Options */}
            <div className="space-y-2">
              {currentQ.options.map((opt, idx) => {
                const isSelected = currentQ.userAnswer === opt;
                const isCorrect = opt === currentQ.correctAnswer;
                let optionStyle = 'border-gray-200 hover:bg-cream-100 text-charcoal-900';

                if (currentQ.userAnswer) {
                  if (isCorrect) {
                    optionStyle = 'bg-green-50 border-green-300 text-green-900 font-medium';
                  } else if (isSelected) {
                    optionStyle = 'bg-red-50 border-red-300 text-red-900';
                  } else {
                    optionStyle = 'opacity-50 border-gray-200';
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(opt)}
                    disabled={!!currentQ.userAnswer}
                    className={`w-full text-left p-3 text-xs rounded-sm border transition-all ${optionStyle}`}
                  >
                    <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Feedback & Next Button */}
            {currentQ.userAnswer && (
              <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                <span className={`text-xs font-semibold ${currentQ.userAnswer === currentQ.correctAnswer ? 'text-green-700' : 'text-red-700'}`}>
                  {currentQ.userAnswer === currentQ.correctAnswer ? '✓ Correct!' : '✗ Incorrect'}
                </span>
                <button onClick={handleNext} className="btn-primary text-xs py-1.5 px-4">
                  {currentIndex === questions.length - 1 ? 'See Results' : 'Next Question →'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-cream-200 flex items-center justify-center mx-auto">
              <Award size={32} className="text-charcoal-900" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-charcoal-900">Quiz Completed!</h4>
              <p className="text-sm text-gray-500 mt-1">
                You answered {score} out of {questions.length} questions correctly ({pct}%).
              </p>
            </div>

            <div className="pt-4 flex gap-2">
              <button onClick={onClose} className="btn-secondary flex-1 text-xs">
                Close Quiz
              </button>
              <button
                onClick={() => {
                  setQuestions((prev) => prev.map((q) => ({ ...q, userAnswer: null })));
                  setCurrentIndex(0);
                  setIsFinished(false);
                }}
                className="btn-primary flex-1 text-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={13} /> Retry Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectFlashcards({
  projectId,
  flashcards,
  sources = [],
  notes = [],
  onCreate,
  onEdit,
  onDelete,
  onReview,
}) {
  const [creating, setCreating] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'new' | 'practice' | 'mastered'
  const [isStudyOpen, setIsStudyOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  // Stats
  const mastered = flashcards.filter((c) => c.reviewStatus === 'mastered').length;
  const practice = flashcards.filter((c) => c.reviewStatus === 'practice').length;
  const newCards = flashcards.filter((c) => c.reviewStatus === 'new').length;
  const totalReviews = flashcards.reduce((a, c) => a + (c.timesReviewed || 0), 0);
  const totalCorrect = flashcards.reduce((a, c) => a + (c.timesCorrect || 0), 0);
  const accuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0;
  const maxStreak = flashcards.reduce((max, c) => Math.max(max, c.streak || 0), 0);

  const filtered = activeTab === 'all' ? flashcards : flashcards.filter((c) => c.reviewStatus === activeTab);

  return (
    <div className="space-y-6">
      {/* ── Learning Dashboard Metric Header ── */}
      <section className="bg-white border border-gray-200 rounded-sm p-5 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-charcoal-900">Learning & Mastery Dashboard</h2>
            <p className="text-xs text-gray-500 mt-0.5">Spaced repetition memory consolidation for this research</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsQuizOpen(true)}
              disabled={flashcards.length < 2}
              className="btn-secondary text-xs flex items-center gap-1.5 disabled:opacity-50"
              title="Practice with 4-choice quiz questions"
            >
              <Award size={13} /> Quiz Mode
            </button>
            <button
              onClick={() => setIsStudyOpen(true)}
              disabled={flashcards.length === 0}
              className="btn-primary text-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Play size={13} /> Start Study Session
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div className="p-2.5 bg-cream-50 rounded-sm">
            <p className="text-xl font-bold text-charcoal-900">{flashcards.length}</p>
            <p className="text-[11px] text-gray-500">Total Cards</p>
          </div>
          <div className="p-2.5 bg-green-50 rounded-sm border border-green-100">
            <p className="text-xl font-bold text-green-700">{mastered}</p>
            <p className="text-[11px] text-green-800">Mastered</p>
          </div>
          <div className="p-2.5 bg-amber-50 rounded-sm border border-amber-100">
            <p className="text-xl font-bold text-amber-700">{practice}</p>
            <p className="text-[11px] text-amber-800">Needs Practice</p>
          </div>
          <div className="p-2.5 bg-cream-50 rounded-sm">
            <p className="text-xl font-bold text-charcoal-900">{accuracy}%</p>
            <p className="text-[11px] text-gray-500">Recall Accuracy</p>
          </div>
          <div className="p-2.5 bg-cream-50 rounded-sm col-span-2 sm:col-span-1">
            <p className="text-xl font-bold text-charcoal-900 flex items-center justify-center gap-1">
              <Flame size={18} className="text-amber-500" /> {maxStreak}
            </p>
            <p className="text-[11px] text-gray-500">Best Streak</p>
          </div>
        </div>
      </section>

      {/* ── Flashcards List Controls ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: `All (${flashcards.length})` },
            { id: 'practice', label: `Need Practice (${practice})` },
            { id: 'new', label: `New (${newCards})` },
            { id: 'mastered', label: `Mastered (${mastered})` },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all whitespace-nowrap ${
                activeTab === id
                  ? 'bg-charcoal-900 text-white border-charcoal-900 font-semibold'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!creating && (
          <button
            onClick={() => setCreating(true)}
            className="btn-primary text-xs flex items-center gap-1 self-start sm:self-center"
          >
            <Plus size={13} /> Add Flashcard
          </button>
        )}
      </div>

      {/* Creation form */}
      {creating && (
        <FlashcardForm
          sources={sources}
          onSave={(data) => {
            onCreate({ ...data, projectId });
            setCreating(false);
          }}
          onCancel={() => setCreating(false)}
        />
      )}

      {/* Editing form */}
      {editingCard && (
        <FlashcardForm
          card={editingCard}
          sources={sources}
          onSave={(data) => {
            onEdit(editingCard.id, data);
            setEditingCard(null);
          }}
          onCancel={() => setEditingCard(null)}
        />
      )}

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-sm bg-white">
          <Zap size={32} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-medium text-gray-700">No flashcards found in this view.</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Convert key ideas, definitions, or findings into study cards.
          </p>
          {!creating && (
            <button onClick={() => setCreating(true)} className="btn-primary text-xs">
              <Plus size={13} className="inline mr-1" /> Create Flashcard
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((card) => {
            const badge = STATUS_BADGES[card.reviewStatus] || STATUS_BADGES.new;
            const source = sources.find((s) => card.sourceIds?.includes(s.id));

            return (
              <div
                key={card.id}
                className="bg-white border border-gray-200 rounded-sm p-4 hover:border-gray-300 transition-all flex flex-col justify-between shadow-2xs group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.color}`}>
                        {badge.label}
                      </span>
                      <span className="text-[10px] text-gray-400 capitalize">
                        {card.cardType || 'qa'} · {card.difficulty || 'intermediate'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingCard(card)}
                        className="p-1 text-gray-400 hover:text-charcoal-900 rounded-sm"
                        title="Edit card"
                      >
                        <Edit3 size={12} />
                      </button>
                      <button
                        onClick={() => setDeletingId(card.id)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded-sm"
                        title="Delete card"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-charcoal-900 leading-snug mb-2">
                    {card.question}
                  </p>

                  <div className="bg-cream-50 p-2.5 rounded-sm border border-gray-100 text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {card.answer}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                  <span>{card.timesReviewed || 0} reviews</span>
                  {source && <span className="truncate max-w-[140px]">ref: {source.title}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingId && (
        <Modal title="Delete Flashcard" onClose={() => setDeletingId(null)}>
          <p className="text-sm text-gray-600 mb-4">
            Are you sure you want to delete this card? Spaced repetition history for this card will be removed.
          </p>
          <div className="flex gap-2">
            <button onClick={() => setDeletingId(null)} className="btn-secondary flex-1">Cancel</button>
            <button
              onClick={() => { onDelete(deletingId); setDeletingId(null); }}
              className="flex-1 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-sm hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}

      {/* ── Study Session Modal ── */}
      {isStudyOpen && (
        <StudyModeModal
          flashcards={flashcards}
          sources={sources}
          onClose={() => setIsStudyOpen(false)}
          onReview={onReview}
        />
      )}

      {/* ── Quiz Mode Modal ── */}
      {isQuizOpen && (
        <QuizModeModal
          flashcards={flashcards}
          onClose={() => setIsQuizOpen(false)}
        />
      )}
    </div>
  );
}
