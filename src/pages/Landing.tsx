import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Landing() {
    return (
        <div className="min-h-screen bg-white text-zinc-900 selection:bg-zinc-900 selection:text-white">
            <nav className="max-w-4xl mx-auto px-6 py-12 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center text-white text-[10px] font-bold">A</div>
                    <span className="font-semibold tracking-tight">Agency Pages</span>
                </div>
                <div className="flex items-center gap-6">
                    <Link to="/login" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Sign In</Link>
                    <Link to="/login" className="bg-zinc-900 text-white px-4 py-1.5 rounded text-sm font-medium hover:bg-zinc-800 transition-all">
                        Get Started
                    </Link>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto px-6 pt-32 pb-48 animate-fade-in">
                <div className="max-w-2xl">
                    <h1 className="text-5xl font-medium tracking-tight leading-tight mb-8">
                        The minimal editor for agency deliverables.
                    </h1>
                    <p className="text-xl text-zinc-500 leading-relaxed mb-10">
                        A clean, block-based workspace designed to share strategy, reports, and proposals with clients. No complexity, just clarity.
                    </p>
                    <Link to="/login" className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded text-lg font-medium hover:bg-zinc-800 transition-all group">
                        Start writing
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-48 border-t border-zinc-50 pt-16">
                    <div>
                        <h3 className="font-semibold mb-2">Block Editor</h3>
                        <p className="text-sm text-zinc-500 leading-relaxed">Notion-style writing experience with slash commands and markdown support.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">Clean Delivery</h3>
                        <p className="text-sm text-zinc-500 leading-relaxed">Clients receive a beautiful, read-only link. Zero friction, zero dashboards.</p>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">White-labeled</h3>
                        <p className="text-sm text-zinc-500 leading-relaxed">Customize pages with your agency branding and accent colors.</p>
                    </div>
                </div>
            </main>

            <footer className="max-w-4xl mx-auto px-6 py-20 border-t border-zinc-50">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="text-sm text-zinc-400">
                        &copy; 2025 Agency Pages. Built for clarity.
                    </div>
                    <div className="flex items-center gap-8">
                        <a href="#" className="text-xs font-medium text-zinc-400 hover:text-zinc-900">Twitter</a>
                        <a href="#" className="text-xs font-medium text-zinc-400 hover:text-zinc-900">Privacy</a>
                        <a href="#" className="text-xs font-medium text-zinc-400 hover:text-zinc-900">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
