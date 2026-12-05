-- ============================================================
-- HVT Truyền thống — Supabase schema
-- Dán toàn bộ file này vào Supabase > SQL Editor > Run
-- ============================================================

-- 1. BẢNG -----------------------------------------------------

create table if not exists public.threads (
  id          text primary key default ('t-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  title       text not null check (char_length(title) between 8 and 160),
  body        text not null check (char_length(body) between 40 and 8000),
  author      text not null default 'Cựu học sinh' check (char_length(author) <= 80),
  cohort      text default '' check (char_length(cohort) <= 40),
  tag         text default 'Ký ức' check (char_length(tag) <= 40),
  image_url   text default '',
  pinned      boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.replies (
  id          text primary key default ('r-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  thread_id   text not null references public.threads(id) on delete cascade,
  author      text not null default 'Cựu học sinh' check (char_length(author) <= 80),
  cohort      text default '' check (char_length(cohort) <= 40),
  body        text not null check (char_length(body) between 1 and 4000),
  official    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists replies_thread_idx on public.replies(thread_id, created_at);

create table if not exists public.reactions (
  thread_id   text not null references public.threads(id) on delete cascade,
  visitor_id  text not null check (char_length(visitor_id) between 8 and 64),
  kind        text not null check (kind in ('heart', 'spark', 'smile')),
  created_at  timestamptz not null default now(),
  primary key (thread_id, visitor_id, kind)
);

create table if not exists public.site_content (
  key         text primary key,
  value       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Danh sách email được quyền quản trị (thêm email của bạn vào đây)
create table if not exists public.admins (
  email       text primary key,
  created_at  timestamptz not null default now()
);

-- 2. HÀM KIỂM TRA QUYỀN --------------------------------------

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 3. BẬT RLS --------------------------------------------------

alter table public.threads      enable row level security;
alter table public.replies      enable row level security;
alter table public.reactions    enable row level security;
alter table public.site_content enable row level security;
alter table public.admins       enable row level security;

-- 4. CHÍNH SÁCH ----------------------------------------------

drop policy if exists "threads: ai cũng đọc"        on public.threads;
drop policy if exists "threads: ai cũng đăng"       on public.threads;
drop policy if exists "threads: admin sửa/xóa"      on public.threads;
create policy "threads: ai cũng đọc"   on public.threads for select using (true);
create policy "threads: ai cũng đăng"  on public.threads for insert with check (true);
create policy "threads: admin sửa/xóa" on public.threads for update using (public.is_admin());
create policy "threads: admin xóa"     on public.threads for delete using (public.is_admin());

drop policy if exists "replies: ai cũng đọc"   on public.replies;
drop policy if exists "replies: ai cũng gửi"   on public.replies;
drop policy if exists "replies: admin xóa"     on public.replies;
create policy "replies: ai cũng đọc" on public.replies for select using (true);
create policy "replies: ai cũng gửi" on public.replies for insert with check (true);
create policy "replies: admin xóa"   on public.replies for delete using (public.is_admin());

drop policy if exists "reactions: ai cũng đọc"   on public.reactions;
drop policy if exists "reactions: ai cũng thả"   on public.reactions;
drop policy if exists "reactions: bỏ cảm xúc"    on public.reactions;
create policy "reactions: ai cũng đọc" on public.reactions for select using (true);
create policy "reactions: ai cũng thả" on public.reactions for insert with check (true);
create policy "reactions: bỏ cảm xúc"  on public.reactions for delete using (true);

drop policy if exists "content: ai cũng đọc"  on public.site_content;
drop policy if exists "content: admin ghi"    on public.site_content;
create policy "content: ai cũng đọc" on public.site_content for select using (true);
create policy "content: admin ghi"   on public.site_content for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins: admin đọc" on public.admins;
create policy "admins: admin đọc" on public.admins for select using (public.is_admin());

-- 5. STORAGE (ảnh admin upload) -------------------------------

insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

drop policy if exists "ảnh: ai cũng xem"    on storage.objects;
drop policy if exists "ảnh: admin upload"   on storage.objects;
drop policy if exists "ảnh: admin sửa/xóa"  on storage.objects;

create policy "ảnh: ai cũng xem" on storage.objects
  for select using (bucket_id = 'site-images');

create policy "ảnh: admin upload" on storage.objects
  for insert with check (bucket_id = 'site-images' and public.is_admin());

create policy "ảnh: admin sửa/xóa" on storage.objects
  for all using (bucket_id = 'site-images' and public.is_admin())
  with check (bucket_id = 'site-images' and public.is_admin());

-- 6. DỮ LIỆU MẪU (8 câu chuyện đang có trên web) -------------
-- Bỏ qua nếu muốn diễn đàn trống.

insert into public.threads (id, title, body, author, cohort, tag, pinned, created_at)
values
  ('ky-uc-1984', 'Ngày đầu tiên dưới mái trường năm 1984',
   'Chiếc cặp vải bố, tà áo trắng và tiếng trống khai giảng rộn rã. Chúng tôi khi đó chưa ai biết rằng, những năm tháng ấy sẽ theo mỗi người đi suốt cuộc đời.',
   'Cựu học sinh khóa 1984', '1984', 'Ngày đầu tiên', true, '2026-11-15T08:30:00+07:00'),
  ('ky-uc-thay-co', 'Người thầy nhớ mãi',
   'Thầy giáo dạy Văn của chúng tôi luôn đến lớp sớm, bụi phấn trên vai áo. Thầy nói: "Văn học là học cách làm người." Cả lớp ngồi im, rồi ai cũng hiểu ra điều gì đó.',
   'Cựu học sinh khóa 1992', '1992', 'Thầy cô', false, '2026-11-02T09:00:00+07:00')
on conflict (id) do nothing;

-- 7. THÊM EMAIL ADMIN CỦA BẠN --------------------------------
-- Thay bằng email bạn sẽ dùng đăng nhập quản trị:
-- insert into public.admins (email) values ('thptvctltinhocchuyendoisao@gmail.com');
