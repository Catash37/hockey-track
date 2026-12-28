create table if not exists public.training_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision > 0),
 payload jsonb not null check (jsonb_typeof(payload) = 'object')
);
alter table public.training_state enable row level security;
revoke all on public.training_state from anon;
grant select, insert, update on public.training_state to authenticated;
create policy "read own training" on public.training_state for select to authenticated using (auth.uid() = user_id);
create policy "insert own training" on public.training_state for insert to authenticated with check (auth.uid() = user_id);
create policy "update own training" on public.training_state for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
