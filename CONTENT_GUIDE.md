# TrailBlaze '98 — Content Update Guide

All site content lives in `src/data/`. Edit files directly in GitHub, commit to `main`,
and Cloudflare Pages auto-deploys in ~90 seconds. No admin panel, no CMS login needed.

---

## File map

| File | Controls |
|------|----------|
| `src/data/news.json` | Latest news items on the home page |
| `src/data/races.json` | Race schedule, details, registration counts |
| `src/data/results.json` | Past race finish times and placing |
| `src/data/standings.json` | Series points leaderboard |
| `public/gpx/` | GPX route files (upload via GitHub drag-and-drop) |

---

## How to edit in GitHub

1. Open the file in GitHub (e.g. `src/data/news.json`)
2. Click the **pencil ✏️ icon** (top-right of the file view)
3. Make your changes
4. Click **Commit changes** → commit directly to `main`
5. Cloudflare Pages rebuilds automatically — site is live in ~90 seconds

> **JSON tips:** Keys and strings must use double quotes `"`. No trailing comma after
> the last item in a list. If a deploy fails, check the Cloudflare Pages build log
> for a JSON parse error — it will tell you the exact line.

---

## Adding a news item

Edit `src/data/news.json`. Insert a new object at the **top** of the array (newest first):

```json
[
  {
    "date": "May 1, 1998",
    "title": "Spring Thaw 5K — Sold Out",
    "body": "All 200 places are taken. Email webmaster@trailblaze98.net to join the waitlist."
  },
  ...existing items...
]
```

---

## Adding or editing a race

Edit `src/data/races.json`. Each race object:

```json
{
  "id": 7,
  "name": "New Race Name",
  "date": "Jan 15, 1999",
  "dateShort": "15 JAN",
  "distance": "10K",
  "location": "Venue Name, Town",
  "elevation": "+250m",
  "cutoff": "2:00:00",
  "entryFee": "$20.00",
  "status": "open",
  "maxEntrants": 150,
  "registered": 0,
  "description": "One paragraph describing the race.",
  "terrain": "Trail, gravel",
  "startTime": "9:00 AM",
  "aidStations": 3,
  "highlights": ["Feature one", "Feature two", "Feature three", "Feature four"],
  "courseRecord": { "time": "0:42:00", "holder": "Athlete Name", "year": 1998 },
  "gpxSize": "95 KB"
}
```

**`status` field:**
- `"open"` — shows green OPEN badge, enables registration button
- `"upcoming"` — shows grey SOON badge, registration disabled

**To update registration count:** change the `"registered"` number.

---

## Adding race results

Edit `src/data/results.json`. Add a new block at the **top** of the array:

```json
[
  {
    "raceId": 1,
    "raceName": "Spring Thaw 5K 1998",
    "date": "May 15, 1998",
    "results": [
      { "place": 1, "name": "D. Hartley", "bib": 101, "time": "0:17:42", "pace": "3:32/km", "cat": "M30-39", "catPlace": 1 },
      { "place": 2, "name": "K. Petrov",  "bib": 44,  "time": "0:18:21", "pace": "3:40/km", "cat": "M20-29", "catPlace": 1 }
    ]
  },
  ...existing results...
]
```

**Category codes:** `M20-29`, `M30-39`, `M40-49`, `M50-59`, `M60+`, `F20-29`, `F25-29`, `F30-39`, `F40-49`, `F50+`

---

## Updating series standings

Edit `src/data/standings.json`. Keep sorted by `points` descending, update `rank` numbers:

```json
[
  { "rank": 1, "name": "S. Chen",    "points": 340, "races": 3, "bestTime": "0:44:08", "badge": "🥇" },
  { "rank": 2, "name": "D. Hartley", "points": 320, "races": 3, "bestTime": "0:17:42", "badge": "🥈" },
  { "rank": 3, "name": "J. Vasquez", "points": 290, "races": 2, "bestTime": "0:46:55", "badge": "🥉" },
  { "rank": 4, "name": "M. Okafor",  "points": 275, "races": 3, "bestTime": "0:45:22", "badge": "" }
]
```

`"badge"` values: `"🥇"` `"🥈"` `"🥉"` or `""` for no badge.

---

## Uploading a GPX file

1. In GitHub, navigate to `public/gpx/`
2. Click **Add file → Upload files**
3. Drag your `.gpx` file in and commit
4. Update the matching race in `races.json`: set `"gpxSize"` to the file size

---

## Deployment summary

```
Edit JSON in GitHub → Commit to main → Cloudflare auto-builds → Live in ~90s
```

No terminal. No admin login. No database. The repo **is** the CMS.
