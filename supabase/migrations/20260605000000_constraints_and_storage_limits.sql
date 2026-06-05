-- Server-side hardening: enforce order field bounds and attachment limits at the database /
-- storage layer. The app has no API tier (the browser writes directly to Supabase under the anon
-- key), so these constraints are the only server-side enforcement of what the client-side zod
-- schema validates. Keep the bounds in sync with orderFormSchema in lib/validations/order.ts.

-- ── Attachments bucket: cap size and restrict types ──────────────────────────
-- Applied FIRST and independently of the order constraints below: this hardening must not be
-- held hostage if some legacy order row trips a new CHECK. The bucket was created in the init
-- migration with no limits; without these, any authenticated user can upload arbitrarily large
-- files of any type into their own folder (storage abuse, and an .html/.svg served inline from a
-- signed URL could execute script in the storage origin).
update storage.buckets
  set file_size_limit = 10485760,  -- 10 MB
      allowed_mime_types = array[
        'image/png',
        'image/jpeg',
        'image/gif',
        'image/webp',
        'application/pdf',
        'text/plain',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ]::text[]
  where id = 'attachments';

-- ── Orders: field bounds mirroring orderFormSchema ───────────────────────────
-- Added NOT VALID so the migration cannot abort on pre-existing rows that predate these bounds:
-- the checks are enforced immediately on every INSERT/UPDATE, but existing rows are not scanned.
-- To retroactively enforce on historical data, clean up offending rows then run
-- `alter table public.orders validate constraint <name>;` (left out here on purpose).
-- title: zod .trim()s before the 3–120 length check, so compare the trimmed length here too
-- (a raw char_length would let a whitespace-only title through).
alter table public.orders
  add constraint orders_title_len
    check (char_length(btrim(title)) between 3 and 120) not valid,
  add constraint orders_brief_len
    check (brief is null or char_length(brief) <= 2000) not valid,
  add constraint orders_word_count_range
    check (word_count is null or word_count between 50 and 20000) not valid,
  add constraint orders_keywords_count
    check (cardinality(keywords) <= 30) not valid;
