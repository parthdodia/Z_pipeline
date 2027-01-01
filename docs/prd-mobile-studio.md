# PRD: LoreScroll Studios on the phone (Galaxy S23 Ultra)

Status: **draft, parked by the owner for later** (2027-01-01; on the list in Settings > To do). Nothing here is built or installed yet.

## 1. Goal

Open Studio on a Galaxy S23 Ultra from anywhere, and do the daily work there: review, approve the five gates, start
runs, listen, watch, publish. The phone is a **remote screen**. This PC keeps running every job and keeps every file.

**Done means:** with the phone on mobile data, the owner can take a video from gate 1 to gate 5 without touching the
PC, never scrolling the page sideways, and every file made along the way is on the PC.

**Not in this PRD:** an Android app from a store, working offline, rendering on the phone, access for other people,
a public website, moving Studio to a cloud server.

## 2. Blocker: this PC is managed by Covenant House

Checked on 2027-01-01: the PC is joined to the organization's Entra ID, enrolled in device management, and the
Windows account is not an administrator. Tailscale installs a Windows service and a network adapter, and gives a
personal phone a path to a work PC.

**So the first step is an answer from CHI IT, not an install.** No workaround (portable builds, another tunnel, an
admin login borrowed for the install) is part of this plan.

| IT's answer | What happens |
|---|---|
| Yes, in writing | Build and install here, with any conditions they set |
| No | Move the project to a personal PC; this PRD then applies there unchanged |
| No answer yet | Phases 1 and 2 can go ahead: they need no install and expose nothing |

What to ask IT: "May I install Tailscale on my work PC, signed in with a personal account, so that one personal phone
can open one web page served by this PC (HTTPS, port 443 only)? No file sharing, no remote desktop, no public access.
The project is personal. Is that allowed, and is keeping the project on this PC allowed?"

**A personal PC is the better long-term home** either way: no mixing of personal work with a work device, and no risk
of a policy change cutting access.

Two more points to settle before install:
- **Plan:** Tailscale's Personal plan is free but "only suitable for non-commercial use". If the channel earns money,
  check whether a paid plan is needed (Standard was listed at $8 a user a month on 2027-01-01).
- **Account:** sign in with a personal account, never a CHI one. A custom-domain account counts as business use.

## 3. What stays on this PC

| Thing | Where it happens | Where it is kept |
|---|---|---|
| Scripts, plans, approvals, settings, credit ledger | This PC | This PC |
| Voice assembly, captions, timing, depth maps, checks, renders | This PC | This PC |
| Paintings and clips (OpenArt), narration, rap, music and sounds (ElevenLabs), Claude runs | **Those companies' servers**, as today; started by this PC | Saved to this PC. The providers also keep what their own accounts keep |
| Phone-size previews (section 7) | This PC | This PC, `ui/state/phone-cache/` |
| Uploads picked on the phone (a wardrobe image) | Sent to this PC | This PC; the original also stays in the phone's gallery |
| Published videos | Uploaded from this PC | YouTube / Instagram, only on the owner's click |

Using the phone adds no new place where work is generated or stored. Rules that keep it true:
- Every response to the phone is sent with `Cache-Control: no-store`, except the app's own code, icons and font.
- No service worker, no offline copy, no "save to phone" button. The phone holds only its sign-in cookie and small
  screen preferences.
- Traffic is encrypted between the two devices. Tailscale may relay it when a direct link is not possible, but the
  relay cannot read it.

The one exception is the owner's own choice: long-pressing a picture in the browser can still save it.

## 4. How it connects

```
S23 Ultra (Chrome)                          This PC
  https://<pc>.<tailnet>.ts.net  --tailnet-->  Tailscale Serve (443)
                                                 -> 127.0.0.1:4001  phone door: owner check + PIN
                                                      -> the same Studio code, jobs and files
PC browser  ------------------------------>    127.0.0.1:4000  as today, unchanged
```

**Decision: a second local port for the phone.** Studio opens 4001 next to 4000, in the same process. Everything that
arrives on 4001 is treated as the phone and must pass every check in section 5. Nothing has to guess whether a request
is local, so a mistake cannot open the PC's own door. Both ports listen on `127.0.0.1` only. 4001 is off until
**Phone access** is switched on in Settings.

Rejected: listening on the Wi-Fi network (anyone on it could reach Studio), Tailscale Funnel, ngrok or a Cloudflare
tunnel (public internet), and remote desktop (gives the phone the whole work PC; poor on a small screen).

### 4.1 Tailscale setup (done once, after IT says yes)

1. **Name the PC neutrally first** in the Tailscale admin page, for example `studio`. Turning on HTTPS can put the
   device's full name in a public certificate log, so it must not contain a person's or organization's name.
2. Install Tailscale on the PC (administrator needed) and on the phone (Play Store). Sign both in to the same personal
   account, with two-step verification on that account.
3. In the admin page, turn on **MagicDNS**, **HTTPS certificates** and **device approval**.
4. Replace the default access policy, which lets every device reach every other, with this one:

   ```json
   {
     "hosts": { "studio-pc": "<the PC's 100.x.y.z address>" },
     "grants": [
       { "src": ["<owner's Tailscale login>"], "dst": ["studio-pc"], "ip": ["tcp:443"] }
     ]
   }
   ```

   No `funnel` attribute, no SSH rule, no subnet router, no exit node, no file sharing.
5. On the PC, share only the phone door, then check it:

   ```powershell
   tailscale serve --bg --https=443 http://127.0.0.1:4001
   tailscale serve status
   tailscale funnel status
   ```

   `--bg` keeps it on after a restart. `funnel status` must show nothing shared. To switch it off:
   `tailscale serve --https=443 http://127.0.0.1:4001 off`.
6. Optional, so the PC reconnects before anyone signs in to Windows: `tailscale set --unattended=true`. Studio itself
   still needs the owner signed in (section 8).

Device keys expire after 180 days by default. Keep that: signing in again twice a year is safer than a key that never
ends. Settings shows the expiry date if Tailscale reports it.

Nothing in the repo holds the real address, tailnet name or login. They live in `ui/state/settings.json`, which git
ignores.

## 5. Security

Today Studio has no sign-in, and any browser that loads the page is handed the write token
(`serveIndex` in `ui/server/index.mjs`). That is fine on one PC and not fine for a phone, which can be lost.

**Every request on 4001, pages, `/api`, `/media` and live events included, needs all of these:**

1. **Right address.** The `Host` is the one saved in Settings. For writes, `Origin` must match it as `https://`.
2. **Right person.** `Tailscale-User-Login`, which Serve sets and strips from incoming requests, equals the saved
   login. Missing or different: refused.
3. **Signed in with a PIN.** At least 6 digits, set on the PC only, stored as a salted `scrypt` hash. Five wrong tries
   lock the phone door for 15 minutes and alert the PC. The lock survives a restart.
4. **The write token**, as today, handed out only after 1 to 3.

The phone session is a random id in a `Secure; HttpOnly; SameSite=Strict` cookie. It ends after 12 hours unused or 7
days in all. The PC keeps only its hash. Settings on the PC lists signed-in phones with **Sign out all phones**.

| Action from the phone | Rule |
|---|---|
| View, listen, edit text, request changes, normal approvals, free jobs, cancel | Allowed |
| Spend credits | Allowed, with the same cost confirmation as today |
| Publish to YouTube, Post to Instagram, Mark uploaded, Force approve, discard a video | Allowed, **PIN asked again** |
| Apply a pipeline proposal (changes code), Settings, PIN and phone access | **PC only**, refused by the server |

The server enforces this table; hiding a button is not enough. Each job and approval from the phone is marked
`via: "phone"` in its history. The five gates do not change, and Claude still never approves or posts.

**Lost phone:** remove the device in the Tailscale admin page, then press **Sign out all phones**. Either one is
enough to block it.

## 6. The phone layout

One app, not a second one: the same React code and routes, with a phone layout below **700 px**. A new feature then
reaches both screens. The PC layout must not change.

**Target:** S23 Ultra, Chrome, portrait first. The browser sees about 384 px of width at default settings, but screen
zoom changes that, so phase 0 measures the real phone and the layout must work from 360 to 430 px. Landscape is for
watching video.

### 6.1 Rules for every screen
- No sideways page scroll. Only a strip meant to swipe (the stage bar) may scroll sideways.
- Touch targets at least 44 px, with 8 px between them. Destructive buttons never sit beside the main one.
- Body text 16 px, secondary text at least 13 px.
- Nothing depends on hover. Help that exists only as a `title` tooltip gets a tap-to-open "i" where it matters.
- Respect the punch-hole camera and the gesture bar (`viewport-fit=cover`, safe-area insets).
- Dialogs open as full-height sheets with their buttons fixed at the bottom. Android's Back closes the sheet or the
  full-screen viewer before it leaves the page.

### 6.2 Known problems in today's code

| Problem | Where | Fix |
|---|---|---|
| Two-column pages do not stack: the inline column style beats the media query | `Script`, `ScriptLegacy`, `VoicePreview`, `Final`, `Reel`, `Jobs`, `Library` | Move columns to CSS classes that stack |
| The top bar holds about a dozen items in one row | `App.tsx` | Slim top bar and bottom tabs |
| The board is one row of columns | `Board.tsx` | One stage at a time |
| Card discard is invisible without hover | `theme.css` `.card .foot .discard` | Move to a "..." menu |
| The Needs you panel is fixed at 380 px | `App.tsx` | Full screen |
| Wide tables | `Art`, `Storyboard`, `Library`, `Music`, `Final` | A card per row |
| Full-screen viewer has arrows and keys only | `ui.tsx` `Lightbox` | Swipe, pinch to zoom |
| Painting grids load originals of several MB each | `media()`, `serveMedia` | Phone-size previews (section 7) |

### 6.3 Screens

- **Bottom tabs:** Needs you (with its count), Board, Ideas, Jobs, More (Library, Uploaded, Proposals read only,
  credits, niche, archive).
- **Needs you is the phone's home screen**, grouped by gate as today. One tap opens the exact card.
- **Board:** a swipeable row of stages with counts; the cards of the chosen stage below.
- **Video page:** title, "Next", a swipeable stage bar that scrolls itself to the current stage, then the card. The
  card's next action sits in a bar fixed above the tabs.

| Gate | On the phone |
|---|---|
| 1 Script / shot sheet | Reading view; checks and flags folded under a count; names with play buttons |
| 2 Scenes | Two-column grid. Tap for full screen, swipe to the next, pinch to zoom; brief, note, repaint and approve below |
| 3 Clips | One column. Only the clip on screen plays, muted; takes and transitions in playing order |
| 4 Preview | Full-width 9:16 player. "Something's wrong?" takes the current time. **Play original** loads the full file |
| 5 Kit | Copy buttons, both thumbnails, the pinned-comment choice, then Publish and Post |

- **Simplified:** the thumbnail editor (drag with a finger, plus nudge buttons), the Sounds panel and the scene
  editor. All work, one item at a time; the PC stays better for long sessions.
- **Approving from a preview:** gates 2 to 4 judge quality, so the full-screen viewer always offers **Original** and
  says which version is showing. Gate 4 asks for the original to have been opened before it can be approved.

### 6.4 Home-screen icon
A web app manifest (name, existing 192 and 512 px logos, dark colours, `standalone`) lets Chrome add Studio to the
home screen and open it without the address bar. No store, no APK, no service worker.

## 7. Speed on mobile data

Measured in this project: paintings are about 3.6 to 4.9 MB each and finals reach 215 MB. A ten-painting grid is about
40 MB, and `/media` sends whole files again on each visit.

- **Pictures:** the PC makes WebP copies at 480 px (grids) and 1440 px (full screen) with Pillow, already in `.venv`.
- **Video:** the PC makes a 720x1280 H.264 copy at about 2.5 Mbit/s with the ffmpeg that ships in the renderer,
  roughly 15 to 20 MB a minute. Seeking works as today.
- Copies are made on first request, one at a time, below normal priority, and never during a render.
- They go in `ui/state/phone-cache/`, keyed by path, size and modified time, so a remade picture never shows its old
  copy. Limit 3 GB, oldest removed first. They can always be rebuilt; originals are never touched.
- **Target on 5G or good LTE:** Needs you in 2 s, a ten-painting grid in 4 s and under 2 MB, preview playing in 3 s.

Because nothing is stored on the phone, going back to a grid downloads the small copies again. That is the price of
section 3, and at under 2 MB a grid it is a fair one.

## 8. Keeping the PC reachable

This PC sleeps after 30 minutes plugged in and 20 on battery, and a sleeping PC cannot answer the phone.

- **Keep awake while phone access is on** (Settings): while Studio runs and the PC is plugged in, it asks Windows not
  to sleep. No power settings are changed, and the screen still turns off and locks. If a CHI policy overrides it, the
  policy wins and Settings says so.
- The PC must be on, plugged in, signed in to Windows (locked is fine) and have Studio running. With the lid closed,
  Windows' own lid setting decides; leave it open unless phase 0 shows otherwise.
- **Start with Windows** is optional: a shortcut in the owner's own Startup folder, no administrator needed.
- The phone cannot wake or start the PC. If it cannot connect, it shows "Your PC is not answering" with the last time
  it did, and retries.
- **A dropped signal never stops a job.** Jobs run on the PC. On reconnect or when the app returns to the front, the
  page reloads the job list, the board and the open card.
- **Double taps:** each job or approval carries a one-time id, so a retry on a weak signal cannot spend credits or
  publish twice.

## 9. Alerts on the phone

- **First version:** the in-app count, toast and sound while Studio is open. Today a connected browser silences the
  Windows notification; a phone connection must not, so the PC still alerts.
- **Later, only if wanted:** real push notifications. They need a service worker and pass through Google's push
  service, so they would carry only "Studio needs you", never a title. Left out now because of section 3.

## 10. What gets built

| Part | Files |
|---|---|
| Phone door: second listener, owner check, PIN, sessions, action rules | new `ui/server/phone.mjs`; `index.mjs`, `security.mjs`, `router.mjs` |
| Settings > Phone: switch, address, login, PIN, signed-in phones, keep awake, connection test | `Settings.tsx`, `settings.mjs` |
| Phone-size copies | new `ui/server/phoneCache.mjs`, `ui/tools/phone_copy.py`; `serveMedia` |
| Keep awake, double-tap ids, `via: "phone"` | new `ui/server/awake.mjs`; `jobs.mjs`, `status.mjs` |
| Layout | `theme.css`, new `components/phone.tsx`, `App.tsx`, `index.html`, each screen in 6.2 |
| Manifest | `ui/public/manifest.webmanifest` |
| Docs | `ui-app-design.md`, `pipeline-flow.md`, a one-page "Studio on the phone" guide, `CLAUDE.md` |

No change to `renderer/src/`, `scripts/` or `schema/`. No new npm or Python packages. Tailscale is the only install,
and it is an exception to the project's "nothing installed globally" rule that the owner approves here.

## 11. Order of work

| Phase | What | Needs IT's yes | Finished when |
|---|---|---|---|
| 0 | IT's answer. With a yes: install, a small test page on 4001, and measure the phone's width | Yes | The unknowns in section 13 are answered |
| 1 | Phone layout, previews, manifest, tested in Chrome's device view on the PC | No | Every screen passes 6.1 at 360, 384 and 430 px, and the PC layout is unchanged |
| 2 | Phone door, PIN, action rules, double-tap ids, keep awake; tested on this PC with made-up headers | No | Every refusal in section 12 passes |
| 3 | Tailscale Serve on, real phone, one real video gate 1 to 5 | Yes | Section 12 passes on mobile data |

Phases 1 and 2 change Studio only and are useful even if the project moves to another PC. Phase 2 stays switched off
until phase 3.

## 12. Acceptance tests

**Access**
- Phone on mobile data, Tailscale on: Studio opens. Tailscale off: nothing opens.
- A device outside the tailnet cannot open it. Port 4001 does not answer from another device on the same Wi-Fi.
- On 4001: wrong host, missing login header, wrong login and no PIN session are each refused for the page, `/api`,
  `/media` and `/api/events`.
- Five wrong PINs lock the door for 15 minutes, also after a Studio restart.
- Apply proposal and Settings are refused from the phone when called directly, not only hidden.
- Publish, Post, Mark uploaded, Force approve and discard are refused without a fresh PIN.
- The PC at 127.0.0.1:4000 behaves exactly as before, with no PIN.

**Work**
- One real video goes through all five gates on the phone, with no sideways page scroll.
- A run started on the phone finishes with the phone switched off, and its files are on the PC.
- The same approval sent twice counts once. The same paid run sent twice starts once.
- Losing signal during a render and coming back shows the right state.

**Storage**
- After a full session, Chrome's storage for the site holds only the cookie and small preferences.
- Responses carrying project data have `no-store`.
- `git status` shows no address, login, PIN hash or phone copy.

## 13. Still unknown, answered in phase 0

- Which `Host` value Tailscale Serve passes on. Its docs do not say. If it is not the `.ts.net` name, check 1 uses
  what it really sends; checks 2 to 4 do not depend on it.
- Whether `serve --bg` comes back by itself after a Windows restart in unattended mode.
- Whether the access rule by login covers all of that person's devices, as expected.
- Whether live updates stay connected through Serve, and how Chrome on the S23 Ultra treats them in the background.
- Whether CHI's device policy limits keep awake.

## 14. Decisions for the owner

| # | Question | Recommended |
|---|---|---|
| 1 | Which PC? | A personal PC if there is one; otherwise this one after IT's written yes |
| 2 | Ask for the PIN again before publishing and forcing? | Yes |
| 3 | Apply code proposals from the phone? | No, PC only |
| 4 | Push notifications? | Not in the first version |
| 5 | Start phases 1 and 2 while waiting for IT? | Yes |

## Sources

Tailscale pages read on 2027-01-01: [Serve command](https://tailscale.com/kb/1242/tailscale-serve),
[Serve](https://tailscale.com/kb/1312/serve), [HTTPS](https://tailscale.com/kb/1153/enabling-https),
[Funnel](https://tailscale.com/kb/1223/funnel), [unattended mode](https://tailscale.com/kb/1088/run-unattended),
[grants](https://tailscale.com/docs/reference/syntax/grants), [pricing](https://tailscale.com/pricing). The Serve
command and the access policy above are assembled from those pages and have not been run yet. Device approval, MagicDNS
and relay behaviour come from general knowledge of Tailscale; confirm them during setup.
