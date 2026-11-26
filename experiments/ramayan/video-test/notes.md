# AI video comparison (Ramayan experiment)

Goal: one shot, four models, judged on Rama's likeness, the painted style holding, and natural
motion. Shot: Rama walks through a forest, stops, raises the bow and draws. Silent, 720p, 9:16.

## Start frame
- `forest-start-v1.png` (1296x2304). GPT Image 2.5 Flare image2image, 9:16, 2k, medium, 22 credits.
  OpenArt history `rltDwAkbVwXbfRlKbNHB`, resource `bM6Pwfn2fRBVf7yhtLRQ`.
  References: clean body sheet + face sheet. No watermark (Starter).
- Hits: same face, lotus-blue skin, jata bun and locks, ochre bark cloth over the left shoulder,
  rope belt, bow in the left hand, quiver at the hip, bare feet, no crown or jewellery; the forest
  is in the same angular painted style, golden dusk light.
- Note: he faces three-quarter front-right rather than a true side view; he is standing rather
  than mid-stride.
- Status: owner approved the run (2026-11-21).

## Runs (2026-11-21, 475 credits; balance after: 3449)
| Route | Model | Settings | Credits |
|---|---|---|---|
| Start frame | Veo 3.1 Lite | 4 s, 720p, 9:16, no audio | 80 |
| Start frame | PixVerse V6 | 5 s, 720p, no audio | 70 |
| References | Kling 3 Omni | 5 s, std (720p), 9:16, no sound | 125 |
| References | Seedance 2.0 Mini | 5 s, 720p, 9:16, no audio | 200 |

Starter runs 2 videos at once, so the four went in two pairs.

| Clip | History id | Result |
|---|---|---|
| `veo31-lite-v1.mp4` (4 s) | `ZkxlLU5XH7HRp6a9toSQ` | Keeps the painted look of the start frame best. No walk: he raises and draws straight away, then holds. **Added a white tilak on his forehead**, which the design leaves out. String lines look doubled. |
| `pixverse-v6-v1.mp4` (5 s) | `0lGMy4fNFb0c7Qts7EJr` | Style holds. Follows the most of the brief: walks toward camera, raises, draws. The nock sits at his mouth; in the last second he lowers the bow again (not asked). Cheapest. |
| `kling3-omni-v1.mp4` (5 s) | `Ak5JZi78pD9IUW1gTTfW` | Built from the sheets: a new, darker forest. Cleanest face and anatomy, likeness close to the sheets, walks then draws. Style drifts to smooth cel-shading, less of the painted texture. |
| `seedance2-mini-v1.mp4` (5 s) | `VpgDetOc0P89XRXh6ZNy` | Built from the sheets: nice light shafts, walks then draws, good drawing-hand position. Generic smooth 2D look; skin leans slightly violet. Most expensive. |

Side-by-side: `compare-4-models.mp4` (top: Veo, PixVerse; bottom: Kling, Seedance). Frame grids in `frames/`.

Takeaways: a start frame from our image model is what keeps the painted style; reference-only runs
drift toward generic 2D. Kling gives the best body and face. Next idea: Kling 3 Omni (or PixVerse)
animating our start frame, with the sheets as extra references where the model allows.
