# Diocesan Registry — notes for Claude

Static site + its own Supabase project (separate from the sibling `spb-pmb`). No build step. User docs are in Thai in README.md.

- One HTML page per screen, logic in `js/pages/<page>.js`, shared helpers in `js/app.js`. No inline styles.
- `css/base.css` and `css/auth.css` were copied from `spb-pmb` ("Vespers" design); keep the look in step with it.
- `js/config.js` holds only the Project URL and publishable key.
- `supabase/schema.sql` must stay re-runnable. `seed_dioceses.sql` is separate so re-running the schema never brings back renamed dioceses.
- `dioceses.kind = 'seminary'` marks the central seminary. It uses the same lists; `people.parish` then holds the home diocese (`parishLabel()`).
- Real security is RLS plus GRANTs: clergy rows are public, laity rows are visible only through `can_manage(diocese_id)`.
- Supabase returns at most 1000 rows per request: read lists with `fetchAll()`.
- Languages: `js/i18n.js` (en, th, it, vi, hr, es), loaded first. The English text is the key; HTML text is translated automatically, JS text goes through `t()`. Every new visible string needs a row there. Positions, continents and countries are stored in English and translated on display (`canonicalPosition()`, `canonicalCountry()`).
- `import.html` reads .xlsx/.csv in the browser with SheetJS mini 0.20.3, vendored in `vendor/` (from cdn.sheetjs.com; the npm copy is outdated). Heading names are matched through `STRINGS` in every language.
- Positions: `POSITION_GROUPS` in `js/i18n.js`, highest first (also the sort order). Translations must be unique per position because `canonicalPosition()` matches any language. Pope is allowed only in "Diocese of Rome" (`isRome()` in `toPerson()`, a UI rule, not RLS).
- `history` is written only by triggers (inserts to `people` are logged once per statement). A new kind of change needs a trigger plus a row in `ACTIONS` (`js/pages/history.js`).
- Crests: bucket `crests/<diocese_id>/`, saved through `set_crest()`. Clients have no direct write on `dioceses.crest_url`.
- `reset_password()` updates `auth.users` directly (no email exists, no Edge Function) and refuses administrators. `must_change_password` sends the user to `account.html`.
- Database changes go into `schema.sql`; the owner re-runs the whole file. New view columns must be appended last.
- Admins cannot demote themselves in the UI, so one always remains. RLS turns a forbidden UPDATE into 0 rows, not an error: use `.select('id')` and check.
- Keep the footer line "not affiliated with the Holy See".
- Before shipping: `node --check`, test the schema on PGlite, screenshot desktop and ~477px.
- End each round with a recap in Thai, including any SQL the owner must run.
