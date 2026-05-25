import { createClient } from '@supabase/supabase-js';
import { STARTER_PROJECTS, STARTER_BLOGS } from './starterData';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('placeholder') && supabaseUrl.length > 0);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder-project-id.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

const STORAGE_PREFIX = 'kedre_tech_';

export function getLocalData<T>(key: string, defaultData: T[]): T[] {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    if (!item) {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(item);
  } catch (err) {
    console.error(`Error reading key: ${key}`, err);
    return defaultData;
  }
}

export function saveLocalData<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error writing key: ${key}`, err);
  }
}

// Global Simulated Engine CRUDs
export const dbSim = {
  get: async (table: string, defaults: any[] = []): Promise<any[]> => {
    if (isSupabaseConfigured) {
      try {
        // Query database table
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .order('id', { ascending: false }); // order by id or fetch everything

        if (!error && data) {
          // Map snake_case database schema values back into react project camelCase properties if needed
          return data.map((item: any) => {
            const mapped: any = { ...item };
            
            // Map common properties
            if (item.featured_image !== undefined) mapped.featuredImage = item.featured_image;
            if (item.read_time !== undefined) mapped.readTime = item.read_time;
            if (item.created_at !== undefined) mapped.createdAt = item.created_at;
            if (item.updated_at !== undefined) mapped.updatedAt = item.updated_at;
            if (item.likes_count !== undefined) mapped.likesCount = item.likes_count;
            if (item.comments_count !== undefined) mapped.commentsCount = item.comments_count;
            if (item.author_name !== undefined) mapped.authorName = item.author_name;
            if (item.author_avatar !== undefined) mapped.authorAvatar = item.author_avatar;
            if (item.views_count !== undefined) mapped.viewsCount = item.views_count;
            if (item.demo_url !== undefined) mapped.demoUrl = item.demo_url;
            if (item.client_name !== undefined) mapped.clientName = item.client_name;
            if (item.client_feedback !== undefined) mapped.clientFeedback = item.client_feedback;
            if (item.user_email !== undefined) mapped.userEmail = item.user_email;
            if (item.display_name !== undefined) mapped.displayName = item.display_name;

            return mapped;
          });
        }
        console.warn(`Supabase ${table} query failed/empty, using local fallback.`, error);
      } catch (err) {
        console.warn(`Supabase ${table} offline fetch failed, using local:`, err);
      }
    }
    return getLocalData(table, defaults);
  },
  
  insert: async (table: string, payload: any, defaults: any[] = []): Promise<any> => {
    if (isSupabaseConfigured) {
      try {
        // Prepare snake_case payload for database insert
        const dbPayload: any = { ...payload };
        
        if (payload.featuredImage !== undefined) {
          dbPayload.featured_image = payload.featuredImage;
          delete dbPayload.featuredImage;
        }
        if (payload.readTime !== undefined) {
          dbPayload.read_time = payload.readTime;
          delete dbPayload.readTime;
        }
        if (payload.createdAt !== undefined) {
          dbPayload.created_at = payload.createdAt;
          delete dbPayload.createdAt;
        }
        if (payload.updatedAt !== undefined) {
          dbPayload.updated_at = payload.updatedAt;
          delete dbPayload.updatedAt;
        }
        if (payload.likesCount !== undefined) {
          dbPayload.likes_count = payload.likesCount;
          delete dbPayload.likesCount;
        }
        if (payload.commentsCount !== undefined) {
          dbPayload.comments_count = payload.commentsCount;
          delete dbPayload.commentsCount;
        }
        if (payload.authorName !== undefined) {
          dbPayload.author_name = payload.authorName;
          delete dbPayload.authorName;
        }
        if (payload.authorAvatar !== undefined) {
          dbPayload.author_avatar = payload.authorAvatar;
          delete dbPayload.authorAvatar;
        }
        if (payload.viewsCount !== undefined) {
          dbPayload.views_count = payload.viewsCount;
          delete dbPayload.viewsCount;
        }
        if (payload.demoUrl !== undefined) {
          dbPayload.demo_url = payload.demoUrl;
          delete dbPayload.demoUrl;
        }
        if (payload.clientName !== undefined) {
          dbPayload.client_name = payload.clientName;
          delete dbPayload.clientName;
        }
        if (payload.clientFeedback !== undefined) {
          dbPayload.client_feedback = payload.clientFeedback;
          delete dbPayload.clientFeedback;
        }
        if (payload.userEmail !== undefined) {
          dbPayload.user_email = payload.userEmail;
          delete dbPayload.userEmail;
        }
        if (payload.displayName !== undefined) {
          dbPayload.display_name = payload.displayName;
          delete dbPayload.displayName;
        }

        const { data, error } = await supabase.from(table).insert([dbPayload]).select();
        if (!error && data) return data[0];
        console.warn(`Supabase ${table} insert failed, writing locally.`, error);
      } catch (err) {
        console.warn(`Supabase ${table} offline insert failed:`, err);
      }
    }
    const local = getLocalData(table, defaults);
    local.unshift(payload);
    saveLocalData(table, local);
    return payload;
  },

  update: async (table: string, id: string, payload: any, defaults: any[] = []): Promise<any> => {
    if (isSupabaseConfigured) {
      try {
        const dbPayload: any = { ...payload };
        
        if (payload.featuredImage !== undefined) {
          dbPayload.featured_image = payload.featuredImage;
          delete dbPayload.featuredImage;
        }
        if (payload.readTime !== undefined) {
          dbPayload.read_time = payload.readTime;
          delete dbPayload.readTime;
        }
        if (payload.createdAt !== undefined) {
          dbPayload.created_at = payload.createdAt;
          delete dbPayload.createdAt;
        }
        if (payload.updatedAt !== undefined) {
          dbPayload.updated_at = payload.updatedAt;
          delete dbPayload.updatedAt;
        }
        if (payload.likesCount !== undefined) {
          dbPayload.likes_count = payload.likesCount;
          delete dbPayload.likesCount;
        }
        if (payload.commentsCount !== undefined) {
          dbPayload.comments_count = payload.commentsCount;
          delete dbPayload.commentsCount;
        }
        if (payload.authorName !== undefined) {
          dbPayload.author_name = payload.authorName;
          delete dbPayload.authorName;
        }
        if (payload.authorAvatar !== undefined) {
          dbPayload.author_avatar = payload.authorAvatar;
          delete dbPayload.authorAvatar;
        }
        if (payload.viewsCount !== undefined) {
          dbPayload.views_count = payload.viewsCount;
          delete dbPayload.viewsCount;
        }
        if (payload.demoUrl !== undefined) {
          dbPayload.demo_url = payload.demoUrl;
          delete dbPayload.demoUrl;
        }
        if (payload.clientName !== undefined) {
          dbPayload.client_name = payload.clientName;
          delete dbPayload.clientName;
        }
        if (payload.clientFeedback !== undefined) {
          dbPayload.client_feedback = payload.clientFeedback;
          delete dbPayload.clientFeedback;
        }
        if (payload.userEmail !== undefined) {
          dbPayload.user_email = payload.userEmail;
          delete dbPayload.userEmail;
        }
        if (payload.displayName !== undefined) {
          dbPayload.display_name = payload.displayName;
          delete dbPayload.displayName;
        }

        const { data, error } = await supabase.from(table).update(dbPayload).eq('id', id).select();
        if (!error && data) return data[0];
        console.warn(`Supabase ${table} update failed, updating locally.`, error);
      } catch (err) {
        console.warn(`Supabase ${table} offline update failed:`, err);
      }
    }
    const local = getLocalData(table, defaults);
    const index = local.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      local[index] = { ...local[index], ...payload };
      saveLocalData(table, local);
    }
    return payload;
  },

  delete: async (table: string, id: string, defaults: any[] = []): Promise<void> => {
    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from(table).delete().eq('id', id);
        if (!error) return;
        console.warn(`Supabase ${table} delete failed, deleting locally.`, error);
      } catch (err) {
        console.warn(`Supabase ${table} offline delete failed:`, err);
      }
    }
    const local = getLocalData(table, defaults);
    const filtered = local.filter((item: any) => item.id !== id);
    saveLocalData(table, filtered);
  }
};
