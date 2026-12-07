# Learn by Playing: full audit, 7 Dec 2026

Owner's request: "audit everything, assign an expert reviewer and suggest ideas".

**Who reviewed (all read-only):**
1. Content expert, cloud and data: Azure, AWS, Google Cloud, Data Engineering, Snowflake, Power BI, and the Azure and AWS interview sets.
2. Content expert, code and ops: Python, SQL, Git, Linux, Red Hat, Docker, Kubernetes, Ansible and DevOps; the Python, SQL and Linux interview sets; all 99 memes and the 13 arcade games.
3. UX expert: the whole phone journey, from 13 screenshots at 375 px plus the code.
4. Engineering expert: security, privacy, speed, offline, accessibility in code, SEO, reliability and code health.
5. Product and learning-science expert: learning outcomes, growth and habit.
6. Site checker: all 155 pages of kramavriddhi.com.

Then a **decision reviewer** gave every idea approve, change or reject, and set the build order. The coordinator (Learn by Playing session) checked the serious claims by hand.

Detailed expert reports are in this folder: `CA_cloud_content.json`, `CB_code_content.json`, `UX_design.json`, `PR_product.json` and `EN_engineering.json`. Security details are removed from `EN_engineering.json` because this repository is public. They will be written up after the fix ships.

## Scores (1–10)
| Area | Score | | Area | Score |
|---|---|---|---|---|
| Content accuracy, cloud and data | 9 | | Feedback after an answer | 8 |
| Interview answers | 9 | | Progress display | 8 |
| Python / Git / Ansible content | 9 | | First 5 seconds | 6 |
| Linux / Red Hat content | 7 | | Clutter | 6 |
| Coverage for entry-level jobs | 6 | | Speed on cheap phones | 5–6 |
| Glossary for Advanced terms | 6 | | Accessibility | 6–7 |
| Security | 4 (2 fixable bugs) | | SEO | 6 |
| Growth and sharing | 5 | | Code health / safety net | 5 |

## What is already good
- All 77 internal links on the 24 Learn pages work. The site check passed on all 155 pages: no broken links, every page is in the sitemap, and Google Analytics is everywhere.
- No console errors on the hub, picker, feed (English and Telugu), profile, Interview Prep, skill pages or old games.
- 1,941 cards with no duplicate ids. Every card has Telugu. Every multiple-choice answer is valid (checked by script).
- No wrong marked answer was found in any Advanced card. GitHub Actions versions and Ansible module names are current. The Lambda 1,800-second limit is current.
- Answer feedback, progress, dialogs (Escape key, focus trap) and reduced motion for Chiku are well done. No names, notes or answers are sent to Analytics.
- Internal notes (`_TRACKER.md`, `_review/`, `_src/`) are not served on the website.

## False alarms and rejected ideas
- **Purview card (az.a.14.4) is correct.** Microsoft Learn confirms that new Purview data governance accounts can no longer be created, that classic governance stays in maintenance until 12 Nov 2027, and that governance moves to Fabric ([Data Map overview](https://learn.microsoft.com/en-us/purview/data-map)). No change needed.
- FAQ JSON-LD on skill pages: skipped, because Google shows FAQ rich results for few sites now.
- "Sure / Not sure" tap on every card: deferred. It adds a tap per card and may tire learners on cheap phones.
- Weekly leaderboard and "certificate-style" badge: dropped. A leaderboard needs a server and is easy to cheat, and the owner's rule is "badge, never certificate".
- Deleting `merge_cards.js` / `replace_cards.js`: no. They are still the documented tools.

## Build order (decided)
Item numbers refer to the decision table below.

| Batch | Items | What | Size |
|---|---|---|---|
| **1. Safety and wrong cards** | 1, 2, 7, 3, 4, 5 | Fix 2 security bugs (details private until fixed), friendly failure handling, 4 cards that cannot be answered, 2 wrong Linux cards, ~20 made-up wrong options | M + M |
| **2. Safety net and honest wording** | 56, 57, 6, 8, 9, 10, 11, 12, 13 | `check.js` script, automatic version stamps, remove "still being built" text, Red Hat / Kubernetes / AWS freshness, small content fixes | M |
| **3. Quick UX wins** | 15, 16, 17, 18, 19, 20, 21, 23, 24 | Cards at the top, Start button on the first screen, "Not sure? Start with Python", taps that always answer, contrast and tap sizes, labels | M–L |
| **4. Speed** | 25 | Load memes, games and glossary only when needed; drop the font preload; lighter offline cache | S–M |
| **5. Discovery, sharing, habit** | 27, 28, 14, 30, 31, 61, 62, 22, 34, 35 | Google-readable intro and skill links, better skill pages, "facts checked" dates, result sharing, challenge a friend, Listen button, welcome back, streak shield, 1/3/6 goal, mix review | M–L |
| **6. Content expansion** (one skill per commit) | 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 54, 55 | SQL and Linux gaps first, then AWS, BigQuery, CI/CD secrets, Docker/Kubernetes debugging, RHEL 10, glossary, more interview sets | L each |
| **7. Bigger engine changes** | 26, 29, 32, 36, 50, 51, 52, 58, 63 | Per-skill content files, 2 role paths, Question of the Day, explain-it-back trial, new card styles, arcade games, 2 laptop projects, security policy, offline per skill | L |
| Waiting | 33, 53, 59, 60, images from 30 | Need the owner's answer or another session | – |

**Tests before each publish:** run `check.js` (once it exists). Test phones at 320, 375 and 414 px, in light and dark mode, in English and Telugu. A tap must always answer, and offline must still work after the first answer. Batch 1 also needs: bad links and bad backup files are rejected safely, and a learner whose data is already broken recovers.

## Questions for the owner
1. May Learn send an anonymous "card id + right/wrong" event to Google Analytics, so we can find the hardest cards? No names and no personal data would be sent. (Item 33)
2. Which new skill comes next: **Excel and data analysis** (big audience, stable facts, leads into SQL → Power BI → Python) or **AI basics** (most popular, but its facts change fastest)? (Item 53)
3. Will you make a Google Form, so every card can have a "Report a problem" link? (asked before)
4. Do you want per-skill share images for Instagram and WhatsApp? (Item 30)

## Hand to Main (other sessions own these files)
- Item 59: a cookie-consent snippet (Google Consent Mode) and a "What Learn stores and sends" section on the privacy page.
- Item 60: the sitemap `lastmod` for the 24 Learn URLs is still 2026-10-06.
- FYI from the site check: the copied GPAT and Rex builds do not show the "not a government website" note themselves (their listing pages do).

## Decision table (63 items)
A = approve, C = change (better version in the note), O = owner decides, M = hand to Main.

| # | Item | Dec. | Note |
|---|---|---|---|
| 1 | Backup restore trusts the file too much (security) | A | One normaliseState() on load and restore; all-or-nothing restore; backup v:1; no details in commit messages |
| 2 | Unusual link values can break the feed on a phone (security/reliability) | A | Strict lookups; heal saved skills on load |
| 3 | 4 cards miss their table rows (de.b.02.6, de.b.03.6, de.i.07.3, gcp.b.05.5) | A | Rows in the question text, EN + TE |
| 4 | lx.a.13.6 (`head -n 6`), lx.a.10.9 (a folder you own) | A | EN + TE, reviewer checks |
| 5 | ~20 made-up commands as wrong options (rh, dk, k8s) | A | Real commands that do something else |
| 6 | "28 of 28 units ready", "28 planned", "New units arrive…" | A | New wording EN + TE |
| 7 | Failure handling (tracks.js fails, storage blocked, crashes) | C | "Reset my Learn data" only on a tap, with a confirm and a backup offer; never automatic |
| 8 | RHEL 10 / EX200 wording; version-neutral OpenShift SCC; memes m60, m99 | A | Re-check on official Red Hat pages |
| 9 | New card: ingress-nginx retired (k8s.a.07.9) | A | Cite kubernetes.io |
| 10 | aws.ip.14 timeless Lambda-limit wording | A | |
| 11 | az.b.06.6 level fit; pbi.b.06.1, de.a.13.3, snow.b.04.1, aws.b.06 Free Tier | C | New Basic pipe card for az.b.06.6 (retire old); the others are wording only |
| 12 | py.a.27.7, rh.a.15.2, memes m5/m44 hyphens, ops.a.08.1, new py.i.14.11 | A | TE in sync |
| 13 | Synapse vs Fabric framing (glossary + new az.i.09.9) | A | |
| 14 | Learn more links + "Facts checked" date | C | Fastest-changing units first; show a date only on units really re-checked |
| 15 | Cards at the top in normal mode | A | UX sign-off; 320/375 px; long cards |
| 16 | Hub: Start on the first screen, shorter text, Quick games, Telugu link, no "of 60 stars" | A | |
| 17 | Picker: "Not sure? Start with Python", popular first | A | |
| 18 | Taps always answer (no auto-focus for touch, hover only on hover devices) | A | Keep keyboard focus |
| 19 | Contrast, 44 px taps, dark mode, screen-reader verdict, date format, Telugu labels | A | Two commits |
| 20 | Top-bar labels for new learners, one-time Reels tip | A | Shown once, dismissible |
| 21 | Fewer buttons before answering; Learn-more icon not "selected" | A | |
| 22 | Welcome back, reminder as main button, install + reminder card | C | Auto-scroll only on first load and never after the learner scrolls; card shows once |
| 23 | Interview page padding, hide crumbs | A | |
| 24 | Old games link back to the feed | A | Validate ?skill= |
| 25 | Lazy-load memes/games/glossary, no font preload, lighter offline cache | A | Test offline + updates |
| 26 | Per-skill content files | C | Only after check.js; English first; fallback if a file fails |
| 27 | Google-readable intro + skill links on /learn/daily/, JSON-LD on hub | A | |
| 28 | Skill pages: top-10 interview questions, related skills, "Try one question" | C | Skip FAQ JSON-LD |
| 29 | Role paths | C | Start with 2 (Data Analyst, Python developer); topics only, no job promises |
| 30 | Share result text + "self-check, not a certificate" progress card | C | Per-skill images wait for the owner |
| 31 | Challenge a friend (5 cards + score) | A | Validate the link, no names |
| 32 | Question of the Day | A | Low priority |
| 33 | Per-card answer analytics (N2) | O | Owner question 1; after the privacy note |
| 34 | Streak shield, kind missed-day line, 1/3/6 goal | C | Weekly summary later; never punish |
| 35 | Mix review of older correct cards | C | Skip Sure/Not sure for now |
| 36 | Explain-it-back recap | C | Trial on one skill |
| 37 | SQL gap units | A | First in batch 6 |
| 38 | Linux gap units | A | Safe commands first, rm -rf warnings |
| 39 | AWS: DynamoDB, S3 classes, SQS/SNS | A | Concepts only, no prices |
| 40 | BigQuery units | A | No prices |
| 41 | CI/CD secrets and safe workflows | A | No real-looking secrets |
| 42 | Docker/Kubernetes debugging units | A | |
| 43 | RHEL 10 exam-topics unit | A | After item 8; no exam-question claims |
| 44 | Glossary +30 Advanced terms | A | |
| 45 | Interview sets: de, git, pbi, then dk, k8s, ops | A | Reviewer approves each |
| 46 | SQL window functions (Snowflake/BigQuery) | A | Low priority |
| 47 | Fabric first steps | C | Concepts only; no sign-up asked |
| 48 | Exam roadmap card per cloud | A | Names + official links only |
| 49 | AI services per cloud | C | Concept level |
| 50 | "Read the error" cards, more typing cards | C | Existing card types first; no accounts |
| 51 | Arcade games for py, git, k8s, ans, ops | A | Low priority |
| 52 | Laptop-only projects (N7) | C | Start with 2; practice, not a certificate |
| 53 | Next new skill (N6) | O | Owner question 2 |
| 54 | Free Red Hat practice route note | A | Check official terms |
| 55 | "Explain your project" DE unit | A | Low priority |
| 56 | check.js safety script | A | In learn/_src |
| 57 | Automatic version stamps | A | Right after 56 |
| 58 | Content-Security-Policy meta | C | After 1, 56, 57; test GA, fonts, offline |
| 59 | Consent + privacy section | O + M | Main owns the privacy page and the snippet |
| 60 | Sitemap lastmod | M | Website & Schemes owns sitemap.xml |
| 61 | Parking-lot clean-up | A | Done in the tracker, 7 Dec |
| 62 | English Listen button (phone voice) | A | Telugu only if the phone has a te-IN voice |
| 63 | Download a skill for offline | C | After item 26, if needed |

Sources checked by the coordinator: [Microsoft Purview Data Map overview](https://learn.microsoft.com/en-us/purview/data-map), [Data governance overview](https://learn.microsoft.com/en-us/purview/data-governance-overview), [Plan for data governance](https://learn.microsoft.com/en-us/purview/data-governance-plan). The experts' sources are cited per finding in the JSON files.
