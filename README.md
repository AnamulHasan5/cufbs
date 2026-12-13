# FBS Exchange

Public website for FBA Business Society, University of Chittagong. Built with Next.js and Supabase.

## Local preview

Use Node.js 22 and npm:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Without Supabase, the site displays bundled public content. Sign-in, profiles, and teammate posting are unavailable.

With the local server running, check the no-database version:

```bash
node --test tests/*.test.mjs
npm run lint
npm run build
```

## Hosting

Temporary Vercel site: <https://cufbs-emni4.vercel.app/>. Use the Next.js preset and Node.js 22. For Node hosting, run `npm run build` then `npm start`. Static export is not supported. The custom domain is separate.

## Content and member services

Public fallback events, recruitment, and gallery are in [`src/lib/data/seed.ts`](src/lib/data/seed.ts). Confirm new dates, names, and results with the club before publishing.

For a fresh development Supabase project, review and apply [`supabase/schema.sql`](supabase/schema.sql), then set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. Use the public anon key, never the service-role key. The schema's starter rows do not overwrite existing content. Once connected, club editors can manage `site_settings`, `events`, `panel_members`, and `achievements` in Supabase Table Editor; the public site caches those reads.

**Keep production Supabase variables unset until staging is verified.** Apply the updated schema first. Disable public signup in Supabase, provision accounts privately, and set `cufbs_approved: true` as a JSON boolean in each approved user's admin-managed app metadata. Removing that flag revokes member access. The teammate board, contact details, and profiles are no longer public. On staging, set the server-only `CUFBS_AUTH_ORIGIN` to the trusted HTTPS staging origin and add its `/auth/callback` URL to Supabase's redirect allowlist. Test magic links, approval and revocation, profile saves, and teammate posting there; confirm the edge does not cache auth or member responses. `tests/member-policies.sql` checks the schema and policies on a disposable PostgreSQL database, not on a live Supabase project.

## Optional WordPress editorial content

A ready-made local CMS lives at `~/cufbs-cms`: WordPress + MariaDB + a Caddy TLS proxy on `https://localhost:8443`, with the content types and start-time field already registered. See its `README.md` for the editorial login and start/stop commands. The rest of this section documents the same setup for a production host such as Hostinger.

1. Use standard WordPress Posts for `/blog`. On the WordPress host, register two separate [custom post types](https://developer.wordpress.org/reference/functions/register_post_type/) via a plugin or existing CPT manager: `cufbs_event` with REST base `events` and `cufbs_seminar` with REST base `seminars`. Set `public` and `show_in_rest` to `true`, leave `rest_namespace` at `wp/v2`, and enable `title`, `editor`, and `excerpt` support. Check that `/wp-json/wp/v2/posts`, `/wp-json/wp/v2/events`, and `/wp-json/wp/v2/seminars` each return a JSON array without authentication. Next.js does not register the types.
2. Set server-only `WORDPRESS_REST_URL=https://cms.example.org/wp-json/wp/v2` in `.env.local` (include any WordPress subdirectory before `/wp-json`). Use a trusted, canonical HTTPS URL with no redirects, credentials, query, or fragment. Restart Next.js. No WordPress credentials are needed; publish only content intended for the public.
3. Publish in the corresponding WordPress editor. `/events` shows WordPress entries under **Event updates**, separate from existing event listings. Existing event detail URLs, schedules, deadlines, registrations, and results still use Supabase or bundled data and are not edited in WordPress.

Enable `thumbnail` support on both custom post types and featured-image support on the WordPress site. For structured dates, store the start time in post meta `cufbs_starts_at` (ISO 8601 with an offset, e.g. `2027-01-25T09:30:00+06:00`) and expose it as a REST field, because `public` types do not return raw meta unless they also support `custom-fields`. The local CMS plugin `cufbs-cms/mu-plugins/cufbs-editorial.php` does exactly this and can be copied to the production host.

Confirm the published `/wp-json/wp/v2/events/ID` and `/wp-json/wp/v2/seminars/ID` responses contain a top-level `cufbs_starts_at`. Dates display in Dhaka time on detail pages. Missing or invalid dates do not display; dates written in the body remain visible. This does not affect existing event deadlines.

Feeds paginate by ten using WordPress's `X-WP-TotalPages` header. Detail URLs use WordPress IDs: `/blog/ID`, `/seminars/ID`, and `/events/updates/ID`. Only published, non-password-protected entries appear. Details preserve basic text formatting, HTTPS links, and inline and featured photos from the WordPress origin. Add other trusted HTTPS origins (without paths) via comma-separated `WORDPRESS_IMAGE_ORIGINS`. Images load directly in the browser; only approve origins you trust not to redirect. Custom embeds, scripts, widgets, HTML attributes, and responsive image variants are not carried over. Use standard WordPress image blocks with `src`, and prefer absolute URLs for links or media on subdirectory installs.

Without configuration, `/blog` and `/seminars` show empty states and `/events` stays unchanged. A CMS failure shows a notice without blocking existing listings. CMS responses over 2 MB are rejected. Detail routes stream within the site shell: missing entries render not-found UI and unavailable entries render a retry notice, but HTTP status can remain 200 after streaming starts. Leave the variable unset for the no-database smoke tests above.

The smoke tests in `tests/public-content.test.mjs` hit `http://127.0.0.1:3000` and assert the empty states, so run `npm run dev` **without** `WORDPRESS_REST_URL` before `node --test tests/*.test.mjs`. To browse CMS content instead, restart the dev server with the variable set (see `~/cufbs-cms/README.md`).
