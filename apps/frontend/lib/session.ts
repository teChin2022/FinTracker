'use client';

import { useEffect, useState } from 'react';

import { AuthSession } from '@/types';

const STORAGE_KEY = 'fintracker.session';

export const getStoredSession = (): AuthSession | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch (error) {
    console.error('Failed to parse stored session', error);
    return null;
  }
};

export const useAuthSession = () => {
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    setSession(getStoredSession());
  }, []);

  return session;
};

export const clearSession = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
};
