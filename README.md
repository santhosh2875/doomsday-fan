# Avengers: Doomsday — fan tribute site

An unofficial, fan-made tribute site for *Avengers: Doomsday* (in cinemas 18 December 2026).
Not affiliated with or endorsed by Marvel Studios or Disney. All characters, names and footage belong to their owners.

**Live:** https://santhosh2875.github.io/doomsday-fan/

## How it works

- Plain HTML, CSS and JavaScript, with no build step. Open `index.html` through any local web server.
- Nothing plays by itself in the full-screen sections. Each one pins while you scroll and the scroll plays its clip
  (backwards when you scroll up). Once the clip reaches its last frame, the page carries on.
- The clips are numbered JPEG frames drawn on a canvas, which scrub smoothly in both directions:
  - `media/frames/` for computers;
  - `media/frames-sm/` for phones.
- The orbiting character cards and the cinematic film strip already move with the scroll, so their clips loop on their own.
- `?tour=1` makes the page scroll itself on a fixed timetable (used to record the showcase reel).

Sections: glitch intro → hero (Doctor Doom) → the six players on a turning ring → Loki → Fantastic Four →
comic panels → the cinematic timeline → Thor → Steve Rogers → the road to Doomsday (2008–2026) → finale.

See `media/README.md` for the media slots and how to swap a clip.
