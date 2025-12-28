
import React, { useEffect, useRef, useState } from 'react';
import type { Block, BlockType, BlockContent } from '../../types';
import { X, CheckSquare, Square, Image as ImageIcon, AlertCircle, Trash2, Play, Type, Heading as HeadingIcon, List, ListOrdered, Quote as QuoteIcon, Code as CodeIcon, Minus, GripVertical, Link as LinkIcon, TableProperties, CheckCircle, ChevronRight, Sparkles } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Comments } from './Comments';

// --- Auto-Resize Textarea ---
interface TextareaProps {
    value: string;
    onChange: (val: string) => void;
    className?: string;
    placeholder?: string;
    autoFocus?: boolean;
    onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    onBlur?: () => void;
    onPaste?: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
}

const AutoResizeTextarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({
    value,
    onChange,
    className,
    placeholder,
    autoFocus,
    onKeyDown,
    onBlur,
    onPaste
}, ref) => {
    const localRef = useRef<HTMLTextAreaElement>(null);
    const combinedRef = (ref || localRef) as React.MutableRefObject<HTMLTextAreaElement>;

    useEffect(() => {
        if (combinedRef.current) {
            combinedRef.current.style.height = 'auto';
            combinedRef.current.style.height = combinedRef.current.scrollHeight + 'px';
        }
    }, [value, combinedRef]);

    return (
        <textarea
            ref={combinedRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={onBlur}
            onPaste={onPaste}
            className={`w-full bg-transparent resize-none outline-none overflow-hidden ${className}`}
            placeholder={placeholder}
            autoFocus={autoFocus}
        />
    );
});

// --- Slash Menu ---
interface SlashMenuProps {
    onSelect: (type: BlockType) => void;
    onClose: () => void;
    position: { top: number; left: number };
    filter?: string;
}

export const SlashMenu = ({ onSelect, onClose, position, filter = '' }: SlashMenuProps) => {
    const items: { type: BlockType; label: string; icon: React.ReactNode; keywords: string[] }[] = [
        { type: 'text', label: 'Text', icon: <Type size={14} />, keywords: ['text', 'p', 'paragraph'] },
        { type: 'heading', label: 'Heading 1', icon: <HeadingIcon size={14} />, keywords: ['h1', 'heading', 'large'] },
        { type: 'checklist', label: 'Checklist', icon: <CheckSquare size={14} />, keywords: ['todo', 'check', 'task'] },
        { type: 'approval', label: 'Approval', icon: <CheckCircle size={14} />, keywords: ['approve', 'sign', 'accept'] },
        { type: 'cta-button', label: 'Button', icon: <LinkIcon size={14} />, keywords: ['button', 'cta', 'link'] },
        { type: 'image', label: 'Image', icon: <ImageIcon size={14} />, keywords: ['image', 'photo', 'picture'] },
        { type: 'toc', label: 'Contents', icon: <TableProperties size={14} />, keywords: ['toc', 'menu', 'index'] },
        { type: 'bulleted-list', label: 'Bulleted List', icon: <List size={14} />, keywords: ['list', 'bullet', 'ul'] },
        { type: 'numbered-list', label: 'Numbered List', icon: <ListOrdered size={14} />, keywords: ['list', 'numbered', 'ol'] },
        { type: 'video', label: 'Video', icon: <Play size={14} />, keywords: ['video', 'youtube', 'vimeo', 'embed'] },
        { type: 'quote', label: 'Quote', icon: <QuoteIcon size={14} />, keywords: ['quote', 'block', 'cite'] },
        { type: 'callout', label: 'Callout', icon: <AlertCircle size={14} />, keywords: ['callout', 'info', 'alert', 'notice'] },
        { type: 'code', label: 'Code', icon: <CodeIcon size={14} />, keywords: ['code', 'pre', 'source'] },
        { type: 'hero', label: 'Hero Section', icon: <Sparkles size={14} />, keywords: ['hero', 'banner', 'header'] },
        { type: 'accordion', label: 'Accordion', icon: <ChevronRight size={14} />, keywords: ['faq', 'collapse', 'accordion'] },
        { type: 'divider', label: 'Divider', icon: <Minus size={14} />, keywords: ['divider', 'hr', 'line'] },
    ];

    const filteredItems = items.filter(item =>
        item.label.toLowerCase().includes(filter.toLowerCase()) ||
        item.keywords?.some(k => k.includes(filter.toLowerCase()))
    );

    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        setSelectedIndex(0);
    }, [filter]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (filteredItems.length === 0) return;
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % filteredItems.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                onSelect(filteredItems[selectedIndex].type);
            } else if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIndex, filteredItems, onSelect, onClose]);

    if (filteredItems.length === 0) return null;

    return (
        <div
            className="fixed z-[100] bg-white shadow-xl rounded-lg border border-zinc-200 w-56 overflow-hidden"
            style={{ top: position.top, left: position.left }}
        >
            <div className="px-3 py-1.5 border-b border-zinc-100 bg-zinc-50 flex justify-between items-center">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Blocks</span>
                {filter && <span className="text-[9px] bg-zinc-200 text-zinc-600 px-1 py-0.5 rounded">/{filter}</span>}
            </div>
            <div className="max-h-64 overflow-y-auto py-1">
                {filteredItems.map((item, idx) => (
                    <button
                        key={item.type}
                        onClick={() => onSelect(item.type)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-left transition-colors ${idx === selectedIndex ? 'bg-zinc-100 grayscale-0' : 'hover:bg-zinc-50 grayscale'}`}
                    >
                        <div className={`w-6 h-6 flex items-center justify-center rounded border ${idx === selectedIndex ? 'bg-white border-zinc-300 text-zinc-900 shadow-sm' : 'bg-white border-zinc-100 text-zinc-400'}`}>{item.icon}</div>
                        <span className="text-xs font-medium text-zinc-700">{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

// --- Block Container ---

interface BlockProps {
    block: Block;
    readOnly?: boolean;
    onUpdate: (content: BlockContent) => void;
    onDelete: () => void;
    onEnter: (id: string) => void;
    onArrowUp: (id: string, caretPos: number) => void;
    onArrowDown: (id: string, caretPos: number) => void;
    onConvert: (id: string, newType: BlockType) => void;
    onAddBlocks?: (id: string, newBlocks: { type: BlockType; content: BlockContent }[]) => void;
    isFocused?: boolean;
    accentColor?: string;
    allBlocks?: Block[]; // Needed for TOC
}

const BaseBlockContainer = ({ block, children, onDelete, readOnly }: { block: Block, children: React.ReactNode, onDelete: () => void, readOnly?: boolean }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
        zIndex: isDragging ? 50 : 'auto',
    };

    return (
        <div ref={setNodeRef} style={style} className="relative group/block w-full">
            {!readOnly && (
                <div className="absolute -left-12 top-0.5 opacity-0 group-hover/block:opacity-100 transition-opacity flex items-center gap-0.5 z-20">
                    <div {...attributes} {...listeners} className="p-1 hover:bg-zinc-100 rounded text-zinc-300 cursor-grab active:cursor-grabbing">
                        <GripVertical size={14} />
                    </div>
                </div>
            )}
            {children}
            {!readOnly && (
                <button
                    onClick={onDelete}
                    className="absolute -right-8 top-1 opacity-0 group-hover/block:opacity-100 transition-opacity p-1.5 text-zinc-300 hover:text-red-400 rounded"
                >
                    <Trash2 size={12} />
                </button>
            )}
        </div>
    );
};

// --- Heading ---
export const HeadingBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, onArrowUp, onArrowDown, isFocused, accentColor } = props;
    const level = block.content.level || 1;
    const LevelTag = `h${level}` as 'h1' | 'h2' | 'h3';
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);

    if (readOnly) {
        return (
            <LevelTag
                id={block.id}
                className={`font-bold mb-1.5 mt-6 tracking-tight text-zinc-900`}
                style={{ color: level === 1 && accentColor ? accentColor : undefined }}
            >
                {block.content.text}
            </LevelTag>
        );
    }

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <AutoResizeTextarea
                ref={textareaRef}
                value={block.content.text || ''}
                onChange={(text) => onUpdate({ ...block.content, text })}
                className={`placeholder-zinc-200 font-bold mb-1.5 mt-6 tracking-tight text-zinc-900`}
                placeholder={`Heading ${level}`}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); onEnter(block.id); }
                    else if (e.key === 'ArrowUp') onArrowUp(block.id, e.currentTarget.selectionStart);
                    else if (e.key === 'ArrowDown') onArrowDown(block.id, e.currentTarget.selectionStart);
                    else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); }
                }}
            />
        </BaseBlockContainer>
    );
};

// --- Text ---
export const TextBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, onArrowUp, onArrowDown, onConvert, isFocused } = props;
    const [showSlash, setShowSlash] = useState(false);
    const [slashQuery, setSlashQuery] = useState('');
    const [slashPos, setSlashPos] = useState({ top: 0, left: 0 });
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);

    const handleTextChange = (text: string) => {
        if (text === '# ') return onConvert(block.id, 'heading');
        if (text === '## ') { onUpdate({ ...block.content, level: 2 }); return onConvert(block.id, 'heading'); }
        if (text === '- ') return onConvert(block.id, 'bulleted-list');
        if (text === '1. ') return onConvert(block.id, 'numbered-list');
        if (text === '[] ') return onConvert(block.id, 'checklist');
        if (text === '> ') return onConvert(block.id, 'quote');
        if (text === '```') return onConvert(block.id, 'code');
        if (text === '---') return onConvert(block.id, 'divider');

        if (text.includes('/')) {
            const parts = text.split('/');
            const lastPart = parts[parts.length - 1];
            const slashIndex = text.lastIndexOf('/');
            const beforeSlash = text.substring(0, slashIndex);

            if (beforeSlash === '' || beforeSlash.endsWith(' ') || beforeSlash.endsWith('\n')) {
                const rect = textareaRef.current?.getBoundingClientRect();
                if (rect) {
                    setSlashPos({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
                    setShowSlash(true);
                    setSlashQuery(lastPart);
                }
            } else {
                setShowSlash(false);
            }
        } else {
            setShowSlash(false);
        }
        onUpdate({ ...block.content, text });
    };

    const handleSelectBlockType = (type: BlockType) => {
        const text = block.content.text || '';
        const slashIndex = text.lastIndexOf('/');
        const newText = text.substring(0, slashIndex);
        onUpdate({ ...block.content, text: newText });
        onConvert(block.id, type);
        setShowSlash(false);
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
        const pastedData = e.clipboardData.getData('text');
        if (!pastedData) return;

        // Smart Link: If text is selected and a URL is pasted, wrap it in markdown link
        const start = e.currentTarget.selectionStart;
        const end = e.currentTarget.selectionEnd;
        const isUrl = pastedData.match(/^https?:\/\/[^\s/$.?#].[^\s]*$/i);

        if (start !== end && isUrl) {
            e.preventDefault();
            const currentText = block.content.text || '';
            const selectedText = currentText.substring(start, end);
            const newText = currentText.substring(0, start) + `[${selectedText}](${pastedData})` + currentText.substring(end);
            onUpdate({ ...block.content, text: newText });
            return;
        }

        const rawLines = pastedData.split(/\r?\n/);
        const lines = rawLines.filter(l => l.trim() !== '' || rawLines.length === 1);
        if (lines.length === 0) return;

        // Pattern detection
        const getBlockConfig = (line: string): { type: BlockType; content: BlockContent } => {
            const trimmed = line.trim();
            if (trimmed.startsWith('# ')) return { type: 'heading', content: { text: line.replace('# ', ''), level: 1 } };
            if (trimmed.startsWith('## ')) return { type: 'heading', content: { text: line.replace('## ', ''), level: 2 } };
            if (trimmed.startsWith('- ')) return { type: 'bulleted-list', content: { text: line.replace('- ', '') } };
            if (trimmed.startsWith('1. ')) return { type: 'numbered-list', content: { text: line.replace(/^\d+\.\s/, '') } };
            if (trimmed.startsWith('[] ')) return { type: 'checklist', content: { text: line.replace('[] ', ''), checked: false } };
            if (trimmed.startsWith('> ')) return { type: 'quote', content: { text: line.replace('> ', '') } };
            if (trimmed.match(/\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i)) return { type: 'image', content: { src: trimmed } };
            if (trimmed.match(/(youtube\.com|youtu\.be|vimeo\.com)/i)) return { type: 'video', content: { src: trimmed } };
            if (trimmed.match(/(loom\.com\/share)/i)) return { type: 'video', content: { src: trimmed } };
            if (trimmed.match(/(figma\.com\/file|figma\.com\/design)/i)) return { type: 'video', content: { src: trimmed } };
            return { type: 'text', content: { text: line } };
        };

        if (lines.length === 1) {
            const config = getBlockConfig(lines[0]);
            if (config.type !== 'text') {
                e.preventDefault();
                onUpdate(config.content);
                onConvert(block.id, config.type);
                return;
            }
            return; // Normal paste
        }

        // Multi-line paste
        e.preventDefault();
        const configs = lines.map(getBlockConfig);

        // Update first block
        onUpdate(configs[0].content);
        if (configs[0].type !== 'text') onConvert(block.id, configs[0].type);
    };

    if (readOnly) return <p className="mb-2 text-base leading-relaxed text-zinc-700 whitespace-pre-wrap">{block.content.text}</p>;

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <AutoResizeTextarea
                ref={textareaRef}
                value={block.content.text || ''}
                onChange={handleTextChange}
                onPaste={handlePaste}
                className="text-base leading-relaxed text-zinc-800 placeholder-zinc-100 min-h-[1.5rem]"
                placeholder="Type '/' for menu..."
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !showSlash) { e.preventDefault(); onEnter(block.id); }
                    else if (e.key === 'ArrowUp') onArrowUp(block.id, e.currentTarget.selectionStart);
                    else if (e.key === 'ArrowDown') onArrowDown(block.id, e.currentTarget.selectionStart);
                    else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); }
                }}
            />
            {showSlash && (
                <SlashMenu
                    position={slashPos}
                    filter={slashQuery}
                    onSelect={handleSelectBlockType}
                    onClose={() => setShowSlash(false)}
                />
            )}
        </BaseBlockContainer>
    );
};

// --- TOC ---
export const TOCBlock = (props: BlockProps) => {
    const { block, readOnly, onDelete, allBlocks = [], accentColor } = props;
    const headings = allBlocks.filter(b => b.type === 'heading');

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="bg-zinc-50 rounded-xl p-8 my-12 border border-zinc-100">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-6">Table of Contents</h3>
                <div className="space-y-3">
                    {headings.length > 0 ? headings.map(h => {
                        const level = h.content.level || 1;
                        return (
                            <a
                                key={h.id}
                                href={`#${h.id}`}
                                className="block text-sm font-medium text-zinc-600 hover:underline transition-colors decoration-2 underline-offset-4"
                                style={{ paddingLeft: level > 1 ? (level - 1) * 20 : 0, color: accentColor }}
                            >
                                {h.content.text || '(Empty Heading)'}
                            </a>
                        );
                    }) : (
                        <div className="text-sm italic text-zinc-300">Add some headings to see the map.</div>
                    )}
                </div>
            </div>
        </BaseBlockContainer>
    );
};

// --- CTA Button ---
export const ButtonBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, accentColor } = props;

    if (readOnly) {
        return (
            <div className="my-12 text-center">
                <a
                    href={block.content.url || '#'}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center justify-center px-10 py-5 rounded-full text-white font-bold text-lg shadow-xl hover:scale-105 transition-transform"
                    style={{ backgroundColor: accentColor || '#000' }}
                >
                    {block.content.text || 'Click here'}
                </a>
            </div>
        );
    }

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="my-12 p-8 bg-zinc-50 border border-zinc-200 rounded-2xl flex flex-col gap-4 items-center">
                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Button Preview</div>
                <div
                    className="px-8 py-4 rounded-full text-white font-bold opacity-50 cursor-not-allowed"
                    style={{ backgroundColor: accentColor || '#000' }}
                >
                    {block.content.text || 'Your Button'}
                </div>
                <div className="w-full flex gap-4 max-w-md">
                    <input
                        type="text"
                        value={block.content.text || ''}
                        onChange={(e) => onUpdate({ ...block.content, text: e.target.value })}
                        className="flex-1 bg-white border border-zinc-200 rounded-lg px-4 py-2 text-sm"
                        placeholder="Button Label..."
                    />
                    <input
                        type="text"
                        value={block.content.url || ''}
                        onChange={(e) => onUpdate({ ...block.content, url: e.target.value })}
                        className="flex-1 bg-white border border-zinc-200 rounded-lg px-4 py-2 text-sm"
                        placeholder="URL (https://...)"
                    />
                </div>
            </div>
        </BaseBlockContainer>
    );
};

// --- The rest of the blocks (keeping them but base-contained) ---

export const BulletedListBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, isFocused } = props;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="flex gap-3 items-start group relative">
                <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-zinc-400 flex-shrink-0" />
                <AutoResizeTextarea ref={textareaRef} value={block.content.text || ''} onChange={(text) => onUpdate({ ...block.content, text })}
                    className="text-lg leading-relaxed text-zinc-700 placeholder-zinc-300" placeholder="List item"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(block.id); } else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); } }}
                />
            </div>
        </BaseBlockContainer>
    );
};

export const NumberedListBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, isFocused } = props;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="flex gap-3 items-start group relative">
                <div className="mt-1 text-lg font-medium text-zinc-400 tabular-nums flex-shrink-0 min-w-[1.2rem] text-right">{(block.position || 0) + 1}.</div>
                <AutoResizeTextarea ref={textareaRef} value={block.content.text || ''} onChange={(text) => onUpdate({ ...block.content, text })}
                    className="text-lg leading-relaxed text-zinc-700 placeholder-zinc-300" placeholder="List item"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(block.id); } else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); } }}
                />
            </div>
        </BaseBlockContainer>
    );
};

export const QuoteBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, isFocused, accentColor } = props;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="border-l-4 pl-6 my-8" style={{ borderColor: accentColor || '#e4e4e7' }}>
                <AutoResizeTextarea ref={textareaRef} value={block.content.text || ''} onChange={(text) => onUpdate({ ...block.content, text })}
                    className="text-2xl italic leading-relaxed text-zinc-600 placeholder-zinc-300 tracking-tight" placeholder="Brilliant quote here..."
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(block.id); } else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); } }}
                />
            </div>
        </BaseBlockContainer>
    );
};

export const CodeBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, isFocused } = props;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="bg-zinc-950 rounded-xl p-8 my-8 font-mono text-sm text-zinc-300 shadow-2xl overflow-x-auto ring-1 ring-white/10">
                <div className="flex justify-between items-center mb-6 text-[10px] text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-4">
                    <span>Engine Room</span>
                    <select disabled={readOnly} value={block.content.language || 'typescript'} onChange={(e) => onUpdate({ ...block.content, language: e.target.value })}
                        className="bg-transparent outline-none hover:text-white"
                    >
                        <option value="javascript">Javascript</option><option value="typescript">Typescript</option><option value="python">Python</option><option value="html">HTML</option>
                    </select>
                </div>
                <AutoResizeTextarea ref={textareaRef} value={block.content.text || ''} onChange={(text) => onUpdate({ ...block.content, text })} className="text-zinc-300 font-mono" placeholder="// Writing code..." />
            </div>
        </BaseBlockContainer>
    );
};

export const VideoBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete } = props;
    const getEmbedUrl = (url: string) => {
        if (url.includes('youtube.com') || url.includes('youtu.be')) {
            const id = url.split('v=')[1] || url.split('/').pop()?.split('?')[0];
            return `https://www.youtube.com/embed/${id}`;
        }
        if (url.includes('vimeo.com')) { const id = url.split('/').pop()?.split('?')[0]; return `https://player.vimeo.com/video/${id}`; }
        if (url.includes('loom.com/share')) { const id = url.split('/').pop()?.split('?')[0]; return `https://www.loom.com/embed/${id}`; }
        if (url.includes('figma.com')) { return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`; }
        return null;
    };
    const embedUrl = block.content.src ? getEmbedUrl(block.content.src) : null;
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            {embedUrl ? (
                <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-2xl my-8 ring-1 ring-black/5 relative">
                    <iframe src={embedUrl} className="w-full h-full" allowFullScreen title="Video" />
                    {!readOnly && <button onClick={() => onUpdate({ ...block.content, src: '' })} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-lg hover:bg-black/70 z-10"><X size={16} /></button>}
                </div>
            ) : !readOnly ? (
                <div className="p-16 bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center text-zinc-400 gap-4 my-8">
                    <Play size={40} className="text-zinc-300" />
                    <input type="text" placeholder="YouTube URL..." className="bg-white border border-zinc-200 rounded-lg px-4 py-2 outline-none focus:border-zinc-900 w-64 text-sm"
                        onKeyDown={(e) => { if (e.key === 'Enter') onUpdate({ ...block.content, src: e.currentTarget.value }); }} />
                </div>
            ) : null}
        </BaseBlockContainer>
    );
};

const CheckSquareBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, isFocused, accentColor } = props;
    const isChecked = block.content.checked;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="flex gap-3 items-start group relative mb-1">
                <button disabled={readOnly} onClick={() => onUpdate({ ...block.content, checked: !isChecked })} className={`mt-1.5 flex-shrink-0 transition-colors ${isChecked ? 'text-zinc-300' : 'text-zinc-400 hover:text-zinc-600'}`}>
                    {isChecked ? <CheckSquare size={20} style={{ color: accentColor }} /> : <Square size={20} />}
                </button>
                <AutoResizeTextarea ref={textareaRef} value={block.content.text || ''} onChange={(text) => onUpdate({ ...block.content, text })}
                    className={`text-lg leading-relaxed ${isChecked ? 'line-through text-zinc-400 opacity-50' : 'text-zinc-700'}`} placeholder="To-do item"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(block.id); } else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); } }}
                />
            </div>
        </BaseBlockContainer>
    );
};

const DividerBlock = (props: BlockProps) => (
    <BaseBlockContainer block={props.block} onDelete={props.onDelete} readOnly={props.readOnly}>
        <div className="py-12"><hr className="border-t-2 border-zinc-100" /></div>
    </BaseBlockContainer>
);

const CalloutBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, onEnter, isFocused, accentColor } = props;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);
    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="p-8 bg-zinc-50 border border-zinc-100 rounded-2xl flex gap-6 my-12" style={{ borderLeft: accentColor ? `4px solid ${accentColor}` : undefined }}>
                <AlertCircle className="text-zinc-300 flex-shrink-0 mt-1" size={32} />
                <div className="flex-1 italic text-lg text-zinc-600">
                    <AutoResizeTextarea ref={textareaRef} value={block.content.text || ''} onChange={(text) => onUpdate({ ...block.content, text })}
                        className="bg-transparent leading-relaxed" placeholder="Key takeaway..."
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(block.id); } else if (e.key === 'Backspace' && block.content.text === '') { e.preventDefault(); onDelete(); } }} />
                </div>
            </div>
        </BaseBlockContainer>
    );
};

const HeroBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, isFocused, accentColor } = props;
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="py-24 text-center px-4">
                <AutoResizeTextarea
                    ref={textareaRef}
                    value={block.content.text || ''}
                    onChange={(text) => onUpdate({ ...block.content, text })}
                    className="text-6xl font-black text-zinc-900 tracking-tight leading-[0.9] text-center mb-6"
                    placeholder="Grand Headline"
                />
                <div className="w-24 h-1 mx-auto rounded-full mb-12 opacity-50" style={{ backgroundColor: accentColor }} />
            </div>
        </BaseBlockContainer>
    );
};

const AccordionBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, isFocused } = props;
    const [isOpen, setIsOpen] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => { if (isFocused && textareaRef.current) textareaRef.current.focus(); }, [isFocused]);

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="border border-zinc-100 rounded-xl overflow-hidden mb-2 bg-white flex flex-col">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 transition-colors text-left group"
                >
                    <div className="flex items-center gap-3">
                        <div className={`transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}>
                            <ChevronRight size={16} className="text-zinc-400" />
                        </div>
                        <AutoResizeTextarea
                            ref={textareaRef}
                            value={block.content.text || ''}
                            onChange={(text) => onUpdate({ ...block.content, text })}
                            className="font-bold text-sm text-zinc-800"
                            placeholder="Question / Section Title"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { e.preventDefault(); setIsOpen(true); }
                            }}
                        />
                    </div>
                </button>
                {(isOpen || readOnly) && (
                    <div className="px-11 pb-6 pt-0">
                        <AutoResizeTextarea
                            value={block.content.url || ''} // Using url field for body text in this MVP
                            onChange={(val) => onUpdate({ ...block.content, url: val })}
                            className="text-sm leading-relaxed text-zinc-600"
                            placeholder="Detailed explanation..."
                        />
                    </div>
                )}
            </div>
        </BaseBlockContainer>
    );
};

const ImageBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete } = props;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            onUpdate({ ...block.content, src: reader.result as string });
        };
        reader.readAsDataURL(file);
    };

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className="my-8">
                {block.content.src ? (
                    <div className="group/img relative rounded-xl overflow-hidden shadow-lg border border-zinc-100">
                        <img src={block.content.src} alt="Block" className="w-full h-auto" />
                        {!readOnly && <button onClick={() => onUpdate({ ...block.content, src: '' })} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-lg opacity-0 group-hover/img:opacity-100 transition-opacity"><X size={16} /></button>}
                    </div>
                ) : !readOnly ? (
                    <div className="p-12 bg-zinc-50 border border-dashed border-zinc-200 rounded-xl flex flex-col items-center justify-center text-zinc-400 gap-4">
                        <ImageIcon size={32} className="text-zinc-200" />
                        <div className="flex flex-col items-center gap-2">
                            <input
                                type="text"
                                placeholder="Paste image link..."
                                className="bg-white border border-zinc-200 rounded-lg px-4 py-2 outline-none focus:border-zinc-400 w-64 text-xs"
                                onKeyDown={(e) => { if (e.key === 'Enter') onUpdate({ ...block.content, src: e.currentTarget.value }); }}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase tracking-widest"
                            >
                                Or Select File
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                        </div>
                    </div>
                ) : null}
            </div>
        </BaseBlockContainer>
    );
};

const ApprovalBlock = (props: BlockProps) => {
    const { block, readOnly, onUpdate, onDelete, accentColor } = props;
    const isApproved = !!block.content.approved_at;

    return (
        <BaseBlockContainer block={block} onDelete={onDelete} readOnly={readOnly}>
            <div className={`my-8 p-6 rounded-xl border ${isApproved ? 'bg-green-50/50 border-green-100' : 'bg-zinc-50 border-zinc-100'} flex items-center justify-between text-left transition-all`}>
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isApproved ? 'bg-green-500 text-white' : 'bg-zinc-200 text-zinc-400'}`}>
                        <CheckCircle size={20} />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-zinc-900">{isApproved ? 'Approved by Client' : 'Section Approval'}</h3>
                        <p className="text-[10px] text-zinc-500 mt-0.5">
                            {isApproved
                                ? `Signed by ${block.content.approved_by} on ${new Date(block.content.approved_at!).toLocaleDateString()}.`
                                : 'Formal sign-off required for this deliverable.'}
                        </p>
                    </div>
                </div>
                {!isApproved && (
                    <button
                        onClick={() => {
                            if (!readOnly) return;
                            const name = prompt("Enter your name to sign off:");
                            if (name) {
                                onUpdate({
                                    ...block.content,
                                    approved_by: name,
                                    approved_at: new Date().toISOString()
                                });
                            }
                        }}
                        className={`px-4 py-2 rounded-lg text-xs font-bold text-white shadow-md transition-all active:scale-95 ${readOnly ? 'cursor-pointer' : 'cursor-default opacity-50'}`}
                        style={{ backgroundColor: accentColor || '#000' }}
                    >
                        Approve
                    </button>
                )}
            </div>
        </BaseBlockContainer>
    );
};

export const BlockDispatcher = (props: BlockProps) => {
    const { block } = props;

    const renderBlock = () => {
        switch (block.type) {
            case 'heading': return <HeadingBlock {...props} />;
            case 'text': return <TextBlock {...props} />;
            case 'checklist': return <CheckSquareBlock {...props} />;
            case 'bulleted-list': return <BulletedListBlock {...props} />;
            case 'numbered-list': return <NumberedListBlock {...props} />;
            case 'quote': return <QuoteBlock {...props} />;
            case 'code': return <CodeBlock {...props} />;
            case 'callout': return <CalloutBlock {...props} />;
            case 'video': return <VideoBlock {...props} />;
            case 'divider': return <DividerBlock {...props} />;
            case 'image': return <ImageBlock {...props} />;
            case 'toc': return <TOCBlock {...props} />;
            case 'cta-button': return <ButtonBlock {...props} />;
            case 'approval': return <ApprovalBlock {...props} />;
            case 'hero': return <HeroBlock {...props} />;
            case 'accordion': return <AccordionBlock {...props} />;
            default: return <div className="text-zinc-400 py-2">Block type '{block.type}' not supported.</div>;
        }
    };

    return (
        <div className="relative group/block-wrapper">
            {renderBlock()}
            <div className="absolute top-0 -right-8 h-full flex items-start pt-1.5 opacity-0 group-hover/block-wrapper:opacity-100 transition-opacity">
                <Comments
                    pageId={block.page_id}
                    blockId={block.id}
                    readOnly={props.readOnly}
                />
            </div>
        </div>
    );
};

