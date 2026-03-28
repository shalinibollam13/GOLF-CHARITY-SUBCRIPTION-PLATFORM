create extension if not exists "pgcrypto";

create type public.app_role as enum ('subscriber', 'admin');
create type public.subscription_status as enum ('inactive', 'active', 'past_due', 'cancelled', 'lapsed');
create type public.plan_interval as enum ('monthly', 'yearly');
create type public.draw_logic as enum ('random', 'algorithmic');
create type public.draw_status as enum ('draft', 'simulated', 'published');
create type public.verification_status as enum ('pending', 'approved', 'rejected');
create type public.payout_status as enum ('pending', 'paid');
create type public.notification_type as enum ('system_update', 'draw_result', 'winner_alert', 'subscription');

create table if not exists public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text not null,
  description text not null,
  image_url text,
  website_url text,
  featured boolean not null default false,
  categories text[] not null default '{}',
  upcoming_events jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.app_role not null default 'subscriber',
  selected_charity_id uuid references public.charities(id),
  charity_percentage numeric(5,2) not null default 10 check (charity_percentage >= 10 and charity_percentage <= 100),
  country_code text default 'US',
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  interval public.plan_interval not null unique,
  stripe_price_id text not null unique,
  name text not null,
  amount_cents integer not null check (amount_cents > 0),
  discount_copy text,
  prize_pool_percentage numeric(5,2) not null default 45,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id),
  stripe_customer_id text,
  stripe_subscription_id text unique,
  status public.subscription_status not null default 'inactive',
  amount_cents integer not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id, status);

create table if not exists public.subscription_transactions (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  stripe_invoice_id text,
  stripe_payment_intent_id text,
  amount_cents integer not null,
  charity_amount_cents integer not null,
  prize_pool_amount_cents integer not null,
  paid_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.golf_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null check (score between 1 and 45),
  played_at date not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists golf_scores_user_idx on public.golf_scores(user_id, played_at desc, created_at desc);

create table if not exists public.draws (
  id uuid primary key default gen_random_uuid(),
  draw_month date not null unique,
  logic public.draw_logic not null default 'random',
  status public.draw_status not null default 'draft',
  draw_numbers integer[] not null default '{}',
  simulation_numbers integer[] not null default '{}',
  active_subscriber_count integer not null default 0,
  prize_pool_cents integer not null default 0,
  rollover_jackpot_cents integer not null default 0,
  tier_5_pool_cents integer not null default 0,
  tier_4_pool_cents integer not null default 0,
  tier_3_pool_cents integer not null default 0,
  published_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.draw_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  entry_numbers integer[] not null,
  matched_count integer not null default 0 check (matched_count between 0 and 5),
  prize_cents integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique(draw_id, user_id)
);

create table if not exists public.winner_submissions (
  id uuid primary key default gen_random_uuid(),
  draw_entry_id uuid not null unique references public.draw_entries(id) on delete cascade,
  proof_path text,
  proof_public_url text,
  verification_status public.verification_status not null default 'pending',
  payout_status public.payout_status not null default 'pending',
  admin_notes text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.independent_donations (
  id uuid primary key default gen_random_uuid(),
  charity_id uuid not null references public.charities(id),
  user_id uuid references public.profiles(id) on delete set null,
  donor_name text,
  donor_email text,
  amount_cents integer not null,
  stripe_payment_intent_id text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  notification_type public.notification_type not null,
  subject text not null,
  body text not null,
  sent_to text not null,
  provider text,
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.app_settings (
  id boolean primary key default true,
  default_draw_logic public.draw_logic not null default 'random',
  monthly_draw_day integer not null default 1 check (monthly_draw_day between 1 and 28),
  support_email text not null default 'support@example.com',
  hero_headline text not null default 'Play for prizes. Give with purpose.',
  hero_subheadline text not null default 'A golf subscription that turns your latest scores into monthly prize entries and measurable charitable impact.',
  updated_at timestamptz not null default timezone('utc', now())
);

insert into public.app_settings (id)
values (true)
on conflict (id) do nothing;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

drop trigger if exists charities_set_updated_at on public.charities;
create trigger charities_set_updated_at before update on public.charities
for each row execute procedure public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions
for each row execute procedure public.set_updated_at();

drop trigger if exists golf_scores_set_updated_at on public.golf_scores;
create trigger golf_scores_set_updated_at before update on public.golf_scores
for each row execute procedure public.set_updated_at();

drop trigger if exists draws_set_updated_at on public.draws;
create trigger draws_set_updated_at before update on public.draws
for each row execute procedure public.set_updated_at();

drop trigger if exists winner_submissions_set_updated_at on public.winner_submissions;
create trigger winner_submissions_set_updated_at before update on public.winner_submissions
for each row execute procedure public.set_updated_at();

create or replace function public.enforce_latest_five_scores()
returns trigger
language plpgsql
as $$
declare
  score_count integer;
begin
  select count(*) into score_count from public.golf_scores where user_id = new.user_id;

  if score_count > 5 then
    delete from public.golf_scores
    where id in (
      select id from public.golf_scores
      where user_id = new.user_id
      order by played_at asc, created_at asc
      limit score_count - 5
    );
  end if;

  return new;
end;
$$;

drop trigger if exists golf_scores_keep_last_five on public.golf_scores;
create trigger golf_scores_keep_last_five
after insert on public.golf_scores
for each row execute procedure public.enforce_latest_five_scores();

alter table public.charities enable row level security;
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_transactions enable row level security;
alter table public.golf_scores enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.winner_submissions enable row level security;
alter table public.independent_donations enable row level security;
alter table public.notification_logs enable row level security;
alter table public.app_settings enable row level security;

create policy "Public charities are viewable" on public.charities for select using (true);
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can view own subscriptions" on public.subscriptions for select using (auth.uid() = user_id);
create policy "Users can view own transactions" on public.subscription_transactions for select using (
  exists(select 1 from public.subscriptions s where s.id = subscription_id and s.user_id = auth.uid())
);
create policy "Users can view own scores" on public.golf_scores for select using (auth.uid() = user_id);
create policy "Users can insert own scores" on public.golf_scores for insert with check (auth.uid() = user_id);
create policy "Users can update own scores" on public.golf_scores for update using (auth.uid() = user_id);
create policy "Published draws are visible" on public.draws for select using (status = 'published' or exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "Users can view own entries" on public.draw_entries for select using (auth.uid() = user_id or exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "Users can view own winner submissions" on public.winner_submissions for select using (
  exists(select 1 from public.draw_entries e where e.id = draw_entry_id and e.user_id = auth.uid())
  or exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);
create policy "Users can insert own winner submissions" on public.winner_submissions for insert with check (
  exists(select 1 from public.draw_entries e where e.id = draw_entry_id and e.user_id = auth.uid())
);
create policy "Users can view own donations" on public.independent_donations for select using (auth.uid() = user_id);
create policy "Users can view own notifications" on public.notification_logs for select using (auth.uid() = user_id);
create policy "Settings are publicly readable" on public.app_settings for select using (true);

insert into public.charities (name, slug, short_description, description, image_url, website_url, featured, categories, upcoming_events)
values
('First Tee Futures', 'first-tee-futures', 'Youth golf access and mentorship.', 'Supports underserved young golfers with access to equipment, coaching, and scholarship-backed opportunities.', 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b', 'https://example.org/first-tee-futures', true, '{"youth","education"}', '[{"title":"Junior Golf Day","date":"2026-05-12","location":"Austin"}]'),
('Fairway For All', 'fairway-for-all', 'Inclusive golf and wellbeing programs.', 'Funds adaptive golf experiences, wellbeing workshops, and local community golf days.', 'https://images.unsplash.com/photo-1592919505780-303950717480', 'https://example.org/fairway-for-all', false, '{"inclusion","wellbeing"}', '[{"title":"Inclusive Golf Clinic","date":"2026-06-04","location":"Seattle"}]'),
('Greens For Good', 'greens-for-good', 'Community grants through golf events.', 'Backs community outreach and charity scrambles that raise funds for local causes.', 'https://images.unsplash.com/photo-1511884642898-4c92249e20b6', 'https://example.org/greens-for-good', false, '{"community","events"}', '[{"title":"Summer Charity Scramble","date":"2026-07-10","location":"Denver"}]')
on conflict (slug) do nothing;
