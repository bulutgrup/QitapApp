// src/services/supabase.ts
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// 🔧 BURAYA KENDİ SUPABASE BİLGİLERİNİZİ YAZIN
// Supabase Dashboard > Settings > API bölümünden alabilirsiniz
const SUPABASE_URL = 'https://fhxpubdixkorvhfgyggx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoeHB1YmRpeGtvcnZoZmd5Z2d4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1Njc1OTIsImV4cCI6MjA5MTE0MzU5Mn0.2hiM1DPdGwUH_TMJ0kLwHrUcipfp2JQ0ReuU2dK1LJ8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
