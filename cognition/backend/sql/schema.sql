create table if not exists users (
  id bigserial primary key,
  phone text unique not null,
  name text,
  language text default 'pa',
  location_text text,
  lat double precision,
  lng double precision,
  created_at timestamptz default now()
);

create table if not exists bookings (
  id bigserial primary key,
  user_id bigint references users(id),
  date date not null,
  time_slot text not null,
  status text not null default 'booked',
  crop text,
  location_text text,
  created_at timestamptz default now()
);

create table if not exists reports (
  id bigserial primary key,
  user_id bigint references users(id),
  booking_id bigint references bookings(id),
  file_url text not null,
  summary text,
  status text default 'ready',
  created_at timestamptz default now()
);

create table if not exists experts (
  id bigserial primary key,
  name text not null,
  specialty text,
  phone text,
  whatsapp text,
  region text,
  active boolean default true
);

create table if not exists calls (
  id bigserial primary key,
  user_id bigint references users(id),
  expert_id bigint references experts(id),
  booking_id bigint references bookings(id),
  channel text, -- phone | whatsapp
  status text default 'initiated',
  created_at timestamptz default now()
);


