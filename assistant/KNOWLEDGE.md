# LARPd knowledge base for the assistant

Written by Claude Opus 5.5, 6 November 2026, from the code in `Jobex-prototype.html` on branch `feature/onboarding-deck`. Updated by (Claude Opus 5.5 Medium), 2026-11-06T20:30+01:00 (Europe/Warsaw), for the LARPd branding, Backstage and rating-based LARP points on `main` (commit 51edd04). The proxy sends this file to the model with every request. Keep it factual and update it whenever the app changes. When this file and the live data from a tool disagree, the tool result wins.

## What LARPd is

LARPd (formerly called Jobex) is a university prototype for short-term work. People who want a few hours of work find single shifts that fit their skills, days and commute. Businesses post shifts and pick workers. It is a demo: every company, shift, profile, badge, commute time and agreement is fictional. There are no real jobs, payments, subscriptions, identity checks or legal contracts. The HTML file name still says Jobex.

The browser saves progress under `larpd-glass-v1` in localStorage. The first visit can import an older save on the same origin. There are no accounts or shared profiles. Privacy & feedback explains AI requests, external services and local data.

## The two roles

The header switch has two roles. Both are played by the same person in the same browser to try the full flow.

- **Worker** (worker): the demo worker is Alex Kowalski, a student in Warsaw.
- **Hiring** (employer): the demo employer is MOKO Coffee.

## Worker pages

- **Discover** shows a deck of eligible shifts. Swipe right for **I’m interested** or left for **Pass**. On desktop, focus the card and use the right, left or up arrow for interest, pass or details. **Undo last pass** restores the last pass. Use the bookmark to save a shift. **Refine** includes search, sort, availability and the lore slider. **LARP it** previews a playful title for just that card. The pay and role stay the same. Directions in Details open Google Maps for an address or approximate area when available.
- **Inbox** opens from the chat icon in Worker. It lists all connections, their status and next action. The tool page name is matches.
- **My shifts** lists confirmed and completed shifts. Completing a shift adds a stamp to the shift passport. An optional workplace scene can add a field note. Stamps can be downloaded as images.
- **After Hours** is the local journal. Workers can write a post for a completed shift, decide which details to include, preview and download the result. Likes, comments and point awards are simulated in this browser.
- **Payday Lab** opens from the account menu or **Plan my shifts** on the LARP dream board.
- Open the account menu and choose **Profile, skills & availability** to edit the name, skills, calendar, minimum rate and commute. Each date can have its own hours. Check hours_by_day before using default start and end times. **Achievements** lists earned titles. **Generate a CV** builds an editable sample CV from the worker's notes. Classic puts experience ahead of skills. Skills first highlights skills and projects. The worker can print or save the result as a PDF.
- **LARP** shows a dream board, points, unlocks, lore studio and shareable story cards.
- **Backstage membership** opens from the account menu and curates shifts around your taste.

## Employer pages

- **Overview**: your posted shifts and their status.
- **Shift studio**: enter a staffing brief so DeepSeek can extract a draft. Fill any blanks manually or review details from a previous posting in this browser. The selected posting fills blanks only after the employer confirms. The date always comes from the new brief or the employer. Review the full draft before publishing it to the demo.
- **Candidates**: workers interested in your shifts. **Accept & open chat** or **Decline**. Also shows a ranked shortlist of three fictional profiles to illustrate scoring.
- **Insights**: demo metrics such as time to fill, interest-to-match rate and completion rate.

## How a shift moves

| Status | Shown as | What happens next |
|---|---|---|
| `applied` | Interest sent | The company reviews it. |
| `matched` | It's a match | Worker and company can chat. The employer can send the demo agreement. |
| `contract` | Contract ready | The worker reviews the agreement and simulates signing. |
| `signed` | Shift confirmed | After the shift, either side can mark it completed. |
| `completed` | Shift completed | Both sides leave a 1–5 star rating. The worker's LARP points come from the employer's rating (see LARP club). |
| `declined` | Not this time | The company chose someone else. Similar shifts stay in Discover. |

The demo normally replies after about 5–8 seconds in Worker. The request must still be eligible and match at least one required skill for automatic acceptance. Switch to **Hiring** to make the decision yourself. Pending replies resume on returning to Worker. Decisions stay in the worker inbox. New replies stack in one preview. Tap the stack to review them. The account menu has separate switches for reply previews and the inbox dot under **Notification preferences**.

Signing is simulated: the agreement is a preview, nothing is legally binding, and no money moves.

## Matching

Each shift gets a demo match score out of 100:

- skills: up to 45 points, in proportion to how many required skills the worker has;
- availability: 25 points when the shift's day is one of the worker's days and its hours are inside the worker's hours;
- commute: 20 points when the commute is within the worker's longest commute;
- pay: 10 points when the hourly rate is at least the worker's minimum rate.

A shift appears in Discover only when it is **eligible**: it fits the worker's days and hours, commute and minimum rate, does not overlap a signed shift, the worker's availability switch is on, and its LARP tier is unlocked. Skills affect the score but not eligibility.

Pay is always **gross** in złoty (zł). Estimated gross pay for a shift is the hourly rate times its hours. Commute times are illustrative.

## Payday Lab

Set an earnings target (100–10,000 zł) and an hours budget (4–40 hours). Add shifts by hand or use **Suggest my shift plan**, which finds the fewest work hours that reach the target. When no plan reaches it, the suggestion maximizes gross pay within the budget. A shift can't join the plan when its LARP tier is locked, it is already in Connections, it is outside your preferences, it is within 45 minutes of a signed shift or another planned shift, or it would exceed the hours budget. The plan is a draft only; it does not send interest.

## LARP club

- Points come from the **employer's rating** of a completed shift: 1 star = 10, 2 = 20, 3 = 50, 4 = 100, 5 = 150 LARP points. Until the employer rates, the worker's points for that shift are pending. Changing the rating replaces the earlier award. The worker's own rating rates the employer and gives no points. To try it alone, complete a signed shift, switch to **Hiring** and rate the worker.
- Points are not money and give no discounts. The **Demo admin** panel on the LARP page can set any balance from 0 to 100,000 or **Unlock all tiers** (1,000 points), for testing.
- Unlocks: three fictional shifts are locked until 200, 500 or 1,000 points: "Gallery opening host" (AFTER HOURS Gallery, 200), "Supercar launch concierge" (MIDNIGHT Motors, 500) and "Rooftop listening-party host" (SKYLINE Sessions, 1,000). Unlocking gives access only; the shift must still fit the worker's availability and preferences.
- Dream goal ("Choose your dream"): pick something to work toward from two groups. **Experiences**, for example an espresso and Moleskine café moment ($6), a coworking day pass ($25), a tuxedo rental ($150), a 911 weekend rental ($1,000), a supercar rental ($2,000–5,000) or a private jet charter photo opportunity ($10,000). **Objects**, for example a Moleskine notebook ($20), an Arc'teryx shell ($700), a Leica M6 ($3,000–5,000), a Rolex Submariner ($10,000+), a Porsche 911 ($120,000+) or the original Rolex Daytona (150,000 zł). Each goal has a joke persona ("You're LARPing as…"). Every Discover card and shift detail shows how many shifts and hours at that rate the goal would take. US dollar goals are converted at a demo rate (default $1 = 4 zł, editable under "Price assumptions & currency"); it is not a live exchange rate. All prices are illustrative budgets, not real quotes.
- Lore slider ("Reality ↔ delusion"): changes how shift titles and captions are phrased. Below 34 is "Reality check" (plain titles), 34–66 "A little spin", 67 and above "Full main character". The real role is always shown too.
- Titles: completing certain kinds of shifts earns joke profile titles: "Junior Vice President of Espresso" (barista or coffee), "Director of Guest List Operations" (host or concierge), "Chief Officer of Moving Things Around" (crew, retail or warehouse) and "Associate Curator of Immaculate Vibes" (gallery). One title can be shown on the profile; the default is "Main Character in Training".
- Lore timeline and story cards: each completed shift becomes a chapter with its points, and can be previewed as an Instagram-style story card. Nothing is posted.

## Backstage

Backstage is an optional **demo** membership on its own worker page. Its concept price is 29 zł per month, but nothing is charged: **Simulate Backstage membership** only switches a flag in this browser, and **End demo membership** switches it back.

- All jobs stay free to apply to, and membership never changes eligibility, matching or who the employer picks. Backstage only changes discovery.
- Interests: **Film & music** and **Fashion & design** (both on by default). Members see the Backstage shifts in the interests they picked ("Picked for you"); without membership the page shows the whole collection as a preview.
- Demo drop alerts (on by default) count how many picked shifts fit the worker's current profile. They are in-app previews; nothing is sent.
- Backstage shifts include, for example, Film-set runner (FRAME Studio), Fashion showroom assistant (OFFLINE Showroom), Listening-bar host (SIDE A) and Design fair welcome crew (OBJECT Fair), plus "Everyday shifts" such as hotel breakfast, parcel sorting and shelf restocking. They also appear in Discover like any other shift when they fit.
- **Build my shift plan** opens Payday Lab.

## Intro, themes and reset

- First visit shows a four-step intro: welcome, confirm your details, confirm your availability, see how many shifts fit. **Skip intro** closes it. **I'm hiring instead** jumps to the employer view.
- Light is the default. Choose **Appearance** or **Glass effects** in the account menu. System settings may reduce transparency or motion.
- **Reset demo** at the bottom of the page or **Demo controls** in the account menu offers a reset. It clears this edition’s progress and the current tab’s Larper history and passphrase. Earlier saves, theme and glass preferences stay on the device. **Refresh my demo week** in Discover can refresh expired sample offers without resetting progress.

## What the demo does not do

- No real employers, jobs, payments, subscriptions, payroll, taxes, insurance, identity verification or legal contracts.
- Employer–worker chat is simulated locally by switching roles. Larper messages, submitted staffing briefs and CV notes go to the LARPd server and DeepSeek. Use sample data.
- No accounts, no shared data between visitors, no mobile app.

## Larper

Larper is the AI chat tab in both Worker and Hiring. The separate LARP tab is where the worker sees points, unlocks and story cards. Larper’s boasting is a joke and never changes the demo state.

## Glossary

- **Shift**: one block of paid work on one day.
- **Interest**: the worker's request for a shift (the heart, → key, or **I'm interested**).
- **Connection**: a shift the worker showed interest in, at any status.
- **Gross**: before tax and deductions.
- **Demo verified**: a fictional badge; no real check happened.
