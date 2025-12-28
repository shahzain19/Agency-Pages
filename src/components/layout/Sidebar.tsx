import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Plus, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import type { Page } from '../../types';

export function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { signOut, user } = useAuth();
    const [pages, setPages] = useState<Page[]>([]);

    useEffect(() => {
        if (user) loadPages();
    }, [user]);

    const loadPages = async () => {
        try {
            const data = await api.getPages();
            setPages(data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreate = async () => {
        const title = prompt("Project Title?");
        if (!title) return;
        const client = prompt("Client Name?") || "Internal";

        try {
            const newPage = await api.createPage(title, client);
            loadPages();
            navigate(`/editor/${newPage.id}`);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <aside className="w-64 h-screen border-r border-zinc-50 bg-white flex flex-col fixed top-0 left-0 z-[100]">
            <div className="p-8 pb-4">
                <div className="flex items-center gap-2 mb-10">
                    <div className="w-5 h-5 bg-zinc-900 rounded flex items-center justify-center text-white font-bold text-[8px]">A</div>
                    <span className="font-semibold text-zinc-900 tracking-tight text-sm">Agency Pages</span>
                </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 space-y-8">
                <div>
                    <Link
                        to="/dashboard"
                        className={`
                            flex items-center px-4 py-2 text-sm font-medium rounded transition-all
                            ${location.pathname === '/dashboard' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'}
                        `}
                    >
                        <Layout size={14} className="mr-3" />
                        Dashboard
                    </Link>
                </div>

                <div className="space-y-1">
                    <div className="px-4 mb-4 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Recent</span>
                        <button onClick={handleCreate} className="text-zinc-300 hover:text-zinc-900 transition-all">
                            <Plus size={12} />
                        </button>
                    </div>

                    {pages.map((page) => (
                        <Link
                            key={page.id}
                            to={`/editor/${page.id}`}
                            className={`
                                block px-4 py-1.5 text-sm rounded transition-all truncate
                                ${location.pathname === `/editor/${page.id}` ? 'bg-zinc-50 text-zinc-900' : 'text-zinc-400 hover:text-zinc-900'}
                            `}
                        >
                            {page.title}
                        </Link>
                    ))}
                </div>
            </nav>

            <div className="p-6 border-t border-zinc-50">
                <div className="flex items-center justify-between text-zinc-400 group">
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-medium text-zinc-900 truncate">{user?.email?.split('@')[0]}</span>
                        <button onClick={() => signOut()} className="text-[10px] flex items-center gap-1 hover:text-red-500 transition-colors">
                            <LogOut size={10} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}
