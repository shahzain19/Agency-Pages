
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { Block, Page } from '../types';
import { BlockDispatcher } from '../components/editor/BlockComponents';
import { api } from '../lib/api';

export default function ClientView() {
  const { slug } = useParams();
  const [page, setPage] = useState<Page | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) loadData(slug);
  }, [slug]);

  const loadData = async (slug: string) => {
    try {
      setLoading(true);
      const p = await api.getPageBySlug(slug);

      if (p) {
        // Check Expiry
        if (p.expires_at && new Date(p.expires_at) < new Date()) {
          setError("This deliverable has expired and is no longer accessible.");
          setLoading(false);
          return;
        }

        setPage(p);
        const b = await api.getBlocks(p.id);
        setBlocks(b);

        // Initial authorization check
        if (!p.password) {
          setIsAuthorized(true);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page && passwordInput === page.password) {
      setIsAuthorized(true);
      setError(null);
    } else {
      setError("Incorrect password. Please try again.");
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-zinc-400 text-sm font-medium">Loading deliverable...</div>;

  if (error || !page) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="w-12 h-12 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-900 mb-2">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m-3-3h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
      </div>
      <div className="text-xl font-bold">{error || "Page Not Found"}</div>
      <div className="text-sm text-zinc-500 max-w-sm">{!page ? "This deliverable may have been moved or unpublished." : "Contact your agency representative if you believe this is an error."}</div>
    </div>
  );

  if (!isAuthorized) return (
    <div className="h-screen flex items-center justify-center bg-zinc-50 px-6">
      <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-sm border border-zinc-100">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center text-white font-bold mx-auto mb-4 italic">A</div>
          <h2 className="text-xl font-bold">Secure Access</h2>
          <p className="text-sm text-zinc-500 mt-2">Enter the password provided by your agency to view this document.</p>
        </div>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="Password"
            autoFocus
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 focus:border-zinc-900 rounded-xl outline-none transition-all"
          />
          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
          <button type="submit" className="w-full bg-zinc-900 text-white font-bold py-3 rounded-xl hover:bg-zinc-800 transition-all shadow-lg active:scale-95">
            Unlock Deliverable
          </button>
        </form>
      </div>
    </div>
  );

  const accentColor = page.theme_config?.accentColor || '#000';

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 border-t-8 selection:bg-zinc-900 selection:text-white" style={{ borderColor: accentColor }}>

      {/* Clean Header */}
      <header className="max-w-3xl mx-auto pt-16 px-8 mb-32 flex items-center justify-between animate-reveal">
        <div className="flex items-center gap-3">
          {page.theme_config?.logoUrl ? (
            <img src={page.theme_config.logoUrl} alt="Logo" className="h-6 max-w-[100px] object-contain" />
          ) : (
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shadow-lg" style={{ backgroundColor: accentColor }}>A</div>
          )}
          <span className="font-black tracking-tighter text-base">Agency Pages</span>
        </div>
        <div className="text-right hidden sm:flex flex-col items-end gap-1">
          <div className="text-[8px] uppercase tracking-[0.2em] font-bold text-zinc-300">Prepared For</div>
          <div className="text-sm font-black text-zinc-900 tracking-tight">{page.client_name}</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-8 pb-32">
        <h1
          className="text-7xl font-black mb-20 text-zinc-900 tracking-tighter leading-[0.95] animate-reveal"
          style={{ animationDelay: '0.1s' }}
        >
          {page.title}
        </h1>

        <div className="space-y-1 animate-reveal" style={{ animationDelay: '0.2s' }}>
          {blocks.map((block) => (
            <BlockDispatcher
              key={block.id}
              block={block}
              allBlocks={blocks}
              accentColor={accentColor}
              readOnly={true}
              onUpdate={() => { }}
              onDelete={() => { }}
              onEnter={() => { }}
              onArrowUp={() => { }}
              onArrowDown={() => { }}
              onConvert={() => { }}
            />
          ))}
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-zinc-50 py-16 text-center">
        <div className="max-w-3xl mx-auto px-8">
          {page.theme_config?.footerText && (
            <p className="text-xs text-zinc-400 mb-4 italic leading-relaxed">
              "{page.theme_config.footerText}"
            </p>
          )}
          <div className="text-[9px] uppercase tracking-widest font-bold text-zinc-300">
            &copy; 2025 {page.client_name} &bull; Handcrafted by Agency Pages
          </div>
        </div>
      </footer>

      <style>{`
        html { scroll-behavior: smooth; }
        ::selection { background: ${accentColor}; color: white; }
      `}</style>
    </div>
  );
}
