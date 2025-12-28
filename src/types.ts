export type BlockType = 'heading' | 'text' | 'image' | 'callout' | 'checklist' | 'divider' | 'code' | 'quote' | 'bulleted-list' | 'numbered-list' | 'video' | 'toc' | 'cta-button' | 'column' | 'approval' | 'accordion' | 'hero';

export interface BlockContent {
    text?: string;
    checked?: boolean;
    src?: string;
    language?: string;
    level?: number;
    url?: string; // for buttons/approvals
    approved_by?: string; // for approval blocks
    approved_at?: string;
}

export interface Block {
    id: string;
    page_id: string;
    type: BlockType;
    content: BlockContent;
    position: number;
    created_at: string;
}

export interface Comment {
    id: string;
    block_id: string;
    page_id: string;
    user_name: string;
    user_email: string;
    content: string;
    created_at: string;
}

export interface ThemeConfig {
    accentColor: string;
    font: 'serif' | 'sans';
    logoUrl?: string;
    footerText?: string;
}

export interface Page {
    id: string;
    user_id: string;
    title: string;
    client_name: string;
    status: 'draft' | 'sent';
    slug: string;
    theme_config: ThemeConfig;
    password?: string; // plain for simplicity in this version, usually hashed
    expires_at?: string;
    view_count: number;
    last_viewed_at?: string;
    created_at: string;
    blocks?: Block[];
}
