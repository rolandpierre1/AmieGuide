-- AmieGuide : sonnerie des rappels (renvoi chaque minute). À coller dans Supabase > SQL Editor > Run (une seule fois).
alter table public.reminders add column if not exists ring_left int not null default 0;
