# Batch 5 design (UX expert, 23 Dec 2026)

Decided before building. Audit items in brackets. Build order: 1) public pages, 2) habit, 3) sharing + Listen, 4) official links.

- **Goal (34):** "Cards a day: 1 · 3 · 6" (44 px switch) in the profile under the number boxes and in the intro "More". Default 6. A smaller goal that today's cards already reach counts at once. One goal bonus a day: +1, +3 or +5. Not on the goal card, not in Reels.
- **Shield (34):** start with 1, +1 for every 7 days in a row, at most 2, used by itself. Shown only in the profile line, in the welcome-back strip when one was used, and on the goal card on the first goal day ever and on the day a shield is earned. No sign in the top bar. Restart line: "New start today. Your best is 9 days." Never "lost". Phone clock going back: do nothing.
- **Welcome back (22):** open at the first card that is not done, once, at load (reviews first). "Continue unit" instead of "New unit" when something in it is done. One strip on that card after 2+ days away or when a shield was used: "Welcome back! You stopped here." It goes away with the next card. After 3+ days a quiet link: "Short on time? Do 3 cards today." Chiku stays quiet about it. Never together with the shared-card strip.
- **Goal card (22, 30, 31):** three buttons. Daily reminder (main, until added; after 3 goal days without a tap a plain link), Challenge a friend (replaces Share, carries the result), Keep going (main once a reminder is set). Text link "Add Learn to your Home screen" once, on the 2nd goal day (or the next one, for learners who already have more), not when installed or already asked. Chiku only celebrates; while this card or the welcome-back strip is on the screen, Chiku says nothing (a message would cover it).
- **Mixed practice (35):** up to 2 cards a day after the 2nd and 4th new card, answered right 7, 21, 45 days ago, label "🔀 Mixed practice · Unit 3", counts for the goal. Not when 4+ reviews are due. Wrong: comes back tomorrow. Finished learners get up to the goal, and the end card says where they are.
- **Challenge a friend (31):** 5 questions the learner already answered, score known. Friend page in English, no clock, no names, unknown ids skipped, both scores, "Send my score back", "Learn Python free". Fewer than 5 answered: plain share.
- **Progress picture (30):** bottom of the profile next to Share. "Self-check, not a certificate".
- **Listen (62):** 🔊 on Learn cards only, right of the label; hidden without a fitting voice; stops on the next card, Reels switch, hidden tab; no code read aloud.
- **Skill pages (28):** title, Start, quiet interview link, Try one question, How it works (3), 10 interview questions (answer folded), syllabus, Learn next (3), Start. Works without JavaScript.
- **Feed page for Google (27):** real HTML "About Kramavriddhi Learn" + 15 links between the end card and the footer; hidden in Reels.
- **Learn more (14):** first link = official page of the unit, label names the page, "Facts checked: Dec 2026" from the unit's data, hidden when older than 6 months.

Watch: 360 px, Telugu, dark mode, Reels; the page must not move after it opened; goal bonus once a day; voices arrive late on Android; the picture falls back to Download.

**Step 2 is built (23 Dec 2026).** Where: `learn/daily/app.js` (keepStreak, countGoal, goalCard, goalSwitch, backStrip, mixCards, dayCheck). Test: `node learn/_src/habit_test.js`. It moves the page's own calendar, so a week passes in seconds. Fixed on the way: with the app left open overnight, the next morning's cards were counted for the day before.

**Step 3 is built (27 Dec 2026).** Where: `learn/daily/app.js` (SLUG and shareUrl; the blocks "Listen", "Challenge a friend" and "My progress card"). Test: `node learn/_src/share_test.js`.
- Challenge link: `/learn/daily/#duel=py-b.01.3-b.01.4-b.02.1-b.02.5-b.03.2&s=4`. After `#`, so our host never sees it, and Analytics does not record that part (measured 24 Dec 2026). So it stays in the address: a reload or a bookmark still works. The ready-made skill list does not show for it (`compose.py`). Every id is looked up; unknown ones are left out.
- Questions: the 5 answered last in one skill (choice, output, check; not skipped, no opened solution). Fewer than 5: "Share on WhatsApp" stays.
- Chiku's menu: a real link (`href`) in the list, because a window opened after the sheet closes can be blocked. It stands below the places (UX expert, 27 Dec).
- The page reuses the `.chalpage` looks with its own class (`duelpage`) and its own click handler before `chalClick`.
- Listen: voices arrive late on Android, so `html.can-say` shows the button when a fitting one is there. English: a voice on the phone first, Indian English before others. Telugu only with a Telugu voice. `sayCode()` turns `code` in a sentence into words.
- Progress picture: the fewer skills, the larger the text (WhatsApp shows it small). It loads our font under the name "KV Card", because a first visit shows the phone's own fonts and must not change while a picture is made.
- Events never carry card ids or a score.

**Step 4 is built (27 Dec 2026).** Where: `learnLinks(c)`, `factsChecked(m)` and `learnBox(c)` in `learn/daily/app.js`; the data in `learn/daily/links.js` (one line per unit: who, page name, address, month). Tests: `node learn/_src/share_test.js . more`, `python learn/_src/link_check.py`.
- Order: official page of the unit, our own course or games; on a game card the full game stands before them (UX expert, 27 Dec: it is the next step after the mini game). The general link of a skill shows only when links.js did not arrive.
- The box is filled when it opens, because links.js comes after the first card.
- The line says "We checked this card: Dec 2026", not "Facts checked" (UX expert, 27 Dec: the first words could mean that the official page is from December). It is text beside the link, not part of it. It is there only when a reviewer compared all facts of the unit in that month (`REVIEWER.md`, section 6) and goes away after 6 months.
- `--clink` is the colour of these links. The rules of some subjects come after the general dark rule, so they need their own dark value; the test measures all 15 subjects in light and dark mode (at least 4.5 to 1).
