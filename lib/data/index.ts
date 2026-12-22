import type { Store } from '../types';
import { mockStore } from './mock-store';
import { supabaseStore } from './supabase';

// The one switch between the demo and the live system.
export const isLive = process.env.NEXT_PUBLIC_DATA_SOURCE === 'supabase';
export const store: Store = isLive ? supabaseStore : mockStore;
