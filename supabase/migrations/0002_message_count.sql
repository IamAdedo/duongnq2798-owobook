-- Atomic demo message counter: one UPDATE … RETURNING, so parallel requests cannot pass the cap.
-- Returns null when the shop no longer exists (for example a purged demo shop).
create or replace function bump_message_count(p_shop uuid) returns integer
language sql
as $$
  update shops set message_count = message_count + 1 where id = p_shop returning message_count;
$$;

revoke execute on function bump_message_count(uuid) from public, anon, authenticated;
