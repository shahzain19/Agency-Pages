
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { Block, BlockType, Page, ThemeConfig } from '../types';
import { BlockDispatcher } from '../components/editor/BlockComponents';
import { Plus, Settings2, ArrowUpRight, X, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

const TEMPLATES = [
    {
        id: 'strategy',
        name: 'Strategy Document',
        desc: 'Audit, Goals, and Vision',
        blocks: [
            { type: 'heading', content: { text: 'Executive Summary', level: 1 } },
            { type: 'text', content: { text: 'Brief overview of the project vision...' } },
            { type: 'divider', content: {} },
            { type: 'heading', content: { text: 'Current Audit', level: 2 } },
            { type: 'callout', content: { text: 'Key findings from our initial discovery.' } },
            { type: 'toc', content: {} },
        ]
    },
    {
        id: 'report',
        name: 'Q-Report',
        desc: 'Metrics and Performance',
        blocks: [
            { type: 'heading', content: { text: 'Performance Report', level: 1 } },
            { type: 'cta-button', content: { text: 'View Dashboard', url: '#' } },
            { type: 'heading', content: { text: 'Project Tasks', level: 2 } },
            { type: 'checklist', content: { text: 'Development Complete', checked: true } },
            { type: 'checklist', content: { text: 'Launch Site', checked: false } },
        ]
    }
];

export default function Editor() {
    const { pageId } = useParams();
    const [page, setPage] = useState<Page | null>(null);
    const [blocks, setBlocks] = useState<Block[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
    const [showTemplates, setShowTemplates] = useState(false);
    const [showBranding, setShowBranding] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => { if (pageId) loadData(pageId); }, [pageId]);

    const loadData = async (id: string) => {
        try {
            setLoading(true);
            const [p, b] = await Promise.all([api.getPage(id), api.getBlocks(id)]);
            setPage(p);
            setBlocks(b);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    const persistBlock = async (block: Block) => {
        setSaving(true);
        try { await api.upsertBlock(block); } catch (e) { console.error(e); }
        setSaving(false);
    };

    const persistPage = async (pageData: Page) => {
        setSaving(true);
        try { await api.updatePage(pageData.id, pageData); } catch (e) { console.error(e); }
        setSaving(false);
    };

    const handleUpdateBlock = (id: string, content: any) => {
        const updatedBlocks = blocks.map(b => b.id === id ? { ...b, content } : b);
        setBlocks(updatedBlocks);
        const blockToSave = updatedBlocks.find(b => b.id === id);
        if (blockToSave) persistBlock(blockToSave);
    };

    const handleDeleteBlock = async (id: string) => {
        const index = blocks.findIndex(b => b.id === id);
        const updatedBlocks = blocks.filter(b => b.id !== id);
        setBlocks(updatedBlocks);
        if (index > 0) setFocusedBlockId(updatedBlocks[index - 1].id);
        await api.deleteBlock(id);
    };

    const addBlockAt = async (index: number, type: BlockType = 'text', content: any = {}) => {
        if (!page) return;
        const newBlock: Block = {
            id: crypto.randomUUID(),
            page_id: page.id,
            type,
            content,
            position: index,
            created_at: new Date().toISOString()
        };
        const newBlocks = [...blocks];
        newBlocks.splice(index, 0, newBlock);
        const finalBlocks = newBlocks.map((b, i) => ({ ...b, position: i }));
        setBlocks(finalBlocks);
        setFocusedBlockId(newBlock.id);
        await persistBlock(newBlock);
    };

    const handleAddBlocks = async (afterId: string, newBlockConfigs: { type: BlockType; content: any }[]) => {
        if (!page) return;
        const startIndex = blocks.findIndex(b => b.id === afterId);
        if (startIndex === -1) return;

        const createdBlocks: Block[] = newBlockConfigs.map((b, i) => ({
            id: crypto.randomUUID(),
            page_id: page.id,
            type: b.type,
            content: b.content,
            position: startIndex + 1 + i,
            created_at: new Date().toISOString()
        }));

        const updatedBlocks = [...blocks];
        updatedBlocks.splice(startIndex + 1, 0, ...createdBlocks);

        const finalBlocks = updatedBlocks.map((b, i) => ({ ...b, position: i }));
        setBlocks(finalBlocks);

        setSaving(true);
        try {
            for (const b of createdBlocks) {
                await api.upsertBlock(b);
            }
            await api.updateBlockPositions(finalBlocks.map(b => ({ id: b.id, position: b.position })));
        } catch (e) {
            console.error(e);
        }
        setSaving(false);
    };

    const applyTemplate = async (templateId: string) => {
        if (!page) return;
        const template = TEMPLATES.find(t => t.id === templateId);
        if (!template) return;

        // Clear existing blocks or append? User probably wants to start fresh for MVP
        if (blocks.length > 0 && !confirm("Clear existing page content to apply template?")) return;

        // Cleanup if confirmed
        if (blocks.length > 0) {
            for (const b of blocks) await api.deleteBlock(b.id);
        }

        const newBlocks: Block[] = template.blocks.map((b, i) => ({
            id: crypto.randomUUID(),
            page_id: page.id,
            type: b.type as BlockType,
            content: b.content,
            position: i,
            created_at: new Date().toISOString()
        }));

        setBlocks(newBlocks);
        for (const b of newBlocks) await api.upsertBlock(b);
        setShowTemplates(false);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = blocks.findIndex((b) => b.id === active.id);
            const newIndex = blocks.findIndex((b) => b.id === over.id);
            const newBlocks = arrayMove(blocks, oldIndex, newIndex).map((b, i) => ({ ...b, position: i }));
            setBlocks(newBlocks);

            // Batch update positions in DB
            setSaving(true);
            try {
                await api.updateBlockPositions(newBlocks.map(b => ({ id: b.id, position: b.position })));
            } catch (e) { console.error(e); }
            setSaving(false);
        }
    };

    const handleThemeUpdate = (updates: Partial<ThemeConfig>) => {
        if (!page) return;
        const updatedPage = { ...page, theme_config: { ...page.theme_config, ...updates } };
        setPage(updatedPage);
        persistPage(updatedPage);
    };


    if (loading) return <div className="p-8 text-center text-zinc-400">Mastering your page...</div>;
    if (!page) return <div className="p-8 text-center text-red-500 font-bold">Page lost in transmission.</div>;

    const accentColor = page.theme_config?.accentColor || '#000';

    return (
        <div className="min-h-screen bg-white pb-96 selection:bg-black selection:text-white">
            {/* Top Bar */}
            <div className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-zinc-50 z-[90] flex items-center justify-between px-6">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center text-white font-bold text-[10px]">A</div>
                    <span className="text-zinc-200 font-light select-none">/</span>
                    <span className="text-xs font-semibold text-zinc-900 truncate max-w-[200px]">{page.title || 'Untitled'}</span>
                    {saving && <div className="w-1 h-1 rounded-full bg-zinc-900 animate-pulse ml-1" />}
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowBranding(!showBranding)}
                        className={`p-2 rounded transition-all ${showBranding ? 'bg-zinc-50 text-zinc-900' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50'}`}
                    >
                        <Settings2 size={16} />
                    </button>

                    <div className="w-px h-6 bg-zinc-50" />

                    <div className="flex items-center gap-2 group cursor-pointer bg-zinc-50 hover:bg-zinc-100 px-3 py-1.5 rounded transition-colors border border-zinc-50">
                        <div className={`w-1 h-1 rounded-full ${page.status === 'sent' ? 'bg-zinc-900' : 'bg-zinc-300'}`} />
                        <select
                            value={page.status}
                            onChange={(e) => {
                                const status = e.target.value as 'draft' | 'sent';
                                const updated = { ...page, status };
                                setPage(updated);
                                persistPage(updated);
                            }}
                            className="bg-transparent text-[10px] font-bold uppercase tracking-wider outline-none cursor-pointer text-zinc-600 pr-1 group-hover:text-zinc-900"
                        >
                            <option value="draft">Private</option>
                            <option value="sent">Released</option>
                        </select>
                    </div>

                    <a
                        href={`/p/${page.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded text-xs font-semibold hover:bg-zinc-800 transition-all shadow-sm active:scale-95"
                    >
                        Share
                        <ArrowUpRight size={14} />
                    </a>
                </div>
            </div>

            {/* Compact Settings Popover */}
            {showBranding && (
                <div className="fixed top-16 right-4 w-72 p-6 bg-white shadow-2xl rounded border border-zinc-100 z-[100] animate-fade-in">
                    <div className="space-y-6">
                        <div>
                            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Client</h4>
                            <input
                                type="text"
                                placeholder="Client Name"
                                value={page.client_name || ''}
                                onChange={(e) => {
                                    const updated = { ...page, client_name: e.target.value };
                                    setPage(updated);
                                    persistPage(updated);
                                }}
                                className="w-full text-xs bg-zinc-50 border border-zinc-50 rounded px-3 py-2 outline-none focus:border-zinc-200"
                            />
                        </div>

                        <div>
                            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Security</h4>
                            <input
                                type="text"
                                placeholder="Access Password"
                                value={page.password || ''}
                                onChange={(e) => {
                                    const updated = { ...page, password: e.target.value };
                                    setPage(updated);
                                    persistPage(updated);
                                }}
                                className="w-full text-xs bg-zinc-50 border border-zinc-50 rounded px-3 py-2 outline-none focus:border-zinc-200"
                            />
                        </div>

                        <div>
                            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Branding</h4>
                            <div className="space-y-4">
                                <div className="flex gap-1.5 flex-wrap">
                                    {['#000', '#2563eb', '#16a34a', '#dc2626', '#d97706'].map(c => (
                                        <button
                                            key={c}
                                            onClick={() => handleThemeUpdate({ accentColor: c })}
                                            className={`w-6 h-6 rounded border ${accentColor === c ? 'ring-2 ring-zinc-900 ring-offset-2' : 'border-zinc-100'}`}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    placeholder="Logo URL"
                                    value={page.theme_config.logoUrl || ''}
                                    onChange={(e) => handleThemeUpdate({ logoUrl: e.target.value })}
                                    className="w-full text-xs bg-zinc-50 border border-zinc-50 rounded px-3 py-2 outline-none focus:border-zinc-200"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Editor Main Content */}
            <div className="max-w-3xl mx-auto pt-32 pb-64 px-8 lg:px-12">
                {/* Visual Header */}
                <div className="mb-16 animate-fade-in">
                    <textarea
                        value={page.title}
                        rows={1}
                        onChange={(e) => {
                            setPage({ ...page, title: e.target.value });
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                        onBlur={() => persistPage(page)}
                        className="text-5xl font-semibold w-full outline-none text-zinc-900 placeholder-zinc-100 bg-transparent tracking-tight leading-tight mb-8 resize-none overflow-hidden"
                        placeholder="Project Title"
                    />
                    <div className="flex items-center gap-8 text-[10px] font-bold text-zinc-300 uppercase tracking-widest pb-8 border-b border-zinc-50">
                        {page.client_name && (
                            <div className="flex flex-col gap-1">
                                <span className="opacity-50">Client</span>
                                <span className="text-zinc-600 tracking-normal">{page.client_name}</span>
                            </div>
                        )}
                        <div className="flex flex-col gap-1">
                            <span className="opacity-50">Status</span>
                            <span className={`tracking-normal ${page.status === 'sent' ? 'text-zinc-900' : 'text-zinc-300'}`}>{page.status}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="opacity-50">Timeline</span>
                            <span className="text-zinc-400 tracking-normal">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                    </div>
                </div>

                {/* Editor Canvas */}
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                    modifiers={[restrictToVerticalAxis]}
                >
                    <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                        <div className="flex flex-col min-h-[50vh]">
                            {blocks.map((block, idx) => (
                                <div key={block.id} className="relative group/line">
                                    <BlockDispatcher
                                        block={block}
                                        allBlocks={blocks}
                                        accentColor={accentColor}
                                        isFocused={focusedBlockId === block.id}
                                        onUpdate={(content) => handleUpdateBlock(block.id, content)}
                                        onDelete={() => handleDeleteBlock(block.id)}
                                        onEnter={() => addBlockAt(idx + 1)}
                                        onArrowUp={(id) => {
                                            const i = blocks.findIndex(b => b.id === id);
                                            if (i > 0) setFocusedBlockId(blocks[i - 1].id);
                                        }}
                                        onArrowDown={(id) => {
                                            const i = blocks.findIndex(b => b.id === id);
                                            if (i < blocks.length - 1) setFocusedBlockId(blocks[i + 1].id);
                                        }}
                                        onConvert={(id, type) => {
                                            const updated = blocks.map(b => b.id === id ? { ...b, type } : b);
                                            setBlocks(updated);
                                            const bSave = updated.find(b => b.id === id);
                                            if (bSave) persistBlock(bSave);
                                        }}
                                        onAddBlocks={handleAddBlocks}
                                    />
                                    {/* Minimal Inline Add Button - Only visible on hover or end of block */}
                                    <div
                                        onClick={() => addBlockAt(idx + 1)}
                                        className="absolute -bottom-2.5 left-0 right-0 h-5 flex items-center justify-center opacity-0 group-hover/line:opacity-100 transition-opacity z-10 cursor-pointer"
                                    >
                                        <div className="w-full h-[1px] bg-zinc-50" />
                                        <div className="absolute bg-white border border-zinc-100 text-zinc-300 hover:text-zinc-600 rounded p-0.5 shadow-sm">
                                            <Plus size={10} />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Click to add at bottom */}
                            <div
                                onClick={() => addBlockAt(blocks.length)}
                                className="flex-1 cursor-text py-12 text-zinc-300 hover:text-zinc-400 transition-colors"
                            >
                                <span className="text-sm">Click here to add more...</span>
                            </div>
                        </div>
                    </SortableContext>
                </DndContext>
            </div>


            {/* Template Sidebar / Drawer */}
            {showTemplates && (
                <>
                    <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm z-[200]" onClick={() => setShowTemplates(false)} />
                    <div className="fixed top-0 right-0 w-[400px] h-full bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.1)] z-[201] p-12 overflow-y-auto animate-in slide-in-from-right duration-500">
                        <div className="flex justify-between items-center mb-12">
                            <h2 className="text-2xl font-bold tracking-tight">Templates</h2>
                            <button onClick={() => setShowTemplates(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors"><X /></button>
                        </div>
                        <div className="space-y-6">
                            {TEMPLATES.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => applyTemplate(t.id)}
                                    className="w-full group text-left p-6 rounded-2xl border border-zinc-100 hover:border-zinc-900 transition-all hover:bg-zinc-900 hover:text-white"
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-lg">{t.name}</span>
                                        <ChevronRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <p className="text-sm text-zinc-400 group-hover:text-zinc-400">{t.desc}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}