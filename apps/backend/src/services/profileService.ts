import { supabase } from '../utils/supabaseClient.js';

export interface ProfilePayload {
  user_id: string;
  full_name?: string | null;
  avatar_url?: string | null;
  email?: string | null;
  bio?: string | null;
  preferred_language?: string | null;
  line_notify_token?: string | null;
  line_notification_freq?: string | null;
  line_notify_recipient?: string | null;
}

export const getProfileByUserId = async (userId: string) => {
  const { data, error } = await supabase.from('profiles').select('*').eq('user_id', userId).single();

  if (error) {
    throw Object.assign(new Error('Unable to fetch profile'), { status: 404, details: error.message });
  }

  return data;
};

export const upsertProfile = async (payload: ProfilePayload) => {
  const { data, error } = await supabase.from('profiles').upsert(payload, { onConflict: 'user_id' }).select().single();

  if (error) {
    throw Object.assign(new Error('Unable to save profile'), { status: 400, details: error.message });
  }

  return data;
};
