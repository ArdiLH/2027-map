create table public.life_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.life_data enable row level security;
revoke all on public.life_data from anon;
grant select, insert, update on public.life_data to authenticated;
create policy "baca milik sendiri" on public.life_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "buat milik sendiri" on public.life_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "ubah milik sendiri" on public.life_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
