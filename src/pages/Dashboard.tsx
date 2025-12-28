import { useState, useEffect } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import type { Page } from "../types";

export default function Dashboard() {
    const navigate = useNavigate();
    const [pages, setPages] = useState<Page[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPages();
    }, []);

    const loadPages = async () => {
        try {
            const data = await api.getPages();
            setPages(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        const title = prompt("Project Title?");
        if (!title) return;
        const client = prompt("Client Name?") || "Internal";

        try {
            const page = await api.createPage(title, client);
            navigate(`/editor/${page.id}`);
        } catch (e) {
            alert("Failed to create project");
            console.error(e);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-6 py-20 animate-fade-in">
            <header className="flex items-center justify-between mb-16">
                <div>
                    <h1 className="text-2xl font-semibold text-zinc-900">Projects</h1>
                    <p className="text-sm text-zinc-500 mt-1">Manage your agency deliverables.</p>
                </div>

                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-4 py-2 rounded bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-all shadow-sm"
                >
                    <Plus size={16} />
                    New Project
                </button>
            </header>

            {loading ? (
                <div className="py-20 text-center animate-pulse">
                    <div className="text-sm text-zinc-300">Loading projects...</div>
                </div>
            ) : pages.length === 0 ? (
                <button
                    onClick={handleCreate}
                    className="w-full border border-dashed border-zinc-100 rounded-lg py-32 text-center hover:bg-zinc-50 transition-all group"
                >
                    <div className="text-sm font-medium text-zinc-400 group-hover:text-zinc-900">Create your first project.</div>
                </button>
            ) : (
                <div className="grid grid-cols-1 gap-1 border-t border-zinc-50 pt-1">
                    {pages.map((page) => (
                        <Link
                            key={page.id}
                            to={`/editor/${page.id}`}
                            className="group flex items-center justify-between py-6 px-4 -mx-4 rounded hover:bg-zinc-50 transition-all"
                        >
                            <div className="flex flex-col gap-1">
                                <h3 className="font-medium text-zinc-900">{page.title}</h3>
                                <div className="flex items-center gap-3 text-xs text-zinc-400">
                                    <span className="font-medium text-zinc-600 uppercase tracking-tight">{page.client_name}</span>
                                    <span>&bull;</span>
                                    <span>{new Date(page.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${page.status === 'sent' ? 'bg-zinc-900 text-white' : 'text-zinc-300'}`}>
                                    {page.status}
                                </span>
                                <ArrowUpRight size={16} className="text-zinc-200 group-hover:text-zinc-900 transition-colors" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
