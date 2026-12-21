# Devil’s AI Career

This static web preview uses fictional job listings, sample match scores and a sample career profile. Search, bookmarks, application stages, notes, calendar events and provider preferences work in the browser. Changes are saved in local storage. Use **Settings → Reset preview** to restore the examples.

The LLM API pool demonstrates selection, ordering and free-only filtering. It accepts no keys and sends no inference requests. The preview does not log in to job portals, submit applications or sync with a database. Use sample information only.

## Cloudflare Pages

Use the `main` branch with the repository root as the site directory. Choose no framework, leave the build command empty and set the output directory to `/`. All fonts, icons and imagery are bundled. The `_headers` file applies the preview's security and indexing settings.

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [the local dashboard](http://127.0.0.1:8000/).

Third-party license notices are in [assets/licenses.txt](assets/licenses.txt).
