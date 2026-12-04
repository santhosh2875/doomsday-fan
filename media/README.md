# Media slots

The full-screen clips are played by the scroll: the section pins, scrolling moves through the clip (backwards when
scrolling up), and the page carries on once the clip reaches its last frame. The orbit cards and the film strip already
move with the scroll, so their clips play on their own on a loop while they are on screen.

To change a clip:
1. Put the new `<slot>.mp4` here (H.264, 16:9 unless noted). The plan of what was cut from which video is
   `showcase/doomsday/clips.json`; cut with `python -I tools/showcase/cut_clips.py <plan.json> doomsday-fan/media`.
2. Rebuild the picture sequences the site actually shows:
   - `python -I tools/showcase/extract_frames.py doomsday-fan/media 1600 frames 3` for computers;
   - `python -I tools/showcase/extract_frames.py doomsday-fan/media 720 frames-sm 4` for phones.

A section's scroll length follows its clip length (50 vh of scrolling per second of footage).
Clips must not start on a black frame or a fade from black, because the section pins on frame 0.
The plan file can join several pieces into one clip (`parts`) or stretch a short shot (`slow`, motion-interpolated).
Keep logos and title cards out of the clips.

Stills (`.jpg`, `.png` or `.webp`) are used as they are. A slot with no file shows animated placeholder art.

| Slot | Where | Shape | Kind |
|---|---|---|---|
| `hero` | first screen; the title rises as Doom opens his arms | 16:9 | clip |
| `card-doom`, `card-thor` | orbiting cards (loop on their own) | portrait 3:4 | clip |
| `card-loki`, `card-steve`, `card-ff`, `card-shuri` | orbiting cards | portrait 3:4 | still |
| `loki`, `ff`, `steve` | full-screen spotlights | 16:9 | clip |
| `panel-1`, `panel-2`, `panel-3` | comic panels (Doctor Doom) | any | still |
| `clip-1` … `clip-5` | the cinematic timeline film strip (loop on their own) | 16:9 | clip |
| `thor` | Thor scene ("Thor enters the fray" / "The god of thunder") | 16:9 | clip |
| `finale` | last screen behind the big title | 16:9 | clip |

Footage from the films belongs to its owners: this is an unofficial fan tribute.
