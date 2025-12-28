
import React, { useState, useEffect } from 'react';
import { MessageSquare, X, Send, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import type { Comment } from '../../types';

interface CommentsProps {
    pageId: string;
    blockId: string;
    readOnly?: boolean;
}

export const Comments = ({ pageId, blockId, readOnly = false }: CommentsProps) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) loadComments();
    }, [isOpen, blockId]);

    const loadComments = async () => {
        try {
            const all = await api.getComments(pageId);
            setComments(all.filter(c => c.block_id === blockId));
        } catch (e) { console.error(e); }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim() || !name.trim() || !email.trim()) return;

        setIsSubmitting(true);
        try {
            await api.createComment({
                page_id: pageId,
                block_id: blockId,
                user_name: name,
                user_email: email,
                content
            });
            setContent('');
            loadComments();
        } catch (e) { console.error(e); }
        setIsSubmitting(false);
    };

    const handleDelete = async (id: string) => {
        try {
            await api.deleteComment(id);
            loadComments();
        } catch (e) { console.error(e); }
    };

    return (
        <div className="relative group/comments">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    flex items-center justify-center w-8 h-8 rounded-full transition-all border
                    ${comments.length > 0 ? 'bg-zinc-900 border-zinc-900 text-white' : 'bg-white border-zinc-200 text-zinc-400 hover:text-zinc-900 hover:border-zinc-300'}
                `}
            >
                {comments.length > 0 ? <span className="text-[10px] font-bold">{comments.length}</span> : <MessageSquare size={14} />}
            </button>

            {isOpen && (
                <div className="absolute top-0 left-10 w-72 bg-white border border-zinc-200 shadow-xl rounded-xl z-[60]">
                    <div className="p-3 border-b border-zinc-100 flex items-center justify-between bg-zinc-50 rounded-t-xl">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">Comments</span>
                        <button onClick={() => setIsOpen(false)} className="text-zinc-400 hover:text-zinc-900"><X size={12} /></button>
                    </div>

                    <div className="max-h-60 overflow-y-auto p-3 space-y-3">
                        {comments.length === 0 ? (
                            <div className="py-4 text-center text-zinc-300 text-[10px] font-bold uppercase tracking-widest">No comments</div>
                        ) : (
                            comments.map(c => (
                                <div key={c.id} className="group/item flex flex-col gap-1 border-b border-zinc-50 pb-2 last:border-0">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9px] font-bold text-zinc-900 uppercase">{c.user_name}</span>
                                        {!readOnly && (
                                            <button onClick={() => handleDelete(c.id)} className="opacity-0 group-hover/item:opacity-100 text-zinc-400 hover:text-red-500 transition">
                                                <Trash2 size={10} />
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-zinc-600 leading-normal">{c.content}</p>
                                </div>
                            ))
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="p-3 border-t border-zinc-100 space-y-2 bg-zinc-50 rounded-b-xl">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-1/2 text-[10px] bg-white border border-zinc-200 rounded px-2 py-1 outline-none focus:border-zinc-400"
                                required
                            />
                            <input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-1/2 text-[10px] bg-white border border-zinc-200 rounded px-2 py-1 outline-none focus:border-zinc-400"
                                required
                            />
                        </div>
                        <div className="relative">
                            <textarea
                                placeholder="Reply..."
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="w-full text-xs bg-white border border-zinc-200 rounded px-2 py-2 pr-8 outline-none focus:border-zinc-400 resize-none min-h-[60px]"
                                required
                            />
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="absolute bottom-2 right-2 p-1 bg-zinc-900 text-white rounded hover:bg-zinc-800 transition disabled:opacity-50"
                            >
                                <Send size={12} />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
