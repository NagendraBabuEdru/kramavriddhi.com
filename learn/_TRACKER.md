# Learn by Playing: master tracker

**Read this file before every change to `learn/`. Update it after every change.**
It is the single place that says what exists, what comes next, and in what order.
Folders and files starting with `_` are not on the website, **but the GitHub repo is public**, so anyone can read this file. Never write passwords, private details or how a security bug works here.

Last updated: 23 Dec 2026 (audit Batches 1 to 4 done; Batch 5: steps 1 and 2 of 4 are live, step 3 is next: see learn/_review/batch5_design.md)

---

## 1. The big idea

Kramavriddhi Learn becomes a **mobile-first, Instagram-style learning feed**:

1. A new user picks the skills they want (Python, Azure, Git, Linux...), like choosing interests on Instagram.
2. Their feed shows short "reel" cards **from those skills only**, in a fixed order: **Basic → Intermediate → Advanced**.
3. Each concept (a **unit**) is taught completely before the next one starts: first a short explainer card, then practice tasks, then a mini game, then a checkpoint.
4. Progress, streaks, likes and saved cards are kept for each skill.
5. Mistakes come back a few days later for revision (spaced review).
6. Later: users can send in their own tasks; we check them and publish the good ones with credit.

## 2. How the content is organised

```
Track (a skill, e.g. Python)
 └─ Level: Basic | Intermediate | Advanced
     └─ Unit (one concept, e.g. "for loops"), in a fixed order
         └─ Cards (6 to 8 per unit), always in this order:
             1. learn      one-screen explainer reel: the idea, a tiny example, why it matters
             2. tasks      3 to 5 quick tasks (output / choice / order / bug)
             3. game       1 mini game (pipe / indent, more game types later)
             4. check      2 checkpoint questions; pass to finish the unit
```

**Card IDs never change** once published, so saved progress keeps working:
`<track>.<level>.<unit>.<card>`, e.g. `py.b.07.3` = Python, Basic, unit 7, card 3.

**Status marks used below:** ✅ live · 🟡 being written / live but thin · ⬜ planned · 🔁 needs rework

For Git, Linux, SQL, Docker, Kubernetes, Ansible and DevOps the exact live units are listed in `learn/daily/tracks.js` (any unit with cards is live) and shown in the app's Path view.

## 3. Build order (phases)

Work strictly in this order. Do not start a phase before the one above is ✅.

| # | Phase | What it delivers | Status |
|---|---|---|---|
| 0 | Daily feed v1 | Day-based feed, 5 tasks + 1 mini game a day, streak, Instagram look, brand themes per topic, Learn more links | ✅ live (12 Nov 2026) |
| 1 | Tracks engine | Skill picker on first open; feed built from chosen tracks in unit order; progress per track; card IDs; the new `learn` explainer card; existing 84 cards moved into units | ✅ live (15 Nov 2026): 9 tracks, 124 units planned, 43 units live, 127 cards (84 old + 43 explainers) |
| 2 | First two tracks complete to Basic | Python Basic (10 units) and Azure Data Engineering Basic (6 units) fully written, 6 to 8 cards each, plus 2 checkpoint cards per unit (`check` type, also enables D3 test-out) | ✅ live (15 Nov 2026): 75 new cards, 16 units at 6 to 8 cards + 2 checkpoints, test-out built |
| 3 | Spaced review | Wrong answers return after 1, 3 and 7 days; "Review" cards in the feed | ✅ live (15 Nov 2026): missed cards return after 1, 3, 7 days; right 3 times in a row = mastered; wrong resets to 1 day; max 10 reviews a day, shown before new units; reviews count toward the daily goal; earlier mistakes picked up automatically |
| 3b | Game breaks | 🎮 Game break every 6 cards (every 4 after the daily goal): ⚡ speed round (3 questions, 30 s, combo), 🧩 puzzle (pipe/indent, practice only), 🕹️ full game (opens with "Back to my feed"). Only from chosen skills; kinds played/liked come more, skipped less; never the same kind twice in a row; finishing one counts toward the daily goal, never changes lesson progress | ✅ live (15 Nov 2026), owner asked for it before Phase 4 |
| 4 | More tracks to Basic | Git, Linux, SQL Basic, plus **Power BI** (new track added at the owner's request) | ✅ live (15 Nov 2026): 129 new cards; Git, Linux, SQL and Power BI Basic complete (6 to 8 cards + 2 checkpoints per unit) |
| 5 | Intermediate levels | Python, Azure, Git, Linux, SQL, Power BI Intermediate | ✅ live (15 Nov 2026): 279 new cards, 35 Intermediate units complete (6 to 8 cards + 2 checkpoints each) |
| 6 | Docker, Kubernetes, Ansible, CI/CD Basic | Docker, Kubernetes, Ansible and DevOps/CI-CD Basic levels complete | ✅ live (15 Nov 2026): 94 new cards, 13 Basic units complete (6 to 8 cards + 2 checkpoints each); bug cards now show the right file (Dockerfile, terminal, deployment.yaml, ci.yml) |
| 7 | Install as an app (PWA) | Add to home screen, works offline, optional daily reminder | ✅ live (15 Nov 2026): `learn/manifest.webmanifest` (name "Kramavriddhi Learn", opens `/learn/daily/`), icons in `learn/icons/`, service worker `learn/sw.js` (scope `/learn/`; since 23 Dec 2026: saves only the feed and its files after the first answer, other Learn pages when somebody opens them; a page comes from the network, or from the phone when the network has not answered within 1 second; `?v=` files are downloaded only once; a page is saved only after all its files are saved). Profile card has 📲 Install (one tap on Android Chrome; steps for iPhone and other browsers) and ⏰ Daily reminder = a repeating event in the learner's **own calendar** (Google Calendar link or .ics file), because real push notifications need a server (later, with D5) |
| 8 | Telugu version | Telugu explainer cards and questions | ✅ live (16 Nov 2026): English / తెలుగు switch on the picker and profile card (also `?lang=te` links); all **391 Basic cards** of all 10 skills, all 142 unit titles, skill blurbs and every button/label in Telugu (`learn/daily/te.js`, loaded only in Telugu mode). Code, commands, outputs and backtick text stay English; tech words stay in English letters. Intermediate units show "English for now" (→ **8b**) |
| 6b | Docker, Kubernetes, Ansible, CI/CD Intermediate | Units dk 4–7, k8s 4–6, ans 5–8, ops 4–6 (14 units) to 6–8 cards + 2 checkpoints, same method as Phases 5–6. Gap found 16 Nov 2026: Phase 5 covered only 6 skills | ✅ live (22 Nov 2026): 121 new cards, 14 Intermediate units complete (6 to 8 cards + 2 checkpoints); Compose cards show `compose.yaml` |
| S1 | Reels mode, My notes, Profile (owner asked 16 Nov 2026) | ▶ Reels mode (full screen, one card per swipe, site menu hidden, remembered per phone); 💬 My notes on every card (saved on the phone) + "Ask a doubt" (WhatsApp message with the question and the doubt); 👤 Profile page (`?profile=1`: name + initials avatar, 6 stats, 12-week calendar, skills by level, 11 badges, notes, saved, WhatsApp share). All in English and Telugu | ✅ live (16 Nov 2026). Public comments / public profiles need login + database (decision D5) |
| S2 | Credits 🪙 (owner asked 16 Nov 2026) | Start 10 (+1 per card already right). Earn: +1 right answer, +2 checkpoint, +3 unit complete, +5 daily goal, +1 per right answer in a speed round. Spend (tap twice to confirm): 💡 50/50 = 1 (choice/output), 🔓 Show solution = 3 (all practice cards; not checkpoints or game-break puzzles). A shown solution counts as a miss, returns for review, and is saved in "Solutions I opened" (profile + end card) linking to that reel (`#card=`). Credits in the top bar, profile and intro | ✅ live (16 Nov 2026) |
| S3 | Meme breaks (owner asked 18 Nov 2026) | `learn/daily/memes.js`: 30 original memes (3 per skill, EN + Telugu; no meme templates or film stills), each with a real 📚 lesson. One after every 10 cards from the chosen skills (never right after a game break, no repeats until all seen). 😂 Haha, WhatsApp share, "Turn off memes" (back on in Profile) | ✅ live (18 Nov 2026) |
| S4 | 5 new skills, Basic level, with an expert reviewer (owner asked 23 Nov 2026) | Data Engineering (`de`), Snowflake (`snow`), AWS (`aws`), Google Cloud (`gcp`), Red Hat (`rh`: RHEL + OpenShift); Intermediate and Advanced units planned in tracks.js. Flow: Sonnet writers follow `learn/_review/WRITER.md` → structure/YAML/SQL checks → **expert reviewer** (`learn/_review/REVIEWER.md`) approve/fix per card + memes + game/feature ideas → fixes re-reviewed until all approved → merged. Owner decisions: reviewer approval is enough to publish; good reviewer memes are added automatically; bigger feature ideas go to the owner | ✅ live (23 Nov 2026): 266 cards, 30 Basic units, all approved (round 1: 247 approved, 19 fixed; rounds 2–3 approved the fixes); Telugu for all 266; 15 reviewer memes (EN + Telugu); brand looks for each skill. **Next for these skills:** Intermediate (same flow), reviewer game/feature ideas list (in the session report) |
| S5 | Glossary chips + cloud compare (reviewer ideas 1–2, owner said build all one by one) | `learn/daily/glossary.js`: 188 reviewed terms (EN + Telugu). Bold tech words in explainers and answer explanations get a dotted underline; tap → meaning box (Telugu mode: Telugu + English). 12 cloud ideas show "Same idea in other clouds: AWS · Azure · Google Cloud" with a note that features differ | ✅ live (23 Nov 2026). Reviewer: 169 approved, 19 fixed |
| S6 | Arcade game breaks: "Batch or Stream?" (reviewer idea 3) | New game-break kind 🎯 Arcade (`learn/daily/arcade.js`, swipe engine in app.js): shows only for matching skills (de, az, gcp, aws, snow). 6 rounds (3 Batch + 3 Stream), 7 s each, swipe or tap, why + Next after each, +1 🪙 per right answer, counts for the daily goal. 20 reviewed situations EN + Telugu. Engine reused for the next games (Firewall Bouncer…) | ✅ live (23 Nov 2026). Reviewer: 15/16 approved, 1 replaced, 4 added, 7 s timer, balanced rounds, tap-to-continue |
| S7 | Arcade: Firewall Bouncer, Bill Shock Hunter, Why can’t I open it?, Scan Less Pay Less (reviewer ideas 4–7) | Swipe engine + rules box (Bouncer: 16 visitors, 10 s); new **tap-set** engine (Bill Shock Hunter: AWS/Google Cloud/Azure scenes, 50 s; Scan Less: 3 BigQuery column questions, 35 s); new **chain** engine (detective: RHEL/Apache, Ubuntu/nginx, Docker cases). All in `learn/daily/arcade.js`, EN + Telugu, each reviewed by the expert reviewer (fixes: SELinux `mv` vs `cp`, no numbers on billing tiles, on-demand pricing wording, longer timers) | ✅ live (23 Nov 2026) |
| S9 | Clean-up checklist + Cloud cleaner badge (reviewer idea 8) | After each completed AWS / Google Cloud / Azure unit: 3-item clean-up checklist (reviewed wording: release Elastic IPs / static IPs, Azure "Stopped (deallocated)", only delete practice things); all 3 ticked = +2 🪙 once per unit (`st.cleaned`); 3 checklists = 🧹 Cloud cleaner badge | ✅ live (23 Nov 2026) |
| Q1 | AWS + Google Cloud Intermediate and Advanced, with games, memes and features (owner asked 24 Nov 2026: "go with all, including games and memes") | 19 units (aws.i.07–12, aws.a.13–16, gcp.i.07–12, gcp.a.13–15): 171 cards by 4 Sonnet writers, all approved by the expert reviewer (AWS 72 + 18 fixed; Google Cloud 76 + 5 fixed; round 2 approved all fixes; all AWS src links checked 200). 6 memes m46–m51 (EN + Telugu). 5 arcade games: Watch or Trail? and Filter or Format? (swipe), Least Privilege Locksmith and Leak Hunter (tap-set), 2 AM Pager (chain, own closing tip `outro`). Features: **command builder** card type `cmd` (tap word chips; flag groups accepted in any order; 9 reviewed cards, also used as puzzle breaks), **bug diff** after bug cards, **"Did you delete it?"** reminder on a later day for cloud units finished in the last 7 days (one skip/clean covers all). Game tiles now show `code`. New units are English only for now (like other Intermediate units) | ✅ live (24 Nov 2026) |
| Q2 | Owner: "ask the expert reviewer what next and do it; add an Instagram/YouTube Shorts UX expert" (24 Nov 2026) | **Reviewer roadmap** (do first: de/snow Intermediate, Telugu 8b, then rh). **Intermediate** for Data Engineering (de.i.07–12), Snowflake (snow.i.07–12), Red Hat (rh.i.07–12): 162 cards, all approved (de 47+7 fixed, snow 48+6, rh 37+17, round 2 approved all; rh round 2 fixed 1 more). **Phase 8b done:** Telugu for every Intermediate and Advanced card (614 + 162) → all 1,433 cards in Telugu. 9 reviewer memes m52–m60. **New UX expert** guide `learn/_review/UX_EXPERT.md` (+ local screenshot helpers `dev_state.html`, `dev_frame.html` for headless Edge): 15 changes, 14 built (result scrolls into view + live region, game breaks only from reached cards, sticky Start in picker, open on the lesson not the dashboard, icon-only Learn more on phones, tighter Reels cards + 2-column short answers, ✓/✗ marks + labels, bug-line tap hint, Daily goal done card, intro extras in "More", 360px top bar, Telugu font mix, big Got it, unit progress bar, loading placeholder); UX round 2 approved | ✅ live (24 Nov 2026) |
| 8b | Telugu for Intermediate | The 309 Intermediate cards in Telugu, same method | ✅ done 24 Nov 2026 (Q2); every card since then also has Telugu |
| 9 | User-submitted tasks | Submit form, review queue, credit on the card | ⬜ (needs a decision on how: see section 7; 8b can run any time before or after) |
| 10 | Advanced levels | All tracks | ✅ done 28 Nov 2026: all 15 skills have Basic, Intermediate and Advanced (A1–A4b, all reviewed + Telugu; aws/gcp in Q1) |
| 11 | Challenges and achievement posts | Timed challenge (10 questions, time limit, up to 3 tries, shuffled) after a completed level; achievement card (skill brand look, time, tries, score, Gold/Silver/Bronze badge, check code, caption); share to LinkedIn / WhatsApp / image. Can start with completed **Basic** levels before Phase 10. Mockup approved by owner 15 Nov 2026 | ✅ live 29 Nov 2026: level challenge (10 questions from a finished level, 3 min total, paused during feedback, 3 tries, best kept, practice round after), Gold 9–10 / Silver 7–8 / Bronze 5–6 by score only, 1080×1350 canvas badge image (brand colours, name, check code, "Self-check badge … Not an official certificate"), share: phone share with image / WhatsApp / LinkedIn / Download; feed card when a level is finished, profile chips + "My challenge badges"; designed and approved by the UX expert, wording checked by the content reviewer; EN + Telugu. Local test helper `learn/_review/dev_chal.html` |
| 12 | Achievements feed | Shared Instagram-style feed of everyone's achievement posts, Applaud + Insightful reactions only, "Try this challenge" button. Needs accounts, a database and moderation (decision D5) | ⬜ (after D5) |

## 4. Tracks, levels and units (the syllabus, in teaching order)

Unit count per level is a plan; it can grow. Each unit = about 6 to 8 cards.

### 4.1 Python (`py`) · brand look: python.org
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 print and variables · 2 numbers and maths · 3 strings · 4 input and type conversion · 5 if / elif / else · 6 lists · 7 for loops and range · 8 while loops · 9 functions · 10 dictionaries | ✅ complete: every unit 6 to 8 cards + 2 checkpoints |
| Intermediate | 11 tuples and sets · 12 string methods and f-strings · 13 errors and try/except · 14 files (`with open`) · 15 modules and pip · 16 list comprehensions · 17 default args, *args, **kwargs · 18 classes and objects · 19 virtual environments · 20 JSON and CSV | ✅ complete (Phase 5) |
| Advanced | 21 iterators and generators · 22 decorators · 23 context managers · 24 type hints · 25 testing with pytest · 26 async basics · 27 pandas for data · 28 project structure and packaging | ✅ live 24 Nov 2026 |

### 4.2 Azure Data Engineering (`az`) · brand look: Microsoft Learn
Matches the levels of `/courses/azure-data-engineering/`.
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 cloud basics and the Azure hierarchy · 2 storage accounts and tiers · 3 Data Lake Gen2 · 4 Data Factory pipelines · 5 Azure SQL basics · 6 Power BI basics | ✅ complete: every unit 6 cards + 2 checkpoints |
| Intermediate | 7 Databricks and Spark · 8 medallion and Delta Lake · 9 Synapse · 10 Event Hubs and Stream Analytics · 11 Key Vault and security · 12 Parquet and partitioning | ✅ complete (Phase 5) |
| Advanced | 13 Microsoft Fabric · 14 governance and Unity Catalog · 15 CI/CD for data · 16 Bicep (infrastructure as code) · 17 cost optimisation · 18 monitoring | ✅ live 28 Nov 2026 |

### 4.3 Git (`git`) · brand look: git-scm.com
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 what Git is · 2 init, clone, add, commit · 3 status, log, diff · 4 push and pull | ✅ complete (Phase 4) |
| Intermediate | 5 branches · 6 merge · 7 merge conflicts · 8 pull requests | ✅ complete (Phase 5) |
| Advanced | 9 rebase · 10 stash · 11 revert vs reset · 12 tags and releases · 13 team workflows | ✅ live 24 Nov 2026 |

### 4.4 Linux (`lx`) · brand look: ubuntu.com
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 files and folders · 2 reading files · 3 permissions · 4 users and sudo | ✅ complete (Phase 4) |
| Intermediate | 5 processes · 6 services (systemctl) · 7 packages (apt) · 8 networking commands · 9 shell scripts | ✅ complete (Phase 5) |
| Advanced | 10 cron · 11 logs and journalctl · 12 SSH keys · 13 troubleshooting a slow server | ✅ live 24 Nov 2026 |

### 4.5 SQL (`sql`) · brand look: Microsoft Learn (teal)
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 SELECT and FROM · 2 WHERE · 3 ORDER BY · 4 COUNT, SUM, AVG | ✅ complete (Phase 4) |
| Intermediate | 5 GROUP BY and HAVING · 6 JOINs · 7 subqueries · 8 INSERT, UPDATE, DELETE | ✅ complete (Phase 5) |
| Advanced | 9 window functions · 10 CTEs · 11 indexes and performance · 12 star schema modelling | ✅ live 24 Nov 2026 |

### 4.5b Power BI (`pbi`) · brand look: Microsoft Learn with the Power BI yellow band (#F2C811, dark text)
Added 15 Nov 2026 at the owner's request.
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 what Power BI is · 2 getting data · 3 Power Query basics · 4 visuals and charts · 5 filters and slicers · 6 publish and share | ✅ complete: every unit 6 cards + 2 checkpoints |
| Intermediate | 7 data modelling and relationships · 8 DAX basics: measures and columns · 9 CALCULATE and filter context · 10 time intelligence · 11 row-level security · 12 refresh and gateways | ✅ complete (Phase 5) |
| Advanced | 13 performance tuning · 14 composite models and aggregations · 15 deployment pipelines and Git · 16 Power BI in Microsoft Fabric · 17 paginated reports · 18 governance and sensitivity labels | ✅ live 28 Nov 2026 |

### 4.6 Docker (`dk`) · brand look: docs.docker.com
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 images vs containers · 2 run, ps, stop · 3 Dockerfile | ✅ complete (Phase 6) |
| Intermediate | 4 volumes · 5 networks · 6 Docker Compose · 7 registries | ✅ complete (Phase 6b) |
| Advanced | 8 multi-stage builds · 9 image size and security | ✅ live 24 Nov 2026 |

### 4.7 Kubernetes (`k8s`) · brand look: kubernetes.io
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 cluster, node, pod · 2 kubectl basics · 3 deployments | ✅ complete (Phase 6) |
| Intermediate | 4 services · 5 ConfigMaps and Secrets · 6 scaling | ✅ complete (Phase 6b) |
| Advanced | 7 ingress · 8 Helm · 9 RBAC · 10 AKS on Azure | ✅ live 24 Nov 2026 |

### 4.8 Ansible (`ans`) · brand look: Ansible docs
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 inventory · 2 ad-hoc commands · 3 playbook structure · 4 apt, copy, service | ✅ complete (Phase 6; full game "Fix the Playbook" ✅) |
| Intermediate | 5 variables · 6 handlers · 7 templates · 8 loops and conditions | ✅ complete (Phase 6b) |
| Advanced | 9 roles · 10 Ansible Vault · 11 Galaxy · 12 testing idempotency | ✅ live 24 Nov 2026 |

### 4.9 DevOps and CI/CD (`ops`) · brand look: Microsoft Learn (green)
| Level | Units in order | Status |
|---|---|---|
| Basic | 1 what DevOps is · 2 environments (dev, staging, prod) · 3 continuous integration | ✅ complete (Phase 6) |
| Intermediate | 4 pipeline YAML (GitHub Actions / Azure Pipelines) · 5 test stages · 6 artifacts | ✅ complete (Phase 6b) |
| Advanced | 7 blue-green and canary releases · 8 infrastructure as code · 9 monitoring and SRE basics | ✅ live 24 Nov 2026 |

## 5. What is live now (inventory)

| Page | URL | Notes |
|---|---|---|
| Hub | /learn/ | "Start learning, free" on the first screen, Telugu link, 5 skill chips (`?skill=`), Quick games (Cloud & DevOps, Python) |
| Learn feed | /learn/daily/ | Skill picker (one-tap "Start with Python", popular skills first), unit-by-unit feed (skills take turns), daily goal of 6 cards, streak, Path view per skill, checkpoints + "I know this" test-out, likes, saves, share links `#card=<id>`, Learn more links. 1,945 cards in 219 units, 15 skills, all 3 levels (check.js prints the card count). Old day-based feed retired 15 Nov 2026 |
| Interview Prep | /learn/daily/?interview=py | 120 questions: py, sql, lx, az, aws. An `?interview=<skill>` link also works for a brand-new visitor |
| Skill pages | /learn/skills/ | Hub + 15 public pages built from tracks.js |
| Cloud & DevOps | /learn/devops/ | 2 games + 4 of the feed's arcade games (information only) |
| Build the Data Pipeline | /learn/devops/azure-data-pipeline/ | 5 levels |
| Fix the Playbook | /learn/devops/ansible-fix-the-playbook/ | 5 levels |
| Python | /learn/python/ | 2 games + links to the Python feed and Python Interview Prep |
| Fix the Code | /learn/python/fix-the-code/ | 5 levels, built-in mini Python runner |
| Guess the Output | /learn/python/guess-the-output/ | 5 levels, 16 programs |

Files: `learn/common/learn.css` (all styles, versioned `?v=`), `learn/common/learn.js` (storage, analytics, stars, share), `learn/daily/tracks.js` (all feed content: tracks → units → cards with IDs), `learn/daily/app.js` (feed engine), `learn/_src/` (page bodies + `compose.py` that builds the HTML pages).
How the feed page loads (23 Dec 2026): the skill list is already in the page, in English and Telugu (`learn/_src/prepick.js` makes it from `pickerHtml()` in app.js), and early taps are repeated when the app is ready; memes, games and word meanings come after the first card (`<template id="later">` in `body_daily.html`, `loadLater()` in app.js), Analytics after them; a first visit uses the phone's own fonts, later visits the saved brand fonts. A new script for the feed that is not needed for the first card belongs in that template.
Browser storage keys: `kv-learn-pipeline`, `kv-learn-playbook`, `kv-learn-py-fix`, `kv-learn-py-output`, `kv-learn-feed` (feed: chosen tracks, done cards by ID (first answer), likes, saves, streak, cards per day, `review` {id: {due day, step}}, `mastered` count, `gb` {speed|puzzle|full: {p played, l liked, s skipped}}, `gbLast`). Old `kv-learn-daily` is read once to carry over the streak.
Analytics events: `game_start`, `level_complete` (feed: per unit, with `unit_id`), `track_select` (quick: 1 = one-tap start), `daily_goal`, `daily_learn_more`, `unit_test_out`, `review_answer`, `game_break` (kind, action: play/done/skip/open).

## 6. Rules for every update

1. Read this file first. Pick the next ⬜ item in the phase order; do not jump ahead.
2. Facts must be correct: run every Python card in real Python, parse every YAML card, check every link returns 200, and use official docs for cloud facts.
3. Never change the ID or meaning of a published card; add a new one instead and mark the old one 🔁.
4. Test on phone-sized screens (360 and 375 px) in light and dark mode, and in Reels mode, before publishing. `learn/_src/ui_check.js` finds faint text, small tap areas and answers below the screen (how to use it: top of that file). Reload after switching light/dark. `node learn/_src/tap_test.js` tries real finger taps in its own invisible browser; `node learn/_src/app_test.js` tests the first visit, offline use, updates and missing files. After a change of `sw.js`, or of the files the feed loads, also run `node learn/_src/upgrade_test.js` (a learner with the published app gets the new one) and `node learn/_src/speed_test.js` (slow 4G and a cheap phone). Run them one after the other: together they slow each other down.
5. **Never type a `?v=` number.** Write `?v=auto` in `top.html` / `body_*.html`. Before every commit run `python learn/_src/stamp.py && node learn/_src/check.js`. stamp.py rebuilds all pages (it runs compose.py and skill_pages.py) and sets every version from the file's contents; check.js must print OK (cards, Telugu, code display, links, versions). Fix what it reports; do not skip it.
6. Then `git add learn/` only, commit with the Co-Authored-By trailer, push, and check the live URL.
7. Add a line to the change log (section 9) and update the status marks.
8. To add content: write the new cards in a file shaped `{ 'py.b.03': [cards] }` and run `node learn/_src/merge_cards.js learn/daily/tracks.js <file>`. It appends with the next IDs and refuses to change old cards. Every unit needs one `learn` card and, once it is complete, 2 `check` cards. The `interview-*.js` files have no source JSON in the repo: edit them directly (answers 40 to 100 words, 3 to 5 points).
9. How Phase 4 content was made (reuse this): a Sonnet helper drafts cards with `verify` fields (SQL: SQLite setup/query/rows; shell/git: bash script + expected output); the main session runs them for real, reads every concept card, checks cloud facts on Microsoft Learn, strips `verify`, then merges.
10. Only say what an official source confirms. If a number (copies, limits, counts) is not stated on the official page, leave it out.

## 6b. Reviewer ideas (23 Nov 2026)
All 8 built and live (S5–S9). Not built yet (also UX r2-4: `defer` for memes/arcade/glossary + preload te.js): Pipe Plumber, Warehouse Wake-Up, Least Privilege Lockers, Star Builder, Command Builder, Terminal peek, Copy-query button.

## 6c. Reviewer plan, 30 Nov 2026 ("what next")

| Id | Step | Size | Owner decision? |
|---|---|---|---|
| N1 | Expert audit of the 821 older cards (facts, freshness, links, balance) | L | ✅ done 30 Nov 2026 |
| N2 | Per-card answer analytics and a monthly 'hardest cards' fix list | S | no, can start |
| N3 | Interview Prep mode per skill | M | ✅ first 5 skills live 5 Dec 2026 (py, sql, lx, az, aws) |
| N4 | Learning-science upgrades: mixed practice, confidence check, explain-it-back, role map | M | no, can start |
| N5 | SEO and share pages: one public page per skill (English + Telugu) | M | ✅ done 30 Nov 2026 (English only, owner 6d) |
| N6 | New skill: Generative AI and LLM basics (then choose the next new skills) | L | yes: Which new skill first: AI basics (Generative AI), Data Structures for placement tests, Excel, Terraform, or Java? (Suggested order: AI, then Data Structures, then Excel.) |
| N7 | Mini capstone project per skill (a portfolio piece for the resume) | L | owner 30 Nov 2026: LAPTOP ONLY (no cloud accounts). Was: For cloud skills (AWS, Azure, Google Cloud, Snowflake), should projects ask students to open a free cloud account (it needs a debit/credit card and can cost money if they forget to delete things), or keep all projects on their own laptop only? |
| N8 | Accessibility pass + Telugu 'Listen' button | M | owner 30 Nov 2026: phone's own voice is fine. Was: Is the phone's own computer voice okay for the Listen button, or do you want a real recorded Telugu voice later (much more work)? The accessibility fixes can start without this answer. |

## 6d. Owner decisions, 30 Nov 2026 (read before any new work)

- **English first.** New lessons, units and features are written in **English only**. Keep the existing Telugu (all 1,941 cards, UI) as it is: do not remove it, and do not translate new lesson cards. Telugu is added only for **fun things**: memes, game text, Chiku's messages. (Owner: "focus only on English, make in Telugu which creates some fun, that's it.")
- **Make Learn public.** Next focus: one public page per skill that Google can find, sharing, social posts (via the social sessions), and feedback.
- N7 projects: laptop only. N8 Listen button: phone voice is fine.

## 6e. Full audit, 7 Dec 2026: the build plan (do these batches in order)

Owner: "audit everything, assign an expert reviewer and suggest ideas". 6 read-only experts (2 content, UX, engineering, product/learning science, site checker) + a decision reviewer; serious claims checked by hand. **Full report, decision table (63 items) and expert JSON: `learn/_review/audit-2026-12-07/REPORT.md`.** Item numbers below refer to that table. The GitHub repo is public: never write how the 2 security bugs work in commits or files until they are fixed.

| Batch | Items | What | Status |
|---|---|---|---|
| 1. Safety + wrong cards | 1, 2, 7, 3, 4, 5 | 2 security bugs (backup restore trusts the file; unusual link values can kill the feed), friendly failure handling (reset only on a tap, with confirm + backup offer), 4 cards missing their table rows, lx.a.13.6 + lx.a.10.9, ~20 made-up wrong options (rh, dk, k8s). **Done 11 Dec 2026:** 37 cards fixed EN+TE (31 with made-up options, 4 table cards, 2 Linux), all reviewer-approved; message bar UX-approved | ✅ done |
| 2. Safety net + honest wording | 56, 57, 6, 8, 9, 10, 11, 12, 13 | `learn/_src/check.js`, automatic `?v=` stamps, remove "28 of 28 ready / planned / new units arrive" text, RHEL 10 + OpenShift SCC wording, ingress-nginx card, aws.ip.14, az.b.06.6 (new card) + pbi/de/snow/aws wording, small nits (pandas, chmod 777, meme hyphens, HCL tag, utf-8 card), Synapse vs Fabric. **Added 11 Dec (found in Batch 1 tests):** 4 cards where only the right answer is styled differently from the wrong options, which gives it away (lx.a.10.8, rh.b.03.8, sql.a.11.3, dk.b.01.9); make all 4 options the same style, EN+TE, reviewer. **Done 17 Dec 2026**, plus 2 live bugs found while testing (see the change log) | ✅ done |
| 3. Quick UX wins | 15, 16, 17, 18, 19, 20, 21, 23, 24 | Cards top-aligned, hub Start on the first screen, "Not sure? Start with Python", taps always answer, contrast/44 px/dark mode, screen-reader verdict, date '7 Dec 2026', top-bar labels, fewer buttons before answering, Interview page, old games link back, options without backticks, plus the small finds of 11 to 22 Dec. **Done 22 Dec 2026** (see the change log). The 23 "answer looks a little different" cards needed no edit: the app now shows options so that the look never points at the answer (`optBoxed` in app.js) | ✅ done |
| 4. Speed | 25 | Lazy-load memes/arcade/glossary, no font preload on /learn/daily/, lighter SW precache. **Added 22 Dec:** remove unused styles of the first version from learn.css (.chip, .dhead, .highlights, .daychip, .pdots, .streak-big). **Done 23 Dec 2026** (see the change log). The largest part that is left is the lesson file itself, tracks.js 215 KB and te.js 238 KB: item 26 in Batch 7 | ✅ done |
| 5. Discovery, sharing, habit | 27, 28, 14, 30, 31, 61, 62, 22, 34, 35 | Crawlable intro + skill links, skill pages (top-10 interview Qs, related skills, Try one question; no FAQ JSON-LD), Learn more links + "Facts checked" only where re-checked, share result text + progress card, challenge a friend, English Listen, welcome back, streak shield + 1/3/6 goal, mix review | ⬜ next |
| 6. Content expansion | 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 54, 55 | SQL + Linux gaps first; AWS (DynamoDB, S3 classes, SQS/SNS), BigQuery, CI/CD secrets, Docker/K8s debugging, RHEL 10 unit (say `restricted-v3` too for newer OpenShift; open the official page in a browser, docs.redhat.com blocks scripts), glossary +30, interview sets de → git → pbi → dk → k8s → ops, ... (one skill per commit, reviewer per unit) | ⬜ |
| 7. Bigger engine changes | 26, 29, 32, 36, 50, 51, 52, 58, 63 | Per-skill content files (after check.js), 2 role paths, Question of the Day, explain-it-back trial, read-the-error cards, arcade games, 2 laptop projects, CSP meta, offline per skill | ⬜ |
| Waiting | 33, 53, 59, 30 images | Owner answers D6–D9 below; Main for consent/privacy page (item 60 sitemap lastmod ✅ done by Main 7 Dec) | ⏳ |

How 6c fits: N2 = item 33 (owner decides, D6); N4 = items 35 + 36 (Sure/Not sure deferred); N6 = item 53 (owner); N7 = item 52 (start with 2 projects); N8 = items 19 + 62. False alarm: az.a.14.4 (Purview) is correct per Microsoft Learn.

## 7. Open decisions (need the owner's answer)

| # | Question | Options | Recommendation |
|---|---|---|---|
| D1 | Which tracks first in Phase 2? | any two from section 4 | ✅ **Decided 15 Nov 2026: Python + Azure Data Engineering** |
| D2 | Keep the day-based streak after tracks arrive? | keep "Daily mix" / remove | ✅ **Decided: keep.** Built as a daily goal of 6 cards from the chosen tracks; streak grows when the goal is met |
| D3 | Can users skip a unit they already know? | yes with a short test / no | ✅ **Decided and built (Phase 2):** "I know this" on a unit header; all checkpoints right skips the rest of the unit (skipped cards do not count toward the daily goal) |
| D4 | How will users send their own tasks (Phase 9)? | Google Form / GitHub issue / own backend with login | Start with a Google Form; move to accounts only if many people contribute |
| D5 | Accounts and login? | none (progress on the phone) / login | None for now; needed later for cross-device progress, likes and contributions |
| D6 | (audit item 33) May Learn send an anonymous "card id + right/wrong" event to Google Analytics to find the hardest cards? No names or personal data. | yes / no | Yes, after the privacy note (item 59) |
| D7 | (audit item 53 = N6) Next new skill: Excel + data analysis, or AI basics? | Excel first / AI first | Product expert: Excel first (huge audience, stable facts, leads into SQL → Power BI → Python), AI second |
| D8 | Google Form for a per-card "Report a problem" link? | make a form / not now | Make one (card id goes in the link) |
| D9 | (audit item 30) Per-skill share images for Instagram/WhatsApp? | yes / not now | Yes for the 3 promoted skills first |

## 8. Ideas parking lot (not scheduled yet)

Cleaned up 7 Dec 2026 (audit item 61): dropped the certificate-style badge (owner rule: badge, never certificate) and the weekly leaderboard (needs a server, easy to cheat); "Interview mode" is done for 5 skills (more sets are audit item 45).
- "My progress card" share image, labelled "self-check, not a certificate" (audit item 30).
- Short-to-card deep links: each YouTube Short / Reel ends with a `#card=` link to try that card (with the social sessions).
- Explainer reels as short animated cards (the scheme videos pipeline could make matching YouTube Shorts).
- A finished learner has no cards left for the daily goal, so the streak stops: let Interview Prep or a practice round count (idea, 17 Dec 2026).
- Game ideas taken off the "Coming soon" lists 17 Dec 2026 (never scheduled): Stack the Cloud, Which Service?, Hot/Cool/Cold/Archive, Inventory Sorter, Run it Twice (idempotent or not), Module Match, Bug Hunt, Dictionary Detective, Loop Robot.
- First visit on a slow network (UX expert, 23 Dec 2026, optional): a second line on the "Lessons could not load" card for when Reload does not help; a slightly smaller Telugu title in the "Not sure? Start with Python" box if it needs 3 lines on a real phone with Noto Sans Telugu.
- Whole-sentence answer options are shown in the code font; a normal font would read better, but the data does not say which options are code (UX expert, 22 Dec 2026).
- New mini games: SQL query builder first (job value); Linux terminal simulator, Git branch puzzle, Kubernetes YAML fixer later (see audit item 51).

## 9. Change log (newest first)

| Date | Change |
|---|---|
| 23 Dec 2026 | **Audit Batch 4 done: speed** (owner: "Start Batch 4"). Measured with `speed_test.js` (slow 4G, a phone 4 times slower than this laptop), before → after: **new visitor** sees the skills after about 2 s (was 7.5) and the app is ready after about 4 s (was 6.6); **in Telugu** 1.9 to 2.7 s (was 8.6); **shared card** 4.6 s (was 7.6); **returning learner** 1.9 s (was 2.4) and downloads nothing before the first card (was 181 KB). Downloaded before the app starts: 342 KB (was 826). **How:** the skill list is part of the page and answers taps at once; memes, games, word meanings, brand fonts and Analytics come after the first card and never move what is on screen; cards far below the screen are not laid out yet (not on iPhones); 31 unused styles removed; `sw.js` saves only the feed and its files, and on a bad network the saved lessons open after 1 second. **Also fixed:** when a file does not arrive the page says so instead of showing grey boxes for ever; the ring of a review card, the stretched REVIEW label in Reels mode, 50/50 and Solution on one line at 360 px, short answers with their tick on one line, a long Telugu word in the heading. A fault of the new version found by the tests before the release: a jump to a far card stopped 266 px too low, because cards get their real height only near the screen; `slideTo()` now asks for the card's place in every frame. **Second release the same day:** a tap that lands while the page is still sliding (the second tap of a double tap on Next, or a slow phone) answers nothing and the slide goes on; since 22 Dec it could pick an unread answer or bring the old card back. **Tests:** new `app_test.js`, `upgrade_test.js`, `speed_test.js` and their helper `test_browser.js`; `tap_test.js` has new checks (far jumps, Reels switch, taps on a moving page), and its check "a finger stops the slide" had tested nothing since 22 Dec, now it does. UX expert approved; one new Telugu line approved |
| 23 Dec 2026 | **Audit Batch 5, steps 1 and 2 of 4 live.** Step 1 (items 27, 28): the 15 public skill pages have a question to try, interview questions, what to learn next and data for Google; the feed page has an About block; new `pages_test.js`. Step 2 (items 22, 34, 35): 1, 3 or 6 cards a day, streak shields, welcome back at the right card, new goal card, mixed practice; fixed: an app left open overnight counted the next morning for the day before; new `habit_test.js`. **Next:** step 3 (items 30, 31, 62: challenge a friend, progress picture, Listen), step 4 (item 14: official links, "Facts checked" dates). |
| 22 Dec 2026 | **Audit Batch 3 done: quick UX wins** (owner: "ok go"). **First visit:** the hub's Start button moved from 905 to 362 px on a 667 px screen, with a Telugu link and 5 skill chips; the picker offers "Not sure? Start with Python" and shows popular skills first. **Cards:** only Share and Save before an answer (an explainer keeps Learn more), the rest comes with the answer; options show no backticks; all four answers are on a 360 x 640 screen on 1,234 of 1,300 quiz cards (was 1,151). **Taps:** focus moves by itself only for keyboard and screen-reader users, hover colours only on devices with a mouse, right/wrong is announced exactly once; Next slides to the next card in 0.26 s (was 0.42 s) and the page stops when a finger touches it (it kept moving before). **Top bar:** labels today / streak / credits for the first 3 learning days; the brand name is no longer cut at 360 px. **Colours:** all text on cards of all 15 skills measured, light and dark, before and after an answer, and every miss fixed. Old dark-mode bugs found on the way: Snowflake cards stayed white, "Mock interview" and the meme Skip button were invisible, "Not quite." was too dark. Also: Ansible and Red Hat meme badges showed no letter, Interview Prep starts at its top with a slim button bar, dates like 13 Dec 2026, old games link to their skill, all-done card without "Where next?", memes m62, m84, m87 without backticks. `check.js` has 3 new rules (meme backticks, number of skills on the hub, hover rules); new test helpers `learn/_src/ui_check.js` and `learn/_src/tap_test.js`. New wording on screens that already are in Telugu got its Telugu (7 lines + the hub link). UX expert and Telugu reviewer approved |
| 22 Dec 2026 | **Shared-card strip fixed** (found while checking the 17 Dec release live). The strip above a `#card=` link was squeezed into 3 narrow columns on phones; now the label and the "Change skills" button sit side by side with the sentence below, and the label no longer repeats the skill and unit (the card header shows them). A learner's own saved card no longer says "A friend shared this card". In Reels mode the strip was dark text on black (the button was invisible); it now has the end card's paper box. **Telugu:** 4 screen lines whose English changed on 5 Dec got their Telugu back (shared-card sentence, welcome line, "Ask a friend" and its help line); 8 unused Telugu lines removed. `check.js` now fails when a Telugu screen line's English text is gone. About 80 newer screen texts (Interview Prep, My data, backups) stay English only by the owner's English-first rule (30 Nov), so they are not a bug. UX expert and Telugu reviewer approved |
| 17 Dec 2026 | **Audit Batch 2 done + freshness check** (owner: "Yes, start Batch 2"; on 17 Dec the owner asked every session to check its area). **Tools:** `learn/_src/stamp.py` (automatic versions, rebuilds every page) and `learn/_src/check.js` (safety check, tested by breaking things on purpose); see rule 5. **Wording:** no more "units ready / planned": the picker shows "28 units · 252 cards", My skills shows "3 of 9 units done", and the end card has 3 honest states (all caught up, goal done, last units still open). **Cards:** 19 changed, 4 new (k8s.a.07.9 ingress-nginx retired, aws.b.06.10 Free Tier, py.i.14.11 encoding, az.i.09.9 Synapse today); az.b.06.6 was rebuilt with the same id; memes m5, m44, m60, m99; glossary "data warehouse"; interview aws.ip.14 and az.ip.15. Total 1,945, all EN+TE, approved by the content and Telugu reviewers. `yum` on RHEL 10 is only indirectly confirmed as another name for `dnf`. **2 old live bugs fixed:** 42 cards and 3 interview questions showed `&#39;` instead of a quote mark in code; 42 "What does it print?" cards never showed their own question, often with the table rows needed to answer (10 more only repeated the label, so their question was removed). Shared and "Ask a friend" texts keep the code exactly (`**` was lost) and now include it. An `?interview=` link opened the skill picker for new visitors; fixed. **Freshness:** 16 facts most likely to change were re-checked on official pages (nothing out of date), 23 outside links work, GitHub Actions versions are the newest; the "Coming soon" lists on /learn/devops/ and /learn/python/ were replaced with what exists today. UX expert approved |
| 11 Dec 2026 | **Audit Batch 1 done** (items 1, 2, 7, 3, 4, 5; owner: "Yes, start Batch 1"). Safety: saved progress, backup files and link values are now checked and cleaned before use (details stay private; see the audit report). Restore is all or nothing (if the phone cannot store the backup, the old progress is put back). The 4 old games clean their saved stars. Friendly failures: a message bar with Reload; if Learn keeps breaking, **Fix Learn** offers 1. Download a backup, 2. Reset Learn (confirm, "Keep my data" is the safe default, a warning if no backup was made, and a hint after the reset says how to restore). The backup says "downloaded" only when something was saved, and uses the phone's own date. A "Lessons could not load" card when the lesson file fails, and a one-time warning when the phone cannot save. Cards: 37 fixed EN+TE: de.b.02.6, de.b.03.6, de.i.07.3, gcp.b.05.5 got their table rows; lx.a.13.6 (`head -n 6`) and lx.a.10.9 (path); 31 rh/dk/k8s cards with made-up wrong options now use real commands that do something else. Content reviewer and Telugu reviewer approved all 37 (2 rounds); the UX expert approved the message bar after 3 fixes. Tested: attacks, restore, real reset, 25 card renders EN+TE, old games, hub pages. Versions: learn.js v7, learn.css v53, app.js v57, tracks.js v17, te.js v31, game.js pipeline/playbook v3, py-fix/py-output v2. |
| 7 Dec 2026 | **Full audit** (owner: "audit everything, assign an expert reviewer and suggest ideas"): 6 read-only experts + decision reviewer → 63 items, build plan in **6e**, report in `learn/_review/audit-2026-12-07/`. Scores: content accuracy 9, interview answers 9, feedback 8, first 5 s 6, speed 5–6, security 4 (2 fixable bugs, details private until fixed), coverage for jobs 6. Checked by hand: the 2 security bugs, 4 cards without table rows, 2 wrong Linux cards, made-up wrong options, meme hyphens, the tap/focus cause; Purview card confirmed correct. All 77 internal links OK, no console errors, site check passed (155 pages). Parking lot cleaned (item 61). No live code changed |
| 6 Dec 2026 | **Self-hosted fonts** (owner: "Yes, download fonts"): Bricolage Grotesque, Source Serif 4 (latin + latin-ext) and Noto Sans Telugu (telugu subset, Telugu mode only) in `learn/fonts/` with their OFL licences; `learn/common/fonts.css` + `fonts-te.css`; no Google Fonts requests from Learn pages; SW cache kv-learn-3, font files cache-first. Live commit 1f48bb6 |
| 5 Dec 2026 | **Launch fixes (Main's 2 Dec plan, owner: 'Yes, launch fixes').** Speed: service worker registers only for returning learners or after the first answer (`KVLearn.enableOffline`), never precaches te.js or interview files (cache kv-learn-2), Noto Sans Telugu loads only in Telugu mode (daily head script). Shared `#card=` links add that card's skill and show the card first with 'Change skills'. First visit: no zero-stats row. Profile '🔒 My data': backup download, restore (with confirm showing the backup date), Delete my data (confirm; clears kv- keys, caches, service worker). 'Ask a doubt' → 'Ask a friend'. Friendly error banner + events js_error, first_card_seen, first_answer, shared_open. Hub text rewritten. rh.a.15.1: 'not made or endorsed by Red Hat'. UX quick check: 2 musts fixed. **Not done, waiting on owner answers:** Google Form for 'Report a problem' (card id), per-skill OG images for the 3 promoted skills, consent snippet, self-hosted fonts (needs a download OK) |
| 5 Dec 2026 | **Owner: buddy is each learner's helper (own name, simple + meme messages) + Interview Prep.** UX expert designed all three. (1) **Rename**: pencil in Chiku's sheet, Edit in profile, one-time offer after the first goal; 1–12 letters/digits in any script (Telugu ok), cleaned, stored st.buddy.name (default Chiku/చికూ via tr). (2) **Meme messages**: max 1 a day from the learner's skills (not on the first study day), teaser bubble 'Show 😂' on a 5-right streak or 45 s after the goal → bottom meme card (Why it's true, Haha, share, turn off); obeys 'Memes in my feed'. (3) **Simple messages** (in-app only): 25-min eye break, late-night note, 4 feature tips once each, interview revisit nudge. (4) **Interview Prep** (N3, English only): `?interview=<py|sql|lx|az|aws>` own screen; 120 questions (24 per skill) written by 2 writers, reviewed (Azure/AWS 18 fixed incl. **Lambda max timeout is now 1,800 s**, Stream Analytics → Power BI retiring; Py/SQL/Linux 20 fixed; round 2 fixed 2) → `learn/daily/interview-<id>.js` built by `python learn/_src/iv_build.py`; think aloud (optional 60 s timer) → model answer + key-point checklist → Got it/Partly/Missed → spaced revisit (st.iv: 1/3/7/14 days); mock round (5 mixed, 90 s timer, pause); readiness in profile ('practice, not a test'); entries: Chiku's sheet, profile, end card after goal, skill pages. UX round 2: 2 musts fixed (Start and timer in the sticky bar) + shoulds. Chiku's new lines also in Telugu (fun, per 6d) |
| 30 Nov 2026 | **Owner: English first + make Learn public (6d).** N5 done: public skill pages `learn/skills/` (hub + 15 pages) built by `python learn/_src/skill_pages.py` from tracks.js (title/description, How it works, 3 sample cards, full syllabus, Course JSON-LD, Start button → `/learn/daily/?skill=<id>` which adds that skill and opens the feed; event `skill_link`). Hub link on /learn/. Telugu-mode note for English-only units now says 'This unit is in English.' Sitemap entries requested from Main (Website & Schemes owns sitemap.xml). **Rerun skill_pages.py whenever cards change.** |
| 30 Nov 2026 | **N1 audit done** (reviewer plan 6c): 5 expert reviewers audited all 821 older Basic+Intermediate cards of py, az, pbi, git, lx, sql, dk, k8s, ans, ops (code run, docs checked): 104 fixed + round 2 (7 re-fixed) + ops.a.08.7 = 105 cards replaced by id (`learn/_src/replace_cards.js`), Telugu redone for all 105. Main finds: GitHub Actions versions (now checkout@v7, upload-artifact@v7, download-artifact@v8 everywhere), Stream Analytics → Power BI output retiring 31 Oct 2027, Power BI 'dataset' → 'semantic model', kubectl autoscale `--cpu=80%`, a Service without ports, git output cards missing `-q`, many made-up commands in wrong answers (rule now applied everywhere: wrong answers must be real things that do something else). Removed unused `src` from 180 aws/gcp cards (−14 KB). Card-type gaps noted per skill for later |
| 29 Nov 2026 | **Pipe Plumber** arcade game (type `plumb`, reviewer idea; owner: "Pipe Plumber game"): 6 levels (batch ETL, ELT, watermark incremental, quality gate, Kafka streaming, CDC), written by a writer agent, reviewed (4 levels fixed, incl. level 4 order), UX expert design + round 2 (4 musts fixed: 1-column tray, one-screen fit with sticky valve, single status line, focus). No timer, stars by tries, coins only for new stars, Chiku reactions, EN + Telugu. Engine in app.js "Arcade type 'plumb'". UX round 3 approved (live test, EN + TE); polish: valve bar sticky only when full, Why this order closed, smaller 4-letter glyphs, the same arcade game only once per loaded feed while others remain |
| 29 Nov 2026 | **Buddy Chiku + small features** (owner: "add a buddy parrot or peacock for navigation and notifications, with realistic animation"; parrot chosen: it talks, fits a corner). UX expert designed behaviour (scratchpad b1_ux_design.json); an illustrator agent drew an original ring-necked parrot SVG with named parts + CSS states (idle breathing/blink/head look, talk, happy hop, celebrate, think, sleep, peek; reduced-motion poses) in `learn/_src/parrot.svg.html` + `parrot.css`; engine `learn/_src/buddy_src.js` → `python learn/_src/buddy_build.py` → `learn/daily/buddy.js` (window.KVBuddy). Chiku sits in the top bar (replaces the profile icon; Hide Chiku brings it back), speaks at calm moments only (6/day, 2 tips, 45 s gap, auto-quiet), "Where to?" sheet (continue, reviews, challenge, drill, clean-up, profile, skills, Reels, language; dialog, Esc/back closes), settings on profile. Features: Copy button on code (safety note), Pocket CLI drill (from finished cmd cards), deferred scripts + te.js preload (version read from app.js by compose.py). UX round 2: 3 musts fixed (no bubbles without a visible bird, drill choices one column, bubbles only close on a real scroll) + 4 shoulds; EN + Telugu |
| 29 Nov 2026 | **Phase 11 done** (owner: "Challenges and badges", call it a badge, not a certificate): UX expert designed the flow (scratchpad c1_ux_design.json) → built in app.js ("Phase 11: level challenge" block; state `st.chal['<track>-<level>']` = tries, best, last, run) + learn.css → content reviewer fixed 4 wording points (check-code text more modest, practice quit text, clock-pause rule, Gold line) → UX round 2 found 1 must (answers worked while the Quit box paused the clock) + 4 should, all fixed → round 3 found the code hanging indent shifted Python lines (removed; plain wrap), approved. 2 new profile badges (First challenge badge, Gold challenge). +5 🪙 first Bronze, +5 first Gold per level. Events challenge_open/start/done/share (no name or code) |
| 28 Nov 2026 | **Phase 10 done.** A4b (owner: "DE/Snowflake/Red Hat"): Advanced for Data Engineering (de.a.13–16: data contracts, cost/performance, Kafka, dbt; 36), Snowflake (snow.a.13–15: sharing, Snowpark, security; 28), Red Hat (rh.a.13–15: Ansible for RHEL, OpenShift routes/security, RHCSA-style practice; 28) = 92 cards; reviewer: de 16+20 fixed (mostly moved links; real dbt contract YAML + Kafka CLI), snow 20+8, rh 19+9; round 2 fixed 2, all approved. Found: RHCSA EX200 is now RHEL 10 (rh.a.15 says practice questions, not exam questions); Snowflake shares allow only secure views by default; docs.redhat.com 403s scripts. Warehouse Wake-Up swipe game (scale up vs out). Telugu for all (1,941 cards, 219 units, none empty); memes m91–m99 |
| 28 Nov 2026 | Phase 10 A4a (owner: "Azure/Power BI Advanced next"): Azure Data Engineering Advanced (az.a.13–18: Fabric, Unity Catalog, CI/CD, Bicep, cost, monitoring; 53 new) + Power BI Advanced (pbi.a.13–18; 54) = 107 cards. Writers had no web access, so the expert reviewer checked every fact and URL on today's pages: az 31+22 fixed, pbi 38+16; rounds 2–3 approved all. Found: **Purview data governance (Data Map) is retiring** (no new accounts, maintenance until 12 Nov 2027; no older Learn card mentioned it); Fabric Git/deployment pipelines for semantic models and paginated reports still preview (left out); Performance analyzer URL moved. Telugu for all (1,849 cards); memes m85–m90 |
| 24 Nov 2026 | Phase 10 A3 (owner: "Docker/K8s Advanced next"): Advanced for Docker (dk.a.08–09), Kubernetes (k8s.a.07–10: Ingress, Helm, RBAC, AKS), Ansible (ans.a.09–12: roles, Vault, Galaxy, idempotency), DevOps (ops.a.07–09: blue-green/canary + feature flags, IaC/Terraform, SRE) = 118 cards, YAML parsed; expert reviewer: dk/ops 34+11 fixed (+1 feature-flag card), k8s 29+7, ans 25+11; round 2 fixed 3 more, all approved. Notes: ingress-nginx is retired (examples use Traefik/Contour, Gateway API recommended); action tags `actions/checkout@v6`, `hashicorp/setup-terraform@v4` (re-check in weekly fact checks); docs.ansible.com links now redirect to /projects/ansible/. Telugu for all (1,742 cards); memes m73–m84 |
| 24 Nov 2026 | Phase 10 A1+A2 (owner: "Advanced levels next"): Advanced for Python (py.a.21–28, 73 cards), SQL (sql.a.09–12, 35), Git (git.a.09–13, 45), Linux (lx.a.10–13, 38) = 190 cards, every program/query/shell answer run; expert reviewer: py 57+16 fixed, sql 23+11 (+1 surrogate-key card), git/lx 77+6 (+1 log --graph card), rounds 2–3 approved all; Telugu for all (1,624 cards, all Telugu); 12 memes m61–m72; Star Builder swipe game (sql/pbi/de); WRITER.md Advanced syllabus |
| 23 Nov 2026 | **S7 + S9 done:** all 8 reviewer ideas are live (glossary, cloud compare, 5 arcade games, clean-up badge). Analytics `cleanup_done` |
| 23 Nov 2026 | **S6 done:** 🎯 Arcade game breaks with "Batch or Stream?". Analytics `game_break` kind `arcade` |
| 23 Nov 2026 | **S5 done:** glossary chips + cloud compare. Analytics `glossary_open`. Ideas list order now: Batch or Stream, Firewall Bouncer, Bill Shock Hunter, Why can't I open it?, Scan Less Pay Less, Clean-up badge |
| 23 Nov 2026 | **S4 done:** 5 new skills (Data Engineering, Snowflake, AWS, Google Cloud, Red Hat) Basic level, 266 cards approved by the expert reviewer, Telugu + 15 memes. Reviewer and writer guides saved in `learn/_review/`. Code blocks with an unknown `lang` (e.g. `text`) now show no file bar |
| 22 Nov 2026 | **Phase 6b done:** Intermediate complete for Docker, Kubernetes, Ansible, DevOps (121 cards, 2 Sonnet helpers; 28 YAML samples parsed; every card read). Basic + Intermediate now complete for all 10 skills |
| 18 Nov 2026 | **S3 done:** meme breaks (30 original memes with lessons, EN + Telugu). Rule: memes must be original (no copyrighted templates, film scenes or real people) and the lesson must be a true fact. Analytics `meme_laugh`, `meme_share`, `meme_toggle` |
| 16 Nov 2026 | **S2 done:** credits 🪙 with 50/50 hint and Show solution; opened solutions saved and linked to their reel. State `st.cr`, `st.revealed`; analytics `credit_spend` |
| 16 Nov 2026 | **S1 done:** Reels mode, My notes + Ask a doubt, Profile page with calendar and badges (owner asked). New analytics events `reels_mode`, `note_save`, `ask_doubt`, `profile_open`. Note: the site CSS already has a `.note` class, so feed classes use `pnote`/`pnotebox` |
| 16 Nov 2026 | **Phase 8 done:** Telugu version: 391 Basic cards translated by 4 Sonnet helpers, checked by script (all backtick text, bold marks, answer lists, item counts identical to English) and read by the main session; 171 UI strings in Telugu; Noto Sans Telugu font on Learn pages; language saved per phone (`st.lang`). New analytics event `lang_switch`. **Rule: when a card changes in English, update its Telugu in te.js too (and bump `te.js?v=` in app.js)** |
| 15 Nov 2026 | **Phase 7 done:** Learn installs as an app (manifest, icons, service worker), works offline after the first visit (tested with the server stopped), daily reminder via the learner's own calendar. New analytics events `app_install`, `app_install_prompt`, `app_install_help`, `reminder_add`. **Rule: the offline cache keeps each `?v=` file, so always bump `?v=` when a CSS/JS/tracks file changes** |
| 15 Nov 2026 | **Phase 6 done:** Basic levels complete for Docker, Kubernetes, Ansible and DevOps/CI-CD (94 new cards by 2 Sonnet helpers; every YAML card parsed; facts checked on docs.docker.com, kubernetes.io and docs.ansible.com; Ansible `command` card corrected: it does expand `$HOME`, only pipes/redirects need `shell`). Bug cards show the file name and colours of their language. Rule for these skills: Docker/kubectl/Ansible are not run here, so cards avoid printed output and cite the official page |
| 15 Nov 2026 | **Phase 5 done:** Intermediate levels complete for Python, Azure, Git, Linux, SQL and Power BI (279 new cards by 4 Sonnet helpers; 57 Python programs, 20 SQL queries and 13 shell scripts run for real; Power BI RLS and CALCULATE cards corrected against Microsoft Learn) |
| 15 Nov 2026 | **Phase 4 done:** Git, Linux, SQL Basic complete; new **Power BI** track (18 units planned, Basic complete); SQL cards show `query.sql` and "What does it return?"; 129 new cards (16 SQL answers run in SQLite, Git/Linux answers run in bash) |
| 15 Nov 2026 | **Game breaks (3b):** speed rounds, puzzles and full-game breaks inside the feed, picked by interest; "Back to my feed" on full games |
| 15 Nov 2026 | Site now links to Learn (menu, home, apps, sitemap, course page); Learn pages show "Learn" in their own menu |
| 15 Nov 2026 | Planned Phases 11 (challenges + achievement posts) and 12 (shared achievements feed) from the owner's idea |
| 15 Nov 2026 | **Phase 3 done:** spaced review: 🔁 Review cards at the top of the feed (1, 3, 7 days, then 🏅 mastered), review counts on the profile and end card |
| 15 Nov 2026 | **Phase 2 done:** Python Basic and Azure Basic complete (75 new cards incl. 32 checkpoints, Azure SQL and Power BI units added), checkpoint card type, "I know this" test-out; Python cards run in real Python, Azure facts checked on Microsoft Learn |
| 15 Nov 2026 | **Phase 1 done:** skill picker, unit-by-unit feed, Path view, daily goal + streak, 43 explainer cards, all 84 old cards moved into units with permanent IDs, old day feed retired |
| 15 Nov 2026 | Created this tracker; moved page sources and `compose.py` into `learn/_src/` |
| 12 Nov 2026 | Daily: each card themed like its technology's website (Microsoft Learn, python.org, git-scm, Ubuntu, Docker, Kubernetes, Ansible) |
| 12 Nov 2026 | Daily: Instagram-style feed, brand colours, like / save / share, Learn more links |
| 12 Nov 2026 | Daily: mini games (pipeline, indentation) and week 2 (days 8 to 14) |
| 12 Nov 2026 | Daily feed launched (days 1 to 7) |
| 12 Nov 2026 | Python section: Fix the Code, Guess the Output |
| 12 Nov 2026 | Learn hub, Cloud & DevOps: Build the Data Pipeline, Fix the Playbook |

## 10. Waiting on other sessions

- ✅ **Item 60 done by Main 7 Dec 2026, checked live:** sitemap `lastmod` for all 24 Learn URLs now comes from each page's last git commit date (automatic; showed 2026-12-06).
- ⏳ **Asked Main 7 Dec 2026 (audit items 59, 60):** (a) cookie-consent snippet with Google Consent Mode for the whole site incl. Learn, and a short "What Learn stores and sends" section on the privacy page (Learn keeps progress, notes, names only on the phone; Analytics gets ids, counters and true/false only; delete via Profile → My data); (b) sitemap `lastmod` for the 24 Learn URLs is still 2026-10-06. FYI: copied builds apps/gpat and games/rex-adventure lack the "not a government website" note themselves.

- ✅ **Done by Main 15 Nov 2026 (commit b96165d), checked live:** menu "Learn" on every page, home + /apps/ cards → /learn/daily/, 8 sitemap URLs, Azure course links. Learn pages' own menu updated to match (`learn/_src/top.html`). Original request: add "Learn" to the main menu → /learn/; home page card → /learn/daily/; sitemap entries for all URLs in section 5; /apps/ listing; link from /courses/azure-data-engineering/ to /learn/.
