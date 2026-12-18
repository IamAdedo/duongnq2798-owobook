create table shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  is_demo boolean not null default false,
  message_count int not null default 0,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index shops_owner_unique on shops(owner_id) where owner_id is not null;

create table customers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  name text not null,
  name_key text not null,
  phone text,
  created_at timestamptz not null default now(),
  unique (shop_id, name_key)
);

create table proposals (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  raw_text text not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'discarded')),
  created_at timestamptz not null default now()
);

create table entries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  type text not null check (type in ('sale', 'purchase', 'expense', 'credit_given', 'payment_received')),
  item text,
  quantity numeric,
  unit text,
  amount_kobo bigint not null check (amount_kobo > 0),
  customer_id uuid references customers(id) on delete set null,
  due_date date,
  raw_text text,
  proposal_id uuid not null,
  created_at timestamptz not null default now()
);
create index entries_shop_time on entries(shop_id, created_at);
create index entries_proposal on entries(proposal_id);

create table chat_messages (
  id bigserial primary key,
  shop_id uuid not null references shops(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index chat_messages_shop on chat_messages(shop_id, id);

-- Atomic, idempotent confirm: writes a pending proposal's entries once.
create or replace function confirm_proposal(p_shop uuid, p_proposal uuid) returns setof entries
language plpgsql as $$
declare
  pr proposals;
  e jsonb;
  cid uuid;
begin
  select * into pr from proposals where id = p_proposal and shop_id = p_shop for update;
  if not found or pr.status = 'discarded' then
    raise exception 'ProposalNotFound';
  end if;
  if pr.status = 'pending' then
    for e in select * from jsonb_array_elements(pr.payload) loop
      cid := null;
      if e->>'customerName' is not null then
        insert into customers (shop_id, name, name_key)
        values (p_shop, e->>'customerName', e->>'customerKey')
        on conflict (shop_id, name_key) do update set name = customers.name
        returning id into cid;
      end if;
      insert into entries (shop_id, type, item, quantity, unit, amount_kobo, customer_id, due_date, raw_text, proposal_id)
      values (p_shop, e->>'type', e->>'item', (e->>'quantity')::numeric, e->>'unit', (e->>'amountKobo')::bigint,
              cid, (e->>'dueDate')::date, pr.raw_text, p_proposal);
    end loop;
    update proposals set status = 'confirmed' where id = p_proposal;
  end if;
  return query select * from entries where proposal_id = p_proposal order by created_at, id;
end $$;

-- Deny-all to anon/authenticated keys; the server uses the service-role key and always filters by shop_id.
alter table shops enable row level security;
alter table customers enable row level security;
alter table proposals enable row level security;
alter table entries enable row level security;
alter table chat_messages enable row level security;
revoke execute on function confirm_proposal(uuid, uuid) from public, anon, authenticated;
