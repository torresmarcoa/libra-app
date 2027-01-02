import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// Proyecto utilizado por wrench-wagon-way. La app de pruebas no debe escribir en él.
const legacyProjectHost = 'rmpvzrrgrvnswepjnpnb.supabase.co';
const pointsToLegacyProject = (() => {
  try { return new URL(url ?? '').hostname === legacyProjectHost; }
  catch { return false; }
})();

export const isTestEnvironment = process.env.EXPO_PUBLIC_APP_ENV === 'development';
export const isConfigured = Boolean(url && key && !url.includes('YOUR_PROJECT') && !key.includes('YOUR_') && !pointsToLegacyProject);

export const backend = isConfigured
  ? createClient<Database>(url!, key!, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

if (backend) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') backend.auth.startAutoRefresh();
    else backend.auth.stopAutoRefresh();
  });
}

export function getBackend() {
  if (!backend) throw new Error('Configura Supabase de pruebas en apps/mobile/.env.local');
  return backend;
}
