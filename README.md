# Be My Slave · Devil’s AI Career

[Career workspace](https://bemyslave.devilsbookmark.com) for Cloudflare Pages. Serve the repository root on main with no build command. For development use a local HTTP server on localhost.

## Job discovery

The dashboard only shows saved and tracked records. Search Jobs reads 22 public feeds across Greenhouse, Lever, Ashby, Arbeitnow, Jobicy, Remote OK and Remotive. Public results are limited to published feed pages. Job Sources manages the selection. Aggregator feeds are cached locally for one hour, or six hours for Remotive, whose listings are delayed. Greenhouse details load when opened.

Multi-location postings include secondary locations. Broader remote matches are shown separately from city listings. Paytm Payments Services is scoped to Kolkata.

Use the platform filter separately from the company filter. Work mode, employment type and seniority use available metadata and title cues. Missing data is excluded by the relevant filter. Salary disclosure is not currency conversion. Apply opens the original listing and does not mark anything as submitted.

LinkedIn, Indeed, Naukri, Foundit, Shine, TimesJobs and Internshala have external search links. There is no scraping or credential collection. Previously saved manual entries remain accessible in the personal workspace.

### Live search Worker

Keyword searches also call [BEMYSLAVEWORKER](https://github.com/wingstoflytosky-creator/BEMYSLAVEWORKER) at `https://bemyslaveworker.wingstoflytosky.workers.dev/api/search` with the entered keyword, location, work mode and selected source. Results are combined with browser-fed listings, deduplicated by listing URL, and passed through the existing filters. The Worker supports Himalayas, Jobicy, the Paytm Payments Services Kolkata Lever board and optional JSearch (server-side provider key required for broader portal coverage). LinkedIn, Indeed and Naukri selections show the direct portal link even when JSearch is unavailable. Other portals remain external search links. Job Sources can disconnect or reconnect the Worker independently. On Worker failure the existing browser-fed listings remain available. No CV, account data, cookies or API keys are sent to the Worker.

## Documents and privacy

Profiles accept pasted text or .txt and .md files. Templates use profile data and matched skills. An optional browser LanguageModel action appears on supported devices with an available model. Verify generated text before use. Export as text or print to PDF. Cloud provider preferences are local only. No API keys, account sessions or server-side AI calls.

The current browser profile stores saved job snapshots, profile text, drafts, stages, events, notes and settings in localStorage under career.local.v2. The previous fictional demo data is separate. Avoid shared devices. Clearing site data removes these records. Settings exports a JSON copy for offline reference. No cross-device sync. Public feeds receive no profile or CV text. External portal links include the entered query.

Bundled asset notices are in [assets/licenses.txt](assets/licenses.txt).
