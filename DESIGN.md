# Design direction

Taken from the project brief. Where a decision was mine, the reason is given.

Reading this as: a personal portfolio for employers, clients and academics, in the language of a handcrafted indie game with an editorial layer on top.
Dial: ENERGY 2 / RHYTHM 3 / MOTION 3.

## Idea
"Nothing here is ever really finished."

The motif is the dashed or outlined line: anything unfinished is drawn that way. It appears in the title (UNFINISHED is half outlined), in sections that are not written yet, in the status of experiments, and in the line that leads to the next world or project. A solid line means done. Do not use dashes as decoration.

## Palette
- Navy `#101B2C`: background. Midnight `#263E57`: pressed and selected surfaces.
- Cream `#E9E2D0`: text. Cream soft `#B6B6B0`: secondary text.
- Sky `#A7C3D8`: links and buttons only.
- Yellow `#D7D19F`: focus ring, current page, lit windows. Used sparingly.
- Terracotta `#B87D59`: only inside the 3D worlds.

Dark is fixed because the brief sets the scene in space.

## Type
- Satoshi for headings and text, carried over from the current portfolio.
- IBM Plex Mono for coordinates, dates and system status only. It looks like instrument labelling, which suits the retro science fiction setting.

## Structure
- The 3D canvas stays mounted while pages change. Routes move the camera.
- Every page is complete HTML without the canvas, so the site works with no WebGL, for screen readers and for search engines.
- Case studies and the project index have no 3D at all: the work leads.

## Motion
- Camera flights show where you are going. Ambient motion makes the worlds feel lived in.
- "Pause motion" stops it. `prefers-reduced-motion` starts paused and cuts instead of flying.

## Writing
- First person, plain, specific. No em dashes. No invented numbers, outcomes or quotes: missing facts stay visible as "Not written yet".
