# Helper agents for Kramavriddhi

An agent is a helper that Claude can send to do one small job.
It does the job and gives back a report.
You just ask Claude in normal words. Say the agent's name.

Most agents here only **read and report**. They do not change files.
No agent commits or pushes to GitHub. The session you are talking to does that.

---

## 1. scheme-fact-checker
- **What it does:** Checks one scheme guide against official government websites (gov.in, PIB, gazettes). Checks money, dates, who can apply, and if the scheme is active, stalled or ended.
- **It gives back:** A table: what our page says, what the official site says, the link, and match yes/no.
- **Ask like this:** "Use the scheme-fact-checker agent on PM-Kisan."

## 2. telugu-reviewer
- **What it does:** Reads the Telugu text of a guide. Checks it is simple, natural Telugu. Checks numbers and dates are the same as English.
- **It gives back:** A list of mistakes, with the better Telugu to use.
- **Ask like this:** "Use the telugu-reviewer agent on the Telugu page of Thalliki Vandanam."

## 3. learn-content-reviewer
- **What it does:** The expert teacher for Learn cards. Checks each card is correct, has one right answer, and uses simple English. Uses the rules in `learn/_review/REVIEWER.md`.
- **It gives back:** Approve or fix for every card, with the fixed card.
- **Ask like this:** "Use the learn-content-reviewer agent on the new AWS Basic cards."

## 4. learn-ux-expert
- **What it does:** Checks how the Learn feed looks and feels on a phone. Uses the rules in `learn/_review/UX_EXPERT.md`.
- **It gives back:** Scores out of 10 and a short list of changes.
- **Ask like this:** "Use the learn-ux-expert agent to review the new Reels mode screens."

## 5. site-checker
- **What it does:** Runs before publishing. Checks every link on the website works, the sitemap is correct, Google Analytics is on every page, and the "not a government website" note is there.
- **It gives back:** PASS or FAIL, and the list of broken things.
- **Ask like this:** "Use the site-checker agent before we push."

## 6. shorts-scriptwriter
- **What it does:** Writes a draft YouTube Short or Instagram Reel for one scheme. Uses only facts from our own guide. Same style as `_social/SOCIAL_KIT.md`.
- **It gives back:** Hook, 30-40 second script, title, description, hashtags and caption. It does not post anything.
- **Ask like this:** "Use the shorts-scriptwriter agent for a Telugu Short on Sukanya Samriddhi Yojana."

---

**Tip:** You can join them. Example: "Fact-check PM-Kisan with scheme-fact-checker, then check its Telugu with telugu-reviewer."
