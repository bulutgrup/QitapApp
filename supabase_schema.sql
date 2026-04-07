-- ============================================================
-- KİTAPLIĞIM UYGULAMASI - SUPABASE VERİTABANI ŞEMASI
-- Supabase Dashboard > SQL Editor > New Query bölümüne yapıştırın
-- ============================================================

-- 1. KULLANICI PROFİLLERİ
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text not null,
  favorite_genre text default '',
  avatar_url text default '',
  is_root boolean default false,
  created_at timestamptz default now()
);

-- 2. KİTAPLAR
create table public.books (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  author text default '',
  pages integer not null default 0,
  status text not null default 'toread', -- 'read' | 'toread'
  cover_url text default '',
  created_at timestamptz default now(),
  read_at timestamptz
);

-- 3. HEDEFLER (sadece root ekler/düzenler/siler)
create table public.goals (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text not null default '',
  type text not null, -- 'pages' | 'books' | 'daily_books'
  target integer not null,
  emoji text not null default '🎯',
  award_name text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 4. KAZANILAN ÖDÜLLER
create table public.earned_awards (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  goal_id uuid references public.goals(id) on delete cascade not null,
  earned_at timestamptz default now(),
  unique(user_id, goal_id)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) - Kullanıcı izolasyonu
-- ============================================================

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.goals enable row level security;
alter table public.earned_awards enable row level security;

-- Helper function to check root status safely without infinite recursion
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles 
    where id = auth.uid() and is_root = true
  );
end;
$$ language plpgsql security definer;

-- Profiles: herkes kendi profilini görür/düzenler
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

-- Root admin her profili görebilir (Sonsuz döngüyü engellemek için fonksiyon kullanıldı)
create policy "profiles_root_select_all" on public.profiles for select using (public.is_admin());

-- Books: herkes kendi kitaplarını yönetir
create policy "books_own" on public.books for all using (auth.uid() = user_id);

-- Root tüm kitapları görebilir
create policy "books_root_all" on public.books for select using (public.is_admin());

-- Goals: herkes okuyabilir, sadece root yazabilir
create policy "goals_read_all" on public.goals for select using (true);
create policy "goals_root_write" on public.goals for all using (public.is_admin());

-- Earned awards: herkes kendi ödüllerini görür
create policy "awards_own" on public.earned_awards for all using (auth.uid() = user_id);

-- Root tüm ödülleri görebilir
create policy "awards_root_all" on public.earned_awards for select using (public.is_admin());

-- ============================================================
-- TRIGGER: Auth kayıt olunca otomatik profil oluştur
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- BAŞLANGIÇ HEDEFLERİ
-- ============================================================
insert into public.goals (name, description, type, target, emoji, award_name) values
  ('İlk Adım', 'İlk kitabını tamamla', 'books', 1, '🌟', 'Başlangıç Yıldızı'),
  ('100 Sayfa', 'Toplamda 100 sayfa oku', 'pages', 100, '📖', 'Sayfa Canavarı'),
  ('500 Sayfa', 'Toplamda 500 sayfa oku', 'pages', 500, '🔥', 'Alev Alev Okuyucu'),
  ('1000 Sayfa', 'Toplamda 1000 sayfa oku', 'pages', 1000, '💎', 'Elmas Okuyucu'),
  ('5 Kitap', '5 kitap tamamla', 'books', 5, '🏆', 'Kitap Kurdu'),
  ('10 Kitap', '10 kitap tamamla', 'books', 10, '👑', 'Okuma Şampiyonu'),
  ('Günde 3 Kitap', 'Bir günde 3 kitap tamamla', 'daily_books', 3, '⚡', 'Şimşek Okuyucu');

-- ============================================================
-- ROOT KULLANICI OLUŞTURMA
-- Supabase Dashboard > Auth > Users > Add User ile
-- Email: root@kitabligim.com, Password: (güçlü şifre belirleyin)
-- Sonra aşağıdaki SQL'i çalıştırın (kendi root user UUID'nizi yazın):
-- UPDATE public.profiles SET is_root = true WHERE email = 'root@kitabligim.com';
-- ============================================================
