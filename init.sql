-- Lumina Focus Supabase initialization SQL
-- Run this in Supabase SQL Editor to create required tables.

create table if not exists subjects (
  id text primary key,
  name text not null,
  icon text,
  color text,
  created_at timestamptz default now()
);

create table if not exists sessions (
  id text primary key,
  subject text,
  duration integer not null,
  isBreak boolean default false,
  status text not null,
  date text,
  notes text,
  timeRange text,
  created_at timestamptz default now()
);

create table if not exists settings (
  id text primary key,
  defaultWorkMinutes integer,
  defaultBreakMinutes integer,
  autoStartNext boolean,
  countNotifications boolean,
  aiReportEnabled boolean,
  selectedTheme text,
  updated_at timestamptz default now()
);

-- Optional: example seed data (uncomment and modify as desired)
-- insert into subjects (id, name, icon, color) values
--  ('1','數學','BookOpen','emerald'),
--  ('2','物理','Atom','cyan'),
--  ('3','化學','Beaker','amber'),
--  ('4','程式設計','Code','purple');

-- insert into sessions (id, subject, duration, isBreak, status, date, notes, timeRange) values
--  ('p1','數學',25,false,'completed','2026/05/20','掌握導數基本概念','14:20 - 14:45');

-- insert into settings (id, defaultWorkMinutes, defaultBreakMinutes, autoStartNext, countNotifications, aiReportEnabled, selectedTheme) values
--  ('singleton',25,5,false,true,true,'light');

-- Notes:
-- - This schema uses simple text IDs to match the frontend's current IDs.
-- - Ensure public insert/select policies in Supabase if you want client-side anon access, or use server-side proxy for secure writes.
