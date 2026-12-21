# Be My Slave · Devil’s AI Career

[Career workspace](https://bemyslave.devilsbookmark.com) for Cloudflare Pages. Serve the repository root on main with no build command. For development use a local HTTP server on localhost.

## Job discovery

The dashboard starts with no personal records and only shows jobs you add, save or track. In Job Sources, Connect all enables ten public Greenhouse employer feeds. Individual controls can remove or add feeds. Opening Search Jobs or Job Sources reloads the selected feeds on the next visit. Disconnecting stops future refreshes without deleting saved records. The seven external portal shortcuts open searches in a separate tab and never import account credentials. Only listings with employer-supplied names, titles, IDs and HTTPS links are accepted. Opening a role retrieves the description on demand. Each request has a timeout and individual board failures leave other results available. Confirm availability on the original listing. Search uses job titles, company, location, work mode and descriptions already loaded. Ranking uses role keywords, preferred city and literal skill matches, with recency as the tiebreaker. A missing skill mention is not a disqualification.

Add a job by hand to track listings from other portals. External links open in a new tab. Application stages are personal notes, never proof of submission.

## Documents and privacy

Profiles accept pasted text or .txt and .md files. Templates use profile data and matched skills. An optional browser LanguageModel action appears on supported devices with an available model. Verify generated text before use. Export as text or print to PDF. Cloud provider preferences are local only. No API keys, account sessions or server-side AI calls.

The current browser profile stores saved job snapshots, profile text, drafts, stages, events, notes and settings in localStorage under career.local.v2. The previous fictional demo data is separate. Avoid shared devices. Clearing site data removes these records. Settings exports a JSON copy for offline reference. No cross-device sync. The browser contacts Greenhouse for public job information and does not send profile text to those boards.

Bundled asset notices are in [assets/licenses.txt](assets/licenses.txt).
