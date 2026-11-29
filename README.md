# ARENA+

> **Collect ideas. Connect knowledge. Discover something new.**  
> *From collecting information to mastering a subject.*

ARENA+ is an editorial, AI-powered knowledge management and research platform inspired by [Are.na](https://www.are.na/). It recreation of Are.na's core philosophy of open-ended ideation and visual connection, augmented with **Research Studio**—a comprehensive workspace designed to take ideas from raw capture to deep mastery.

---

## ✨ Key Features

### 1. Minimalist Editorial Design System
- Warm cream/off-white background with charcoal typography and subtle borders.
- Responsive card-based layouts with rich media support (text, images, links, videos, PDFs).
- Distraction-free, typography-first user experience.
- Cinematic sequential typewriter hero intro (`A → R → E → N → A → +`) with ambient glow and smooth transitions.

### 2. Channels, Blocks & Multi-Channel Connections
- **Channels:** Create public, closed, or private collections of ideas.
- **Blocks:** Save images, markdown notes, URLs, and video embeds.
- **Real Connections:** Blocks are connected across multiple channels without data duplication—preserving true Are.na network graph semantics.
- **Explore & Discover:** Browse global channels, filter by category, and discover serendipitous links between topics.

### 3. Complete Research Studio
A 9-module workspace designed around the research lifecycle:
*Collect → Organize → Understand → Remember → Discover → Take Action.*

- **Project Dashboard:** Multi-project overview with metrics for sources, notes, flashcard mastery %, gaps, and intelligent pending actions.
- **Source Management:** Ingest 7 source formats (links, articles, raw text, YouTube, PDFs, images, channel blocks) with reading status (`To Read`, `Reading`, `Completed`), 8 categories, and verification confidence badges.
- **Summary & Notes Studio:** 4 note templates (`Quick`, `Detailed`, `Findings`, `Revision`) with source references and single or batch Markdown export.
- **Flashcards & Spaced Repetition:** 5 card types (`Definition`, `Concept`, `Q&A`, `Comparison`, `Facts`) with 3D flip card study mode and SM-2 spaced repetition grading (`Difficult`, `Practice`, `Mastered`).
- **Interactive Quiz Mode:** Instant 4-option multiple-choice quizzes with live scoring, answer rationales, and retry flow.
- **Ask Research (Grounded AI):** Project-scoped research assistant grounded strictly in project sources and notes with honest source citations and fallback.
- **Multi-Dimensional Progress & Gaps Tracker:** Track reading completion, flashcard mastery, milestone deadlines, and resolve open research questions.
- **Compare Sources Matrix:** Side-by-side comparative analysis highlighting similarities, divergent findings, and missing perspectives.
- **Idea to Action:** Convert any source takeaway or note into an actionable task, research gap, milestone, or study flashcard with one click.
- **Research Inbox:** Quick-capture staging drawer to save ideas on the fly before organizing them into dedicated projects.
- **Modular Report Builder:** 9-section customizable research report generator with drag-and-drop reordering, inline editing, and Markdown export.

---

## 🛠️ Technology Stack

- **Frontend:** [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **State & Persistence:** [Zustand](https://github.com/pmndrs/zustand) with `localStorage`
- **Markdown:** `react-markdown`

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Rextar-X/arena-plus.git

# Navigate to project directory
cd arena-plus

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production

```bash
npm run build
npm run preview
```

---

## 🔒 Privacy & Data Storage

ARENA+ stores all channels, blocks, connections, research projects, notes, flashcards, and activities locally in your browser's `localStorage` (`arena-plus-storage` and `arena-plus-research`). No external server or cloud account required.

---

## 📄 License

MIT License. Designed and developed for creative thinkers, researchers, and lifelong learners.
