// src/types/index.ts

export interface Profile {
  id: string;
  email: string;
  name: string;
  favorite_genre: string;
  avatar_url: string;
  is_root: boolean;
  created_at: string;
}

export interface Book {
  id: string;
  user_id: string;
  name: string;
  author?: string;
  pages: number;
  status: 'read' | 'toread';
  cover_url?: string;
  created_at: string;
  read_at?: string;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  type: 'pages' | 'books' | 'daily_books';
  target: number;
  emoji: string;
  award_name: string;
  is_active: boolean;
  created_at: string;
}

export interface EarnedAward {
  id: string;
  user_id: string;
  goal_id: string;
  earned_at: string;
  goal?: Goal;
}

export interface UserStats {
  totalBooks: number;
  totalPages: number;
  maxDailyBooks: number;
}

// Navigation Types
export type RootStackParamList = {
  MainTabs: undefined;
  AddBook: undefined;
  BookDetail: { book: Book };
  Share: { award: EarnedAward };
};

export type MainTabParamList = {
  Home: undefined;
  Library: undefined;
  Goals: undefined;
  Profile: undefined;
  Admin: undefined;
};
