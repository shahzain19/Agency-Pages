
import { supabase } from './supabase';
import type { Page, Block, Comment } from '../types';

export const api = {
    // Pages
    async getPages() {
        const { data, error } = await supabase
            .from('pages')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data as Page[];
    },

    async getPage(id: string) {
        const { data, error } = await supabase
            .from('pages')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as Page;
    },

    async getPageBySlug(slug: string) {
        const { data, error } = await supabase
            .from('pages')
            .select('*')
            .eq('slug', slug)
            .single();

        if (error) throw error;

        // Analytics: Increment view count on fetch
        if (data) {
            await this.incrementPageView(data.id);
        }

        return data as Page;
    },

    async incrementPageView(pageId: string) {
        try {
            // Fetch current view count
            const { data } = await supabase.from('pages').select('view_count').eq('id', pageId).single();
            const currentViews = data?.view_count || 0;

            await supabase
                .from('pages')
                .update({
                    view_count: currentViews + 1,
                    last_viewed_at: new Date().toISOString()
                })
                .eq('id', pageId);
        } catch (e) {
            console.error("View tracking error:", e);
        }
    },

    async createPage(title: string, client: string) {
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substr(2, 5);
        const user = (await supabase.auth.getUser()).data.user;

        if (!user) throw new Error("Not authenticated");

        const { data, error } = await supabase
            .from('pages')
            .insert({
                title,
                client_name: client,
                slug,
                user_id: user.id,
                status: 'draft',
                view_count: 0
            })
            .select()
            .single();

        if (error) throw error;
        return data as Page;
    },

    async updatePage(id: string, updates: Partial<Page>) {
        const { data, error } = await supabase
            .from('pages')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as Page;
    },

    async updateBlockPositions(updates: { id: string, position: number }[]) {
        const { data, error } = await supabase
            .from('blocks')
            .upsert(updates)
            .select();

        if (error) throw error;
        return data;
    },

    // Blocks
    async getBlocks(pageId: string) {
        const { data, error } = await supabase
            .from('blocks')
            .select('*')
            .eq('page_id', pageId)
            .order('position', { ascending: true });

        if (error) throw error;
        return data as Block[];
    },

    async upsertBlock(block: Block) {
        const { data, error } = await supabase
            .from('blocks')
            .upsert(block)
            .select()
            .single();

        if (error) throw error;
        return data as Block;
    },

    async deleteBlock(blockId: string) {
        const { error } = await supabase
            .from('blocks')
            .delete()
            .eq('id', blockId);

        if (error) throw error;
    },

    // Comments
    async getComments(pageId: string) {
        const { data, error } = await supabase
            .from('comments')
            .select('*')
            .eq('page_id', pageId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data as Comment[];
    },

    async createComment(comment: Omit<Comment, 'id' | 'created_at'>) {
        const { data, error } = await supabase
            .from('comments')
            .insert(comment)
            .select()
            .single();

        if (error) throw error;
        return data as Comment;
    },

    async deleteComment(id: string) {
        const { error } = await supabase
            .from('comments')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
};
