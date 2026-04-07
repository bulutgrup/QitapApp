// src/store/useStore.ts
import { create } from 'zustand';
import { Profile, Book, Goal, EarnedAward, UserStats } from '../types';
import { supabase } from '../services/supabase';
import { format } from 'date-fns';
import { Alert } from 'react-native';

interface AppState {
  profile: Profile | null;
  books: Book[];
  goals: Goal[];
  earnedAwards: EarnedAward[];
  stats: UserStats;
  loading: boolean;

  setProfile: (p: Profile | null) => void;
  fetchBooks: () => Promise<void>;
  fetchGoals: () => Promise<void>;
  fetchEarnedAwards: () => Promise<void>;
  addBook: (name: string, author: string, pages: number, status: 'read' | 'toread') => Promise<void>;
  updateBook: (id: string, status: 'read' | 'toread') => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  checkAndGrantAwards: () => Promise<EarnedAward[]>;
  computeStats: (books: Book[]) => UserStats;

  // Admin
  addGoal: (data: Partial<Goal>) => Promise<void>;
  updateGoal: (id: string, data: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

const defaultStats: UserStats = { totalBooks: 0, totalPages: 0, maxDailyBooks: 0 };

/** Supabase hata mesajlarını kullanıcıya gösterir */
const showError = (context: string, error: any) => {
  console.error(`[${context}]`, error);
  Alert.alert('Hata', `${context}: ${error?.message || 'Bilinmeyen bir hata oluştu'}`);
};

export const useStore = create<AppState>((set, get) => ({
  profile: null,
  books: [],
  goals: [],
  earnedAwards: [],
  stats: defaultStats,
  loading: false,

  setProfile: (profile) => set({ profile }),

  computeStats: (books: Book[]): UserStats => {
    const readBooks = books.filter(b => b.status === 'read');
    const totalPages = readBooks.reduce((s, b) => s + b.pages, 0);
    const byDate: Record<string, number> = {};
    readBooks.forEach(b => {
      const d = format(new Date(b.read_at || b.created_at), 'yyyy-MM-dd');
      byDate[d] = (byDate[d] || 0) + 1;
    });
    const maxDailyBooks = Math.max(0, ...Object.values(byDate));
    return { totalBooks: readBooks.length, totalPages, maxDailyBooks };
  },

  fetchBooks: async () => {
    const { profile } = get();
    if (!profile) return;
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    if (error) { showError('Kitaplar yüklenemedi', error); return; }
    const books = (data || []) as Book[];
    const stats = get().computeStats(books);
    set({ books, stats });
  },

  fetchGoals: async () => {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('is_active', true)
      .order('created_at');
    if (error) { showError('Hedefler yüklenemedi', error); return; }
    set({ goals: (data || []) as Goal[] });
  },

  fetchEarnedAwards: async () => {
    const { profile } = get();
    if (!profile) return;
    const { data, error } = await supabase
      .from('earned_awards')
      .select('*, goal:goals(*)')
      .eq('user_id', profile.id);
    if (error) { showError('Ödüller yüklenemedi', error); return; }
    set({ earnedAwards: (data || []) as EarnedAward[] });
  },

  addBook: async (name, author, pages, status) => {
    const { profile, fetchBooks, checkAndGrantAwards } = get();
    if (!profile) {
      Alert.alert('Hata', 'Profil bilginiz eksik. Lütfen çıkış yapıp tekrar kayıt olun (Veritabanı tabloları siz kayıt olduktan sonra oluşturulmuş).');
      return;
    }

    // Google Books API'den otomatik kapak bulma (Yazar + Eser adıyla çok daha isabetli)
    let cover_url = '';
    try {
      const searchUrl = author.trim() 
        ? `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(name)}+inauthor:${encodeURIComponent(author)}`
        : `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(name)}`;
        
      const res = await fetch(searchUrl);
      const data = await res.json();
      if (data.items && data.items.length > 0) {
        cover_url = data.items[0].volumeInfo?.imageLinks?.thumbnail || '';
        if (cover_url.startsWith('http:')) cover_url = cover_url.replace('http:', 'https:');
      }
    } catch (err) {
      console.warn('Otomatik kapak resmi bulunamadı:', err);
    }

    const { error } = await supabase.from('books').insert({
      user_id: profile.id,
      name,
      author,
      pages,
      status,
      cover_url,
      read_at: status === 'read' ? new Date().toISOString() : null,
    });
    if (error) { showError('Kitap eklenemedi', error); return; }
    await fetchBooks();
    await checkAndGrantAwards();
  },

  updateBook: async (id, status) => {
    const { error } = await supabase.from('books').update({
      status,
      read_at: status === 'read' ? new Date().toISOString() : null,
    }).eq('id', id);
    if (error) { showError('Kitap güncellenemedi', error); return; }
    await get().fetchBooks();
    await get().checkAndGrantAwards();
  },

  deleteBook: async (id) => {
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (error) { showError('Kitap silinemedi', error); return; }
    await get().fetchBooks();
  },

  checkAndGrantAwards: async () => {
    const { profile, goals, earnedAwards, stats } = get();
    if (!profile) return [];
    const newAwards: EarnedAward[] = [];
    for (const goal of goals) {
      const alreadyEarned = earnedAwards.find(a => a.goal_id === goal.id);
      if (alreadyEarned) continue;
      let progress = 0;
      if (goal.type === 'pages') progress = stats.totalPages;
      if (goal.type === 'books') progress = stats.totalBooks;
      if (goal.type === 'daily_books') progress = stats.maxDailyBooks;
      if (progress >= goal.target) {
        const { data, error } = await supabase.from('earned_awards').insert({
          user_id: profile.id,
          goal_id: goal.id,
        }).select('*, goal:goals(*)').single();
        if (error) { console.error('[Ödül verilemedi]', error); continue; }
        if (data) newAwards.push(data as EarnedAward);
      }
    }
    if (newAwards.length > 0) {
      await get().fetchEarnedAwards();
    }
    return newAwards;
  },

  // Admin
  addGoal: async (data) => {
    const { error } = await supabase.from('goals').insert(data);
    if (error) { showError('Hedef eklenemedi', error); return; }
    await get().fetchGoals();
  },
  updateGoal: async (id, data) => {
    const { error } = await supabase.from('goals').update(data).eq('id', id);
    if (error) { showError('Hedef güncellenemedi', error); return; }
    await get().fetchGoals();
  },
  deleteGoal: async (id) => {
    const { error } = await supabase.from('goals').update({ is_active: false }).eq('id', id);
    if (error) { showError('Hedef silinemedi', error); return; }
    await get().fetchGoals();
  },
}));
