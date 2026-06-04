import 'react-native-url-polyfill/auto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { CLOUD_SYNC_ENABLED } from '@/config/cloudSync';

let realClient: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!realClient) {
    const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl ?? '';
    const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey ?? '';
    realClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return realClient;
}

function createNoopProxy(): SupabaseClient {
  const noopHandler: ProxyHandler<SupabaseClient> = {
    get(_target, prop) {
      if (prop === 'then' || prop === 'toJSON' || typeof prop === 'symbol') {
        return undefined;
      }
      return createNoopProxy();
    },
    apply() {
      return createNoopProxy();
    },
  };
  return new Proxy({} as unknown as SupabaseClient, noopHandler);
}

export const supabase: SupabaseClient = CLOUD_SYNC_ENABLED
  ? new Proxy({} as unknown as SupabaseClient, {
      get(_target, prop) {
        if (prop === 'then' || prop === 'toJSON' || typeof prop === 'symbol') {
          return undefined;
        }
        const client = getClient();
        const value = (client as unknown as Record<string, unknown>)[prop as string];
        if (typeof value === 'function') {
          return value.bind(client);
        }
        return value;
      },
    })
  : createNoopProxy();
