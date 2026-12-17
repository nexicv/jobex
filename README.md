# LARPd — Glass Edition

A playable Warsaw shift guide. Find a shift, sign the demo agreement, play a short workplace scene, and collect a stamp in your shift passport. The HTML entry point loads local scripts, styles, and original illustrations and photographs from this checkout.

## Start here

Open **Jobex-prototype.html** beside the **assets** and **assistant** folders. If you downloaded the ZIP, extract the whole folder first.

Select **Skip intro** to go straight to Discover. Tap **LARP it** on the barista listing. Your title changes to Vice President of Espresso and the job title stays underneath it. Select **Drop the act** to return. This is a one-card preview. Set your lasting preference with **Refine → Reality ↔ delusion**. Pay, hours, applications and agreements use the underlying listing at every setting.

## Explore the interface

The three cover photos on the opening screen switch between Warsaw workplaces. From the profile menu, choose **Demo controls → Replay intro** to return without resetting progress. In Discover, swipe or use the buttons to pass on a listing or send interest. When the card has keyboard focus on desktop, the left and right arrows do the same, and the up arrow opens details.

Choose **Glass effects** in the account menu to switch to solid controls. System preferences for reduced transparency or increased contrast take priority where supported. Reduced motion skips the animated transitions. Browsers without backdrop blur use opaque controls.

The material, icon treatments and transitions are in `assets/glass.css` and `assets/glass.js`. The app uses edge refraction on supported Chromium browsers and translucent blur on WebKit. `assets/engraving.svg` supplies the fine lines on the passport, worker ID and dream ticket. `assets/field-discover.css` controls the deck and `assets/field-edition.js` contains the workplace photos and shift-specific narration. The Motion Edition layout files are still loaded.

## After Hours

Open `After-Hours.html` to go straight to the journal. **Community** shows fictional examples and your own posts. **Saved** collects bookmarks. Likes, comments and point awards are local demo interactions. Each award is deducted from the sender’s balance once.

Complete a demo shift, then use **Write a post**. Choose a photograph or a text-only note, preview it, and decide whether to include your employer, gross earnings or dream progress. Each shift has its own saved draft. Under **My posts** you can edit a published note or download it as a 1080 × 1350 PNG. Both formats work when the HTML file is opened offline.

## Run

Open `Jobex-prototype.html` directly in a current browser. On macOS you can also run the following command from this folder.

```sh
open Jobex-prototype.html
```

The static demo needs no build or package installation. It loads Archivo, Geist Mono and Inter from Google Fonts and uses system fonts offline. The optional [Rust assistant proxy](assistant/proxy/README.md) runs separately.

For a consistent local HTTP origin, optionally use Python 3 from the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then visit http://127.0.0.1:8000/Jobex-prototype.html. Browser storage is separate for each origin; changing how the app is opened may start a separate demo session.

## Current features

- A photo-led shift deck with bookmarks, direct previews, keyboard and swipe controls, and a breakdown of pay and progress toward your dream.
- Light and dark themes. Open the account menu in the top right and choose **Appearance**.
- A four-step introduction with categorized skills and a calendar for setting a different availability window on each day. Update these afterward under **Profile, skills & availability**.
- A dream board showing your chosen persona, estimated budget, and progress from completed work. **Plan my shifts** opens Payday Lab, which searches compatible schedules for the fewest work hours that reach a target.
- A shift passport in **My shifts**. Finished shifts earn a stamp, can carry a field note, and can be exported as a 960 × 1200 PNG. Each passport suggests an eligible next shift.
- Worker replies share a temporary stack. Tap a single match to open its chat or tap a group to review updates. Dismissing previews leaves the inbox intact. Control reply previews and the unread dot separately under **Notification preferences**.
- Worker shift discovery, saved shifts, preferences, and availability filters.
- DeepSeek extraction for editable shift drafts, with manual entry and optional past-posting suggestions.
- An editable CV builder with Classic and Skills first print layouts.
- Candidate scoring based on skills, availability, commute, and preferred rate.
- Employer acceptance, local chat, agreement previews, and simulated signing.
- Simulated completion, mutual ratings, and metrics derived from demo actions.

All profiles, shifts, verification badges, commute values, and agreements are illustrative. Worker and employer chat is simulated by switching roles in the same browser. On [larpd.work](https://larpd.work), Larper sends assistant messages and submitted draft briefs or CV notes to DeepSeek via the LARPd API. Past postings used to fill shift blanks and names entered on the CV review form stay in the browser. Use sample data only.

Glass Edition writes `larpd-glass-v1`, `larpd-glass-theme` and `larpd-glass-effects`. Its assistant session keys also use the `larpd-glass-` prefix. If no Glass Edition save exists, the app looks for Motion, Journal, Field or Jobex saves on the same origin, in that order. Browsers may keep separate storage for individual local files. Resetting this edition leaves the older saves in place. When returning to an expired demo schedule, **Refresh my demo week** in Discover brings open sample offers forward and adds today and tomorrow to the calendar.

Each reload opens a blank assistant chat. Chat history retains up to 12 conversations in the current tab so you can reopen one and continue. If you reload mid-reply, reopen the chat to continue from the last completed turn.

Larper is off by default for local files. When a backend is configured, open it from the Worker or Hiring navigation. Discover’s **Find my fit** button opens the same conversation. When a reply includes search results, it shows up to three links in one collapsed list.

## Try the main flow

1. In **Worker**, express interest in the barista shift.
2. Switch to **Hiring**, open the candidates view, and accept or decline the worker. If you stay in the worker view instead, the company answers by itself after about 5–8 seconds. It accepts when the shift still fits and you share at least one required skill. Pending replies resume if you reload or return to Worker.
3. In chat, prepare and send the demo agreement.
4. Switch to the worker, review the agreement, and simulate signing.
5. Simulate completing the shift. Play the optional on-shift scene to collect a field note, or finish immediately. From the stamp you can save the image, rate the shift, or post to the local After Hours feed.
6. In Shift studio, extract a draft from a brief or enter it manually. Select and confirm a previous posting if you want it to fill blank fields, then review and publish the draft locally.

## Checks and limitations

Use the steps above for a browser smoke test on desktop and phone layouts. Try the [local fake assistant](assistant/dev/README.md) for chat, confirmation cards, quiet hours and draft extraction. Run `cargo test --locked` from `assistant/proxy` to test the Rust server with simulated model responses. No API key is needed for either check.

Use **Reset demo** at the bottom of the page or open **Demo controls** from the account menu. Reset clears this edition’s progress and the current tab’s assistant history and team passphrase. Theme and glass preferences remain. Review the reset dialog before clearing a saved session.

## Classroom demo

All employers and opportunities are fictional. Use the [poster](assets/larpd-poster.png) or [story](assets/larpd-story.png) to introduce the prototype. Both QR codes open https://larpd.work/. The Privacy & feedback link explains storage and AI requests and leads to public GitHub issues. Keep personal information out of reports.

Shift details open Google Maps with the address when supplied. Sample listings provide only an approximate area. A missing location disables directions.

## Hosting

GitHub Pages serves the root of `main`. Its `index.html` forwards to `Jobex-prototype.html`. The app enables Larper automatically on https://larpd.work and calls https://api.larpd.work. Local files work without an assistant. For local testing, use the loopback URL in the [fake proxy guide](assistant/dev/README.md).

The proxy reads `assistant/SYSTEM_PROMPT.md`, `assistant/KNOWLEDGE.md` and `assistant/tools.json` at startup. Deploy those files together and restart the proxy separately to pick up the updated page names and After Hours tool route. GitHub Pages only publishes the static frontend. Keep the DeepSeek key on the server.

## Team workflow

Read the shared `AGENTS.md` and, for Claude, `CLAUDE.md` before work. Follow its freshness checks at the start or resumption of work and before pushing. Fetch before editing, preserve uncommitted changes, and use separate worktrees for concurrent agents. Never commit secrets or browser demo data.

## Field photography

This edition reuses the five generated landscape still lifes from the original journal. The art direction was a quiet Warsaw workplace with natural light, signs of recent use, and no people, portraits or hands. The subjects were a cobalt cup on a chrome espresso counter, a sound desk facing an empty stage, an empty gallery with a rust-red canvas, a burgundy jacket on a showroom rail, and a loading bay with a blue hand truck. The WebP images live in `assets/field/`. The standalone HTML uses smaller embedded copies in `assets/journal-photo-data.js` only when exporting a photograph from a file URL.
