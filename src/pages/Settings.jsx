// src/pages/Settings.jsx
import { useState } from 'react';
import { Save, AlertTriangle, ExternalLink } from 'lucide-react';

export default function Settings({ onClearData, onReplayIntro }) {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-[#a3e635] tracking-tight mb-1">Settings</h1>
      <p className="text-sm text-gray-400 mb-8">Configure your ARENA+ workspace</p>

      {/* AI Integration */}
      <section className="mb-8">
        <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider mb-4">AI Integration</h2>
        <div className="bg-[#0e1014] border border-[#1c2028] rounded-sm p-5 space-y-4">
          <div className="flex items-start gap-3 p-3 bg-amber-950/40 border border-amber-500/30 rounded-sm">
            <AlertTriangle size={15} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-300">AI API not configured</p>
              <p className="text-xs text-amber-400 mt-0.5">
                ARENA+ uses keyword-based analysis as a fallback. To enable real AI, add your API key to a secure backend server.
                Never put API keys directly in frontend code.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#bef264] mb-1">AI Provider</label>
            <select className="input-field">
              <option>None (keyword analysis fallback)</option>
              <option disabled>Google Gemini (requires backend)</option>
              <option disabled>Anthropic Claude (requires backend)</option>
              <option disabled>OpenAI GPT-4 (requires backend)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#bef264] mb-1">Backend API Endpoint</label>
            <input
              type="url"
              placeholder="https://your-backend.com/api/ai"
              className="input-field"
              disabled
            />
            <p className="mt-1 text-xs text-gray-500">Configure a backend server that proxies AI requests securely.</p>
          </div>

          <a
            href="https://ai.google.dev/gemini-api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-[#a3e635] hover:text-[#ccff00] transition-colors"
          >
            <ExternalLink size={12} /> Learn about Gemini API
          </a>
        </div>
      </section>

      {/* Workspace */}
      <section className="mb-8">
        <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider mb-4">Workspace</h2>
        <div className="bg-[#0e1014] border border-[#1c2028] rounded-sm p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#bef264] mb-1">Display Name</label>
            <input defaultValue="You" className="input-field" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#bef264] mb-1">Workspace Name</label>
            <input defaultValue="Personal workspace" className="input-field" />
          </div>
          <button onClick={handleSave} className="btn-primary flex items-center gap-1.5 shadow-[0_0_15px_rgba(163,230,53,0.3)]">
            <Save size={13} />
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </section>

      {/* Cinematic Hero */}
      <section className="mb-8">
        <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider mb-4">Hero Landing & Brand Intro</h2>
        <div className="bg-[#0e1014] border border-[#1c2028] rounded-sm p-5 space-y-3">
          <p className="text-sm text-[#f3f4f6] font-semibold">Minimalist cinematic brand introduction</p>
          <p className="text-xs text-gray-400">
            A full-screen, pure black typographic reveal displaying the letters A → R → E → N → A → + one by one in lime green.
          </p>
          <div className="pt-1">
            <button
              onClick={onReplayIntro}
              className="btn-secondary text-xs flex items-center gap-1.5"
            >
              Replay Hero Intro Animation
            </button>
          </div>
        </div>
      </section>

      {/* Data */}
      <section>
        <h2 className="text-xs font-bold text-[#bef264] uppercase tracking-wider mb-4">Data & Persistence</h2>
        <div className="bg-[#0e1014] border border-[#1c2028] rounded-sm p-5 space-y-3">
          <p className="text-sm text-[#f3f4f6] font-semibold">All your data is saved locally in browser LocalStorage.</p>
          <div className="space-y-1 text-xs text-gray-400">
            <p>• <strong className="text-[#a3e635]">arena-plus-storage:</strong> Channels, Blocks, Block Connections, Pinned Blocks, Recently Viewed.</p>
            <p>• <strong className="text-[#a3e635]">arena-plus-research:</strong> Research Projects, Sources, Notes, Flashcards, Milestones, Gaps, Tasks, and Inbox.</p>
          </div>
          <p className="text-xs text-amber-400 bg-amber-950/40 border border-amber-500/30 p-2.5 rounded-sm">
            Clearing data will reset your workspace back to initial sample demonstration data.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                if (window.confirm('This will reset ALL channels, blocks, and research projects to sample data. Are you sure?')) {
                  onClearData();
                }
              }}
              className="px-4 py-2 text-sm font-semibold text-red-400 border border-red-500/30 rounded-sm hover:bg-red-950/40 transition-colors"
            >
              Reset All LocalStorage Data
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
