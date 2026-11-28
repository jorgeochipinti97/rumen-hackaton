-- Devices + signed readings. Payload layout: ../firmware/payload.md
create table if not exists device (
  id         text primary key,                 -- DevEUI, lowercase hex
  kind       text not null check (kind in ('sonda','caravana')),
  pubkey     bytea not null check (length(pubkey) = 64),  -- P-256 X||Y
  created_at timestamptz not null default now()
);
create table if not exists reading (
  id         bigserial primary key,
  device_id  text not null references device,
  seq        bigint not null,                  -- device unix time (NTP / GNSS)
  ts         timestamptz not null default now(),
  data       jsonb not null,                   -- decoded values + estado
  raw        bytea not null,                   -- exact signed bytes
  sig        bytea not null check (length(sig) = 64),     -- r||s
  verified   bool not null                     -- false kept on purpose: tamper evidence
);
-- replay guard for genuine readings only: a forged frame must never block a real seq
create unique index if not exists reading_seq on reading (device_id, seq) where verified;
create index if not exists reading_ts on reading (device_id, ts desc);
