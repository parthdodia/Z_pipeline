# Publishing automation (YouTube built, Instagram planned)

Owner's decision, 2026-12-17: after gate 5, Studio may upload a video for the owner, but only when the owner presses
**Publish** and confirms. Claude never posts: not in chat, not in a Studio Claude run. Gate 5 is unchanged. Approving
the kit posts nothing, and the Publish button only appears after that approval.

## Status

| Part | State |
|---|---|
| YouTube upload (Studio button, scheduling, AI-content flag) | **Built 2026-12-17, not yet tried on a real upload** |
| Instagram Reels upload | Planned (below) |
| Day-7 results filled in from the platforms | Planned (below) |

## How it works (YouTube)

1. Approve the kit as usual (gate 5).
2. On the video's **Final** card, the **Uploaded** panel shows a YouTube section with:
   - the connected channel
   - the kit's title and number of tags
   - a choice of visibility (public, unlisted or private)
   - an optional schedule time
   - the **Altered or synthetic content** box, on by default
3. Press **Publish to YouTube** and check the confirmation, which lists the channel, file, title and visibility. It
   runs as a Studio job named "Upload to YouTube" and shows its progress in percent.
4. When the upload finishes, the result is written to `FinalCut/<NN>-<slug>/youtube-upload.json` (video id, link,
   the privacy YouTube actually set). The **Mark uploaded** form below it gets the YouTube link filled in.
5. **Pin the kit's comment yourself** in YouTube Studio. The API can post comments but cannot pin them.
6. Post to Instagram by hand for now. Then press **Mark uploaded**, which also cleans up the preview files.
   Marking uploaded stays a separate click, so the cleanup never runs while Instagram is still to do.

Safeguards:
- The title, description, tags and file are read from the approved kit and the newest final in the FinalCut folder.
  None of them come from the browser.
- A video that already has `youtube-upload.json` is refused, so it is never uploaded twice. Delete that file only if
  the upload is really gone from YouTube.
- An upload needs the owner's confirmation (`confirm: true`). The `youtube-upload` command refuses it unless the kit
  is approved and the video is not marked uploaded yet. Studio's write token keeps other web pages from starting it,
  and CLAUDE.md forbids Claude (in chat or a Studio run) from ever starting it.
- Uploads go through the job queue, one job per video at a time, so an upload never runs during that video's render.
- Category is Education (27), language English, not made for kids. These are fixed in `ui/server/publish.mjs` and
  match what the kits suggest.

Files:
- `scripts/publish/youtube_auth.mjs`: one-time sign-in (`--check` shows the channel, `--forget` deletes the token)
- `scripts/publish/youtube_upload.mjs`: the upload (resumable, in 8 MB chunks; resumes after a dropped connection)
- `scripts/publish/youtube_lib.mjs`: token handling
- `ui/server/publish.mjs`: what Studio would send, what blocks it, and the job's manifest (`ui/state/publish/`)
- `ui/src/screens/video/Final.tsx`: the YouTube panel (`YoutubePublish`)

## One-time setup (YouTube)

Use your **personal** Google account, the one that owns the channel. Never use a Covenant House account. Everything
lives in `.secrets/`, which git ignores. Never paste these files into chat.

1. Go to https://console.cloud.google.com and create a project (for example "lore-scroll-publisher").
2. Go to **APIs & Services > Library** and enable **YouTube Data API v3**.
3. Go to **APIs & Services > OAuth consent screen** (also called "Google Auth Platform"):
   - user type **External**
   - app name of your choice
   - your own email as the support and developer contact
   - add yourself as a test user
4. **Publishing status: set it to In production.** An app left in **Testing** issues sign-ins that expire after 7
   days. Google then shows an "unverified app" warning on the sign-in page. For your own use you can click through
   it ("Advanced > Go to ..."), and you don't need verification.
5. Go to **Credentials > Create credentials > OAuth client ID**, type **Desktop app**. Download the JSON and save it as
   `c:\projects\Z_pipeline\.secrets\youtube-client.json`.
6. From the project root, run `node scripts/publish/youtube_auth.mjs`. Sign in and allow both permissions (upload
   videos, view your YouTube account). The script prints the channel it connected to. **Check it's the right
   one.**
7. Open a video's Final card in Studio. The YouTube section shows the channel name.

Permissions requested: `youtube.upload` and `youtube.readonly`, nothing more. To disconnect, run
`node scripts/publish/youtube_auth.mjs --forget` and remove the app at myaccount.google.com > Security > Third-party
access.

### Known limits (check them against Google's current docs; they change)

- **Audit:** videos uploaded through an API project that has not passed Google's **API compliance audit** are locked
  to **private**. Until the project passes, every upload arrives private whatever you choose. Studio then shows a
  warning, and you switch the video to public or scheduled in YouTube Studio. To lift the lock, apply through Google's
  "YouTube API Services - Audit and Quota Extension" form. It's free and reviewed by Google, so expect to wait.
- **Quota:** about 10,000 units a day by default. An upload costs roughly 1,600, so about 6 uploads a day, more than
  the 4-5 a week we make.
- **Thumbnails:** not sent. YouTube doesn't reliably accept custom thumbnails for Shorts through the API, and our
  first frame already is the thumbnail (the screen hook).
- **Pinned comment, playlist, related video:** pinning is not possible through the API. Playlists and the Shorts
  "Related video" link could be added later, but `youtube.upload` alone doesn't allow them.

## Instagram (next)

Plan:
- Use the **Instagram API** (Content Publishing) with your **Instagram professional account** (Creator or Business)
  and a Meta developer app in development mode, with you as its admin. That's enough to post to your own account
  without Meta's app review.
- **Steps:**
  1. Create a Reels media container with the kit's caption and the vertical thumbnail as the cover.
  2. Upload the MP4 through Meta's resumable upload. Studio runs on 127.0.0.1, so Meta can't fetch the file from a
     URL.
  3. Wait until processing finishes, then publish.
- **Same rules as YouTube:** a Publish button after gate 5, a confirmation, and the result saved to
  `FinalCut/<NN>-<slug>/instagram-upload.json`. A video with that file is never posted twice, and the token is stored
  in `.secrets/`.
- **Limits:** about 50 API posts a day. Long-lived tokens last about 60 days and have to be refreshed.
- **To check while building:** which login route Meta currently recommends (Instagram Login vs Facebook Login with a
  linked Page), and whether trial reels and collaborators are available through the API.

## Day-7 results (after Instagram)

- **YouTube:** the YouTube Analytics API, which needs the extra `yt-analytics.readonly` permission (a new sign-in):
  - views
  - average percentage viewed
  - likes, comments
  - subscribers gained
- **Instagram:** media insights (plays, reach, likes, comments, saves, shares).
- A **Fetch results** button on the Uploaded page fills in the day-7 fields. You still enter the "weakest beat" and
  the notes yourself.

## Decided against

- **A scheduling service (Buffer, Metricool, Later):** easier to set up, but it costs money each month and a third
  party holds the channel tokens. The direct APIs keep everything on this machine.
- **Automatically marking the video uploaded after YouTube:** it would clean up the preview files before Instagram
  is done. You mark it uploaded yourself once the video is live everywhere.
