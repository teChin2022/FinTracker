import { supabase } from '../utils/supabaseClient.js';

interface AuthPayload {
  email: string;
  password: string;
}

export const registerUser = async ({ email, password }: AuthPayload) => {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (error) {
    throw Object.assign(new Error('Failed to register user'), { status: 400, details: error.message });
  }

  return data.user;
};

export const loginUser = async ({ email, password }: AuthPayload) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401, details: error.message });
  }

  return data.session;
};
