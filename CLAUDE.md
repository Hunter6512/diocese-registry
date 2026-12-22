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
- Keep the footer line "not affiliated with the Holy See".
- Before shipping: `node --check`, test the schema on PGlite, screenshot desktop and ~477px.
- End each round with a recap in Thai, including any SQL the owner must run.
