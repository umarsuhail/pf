# Release notes

## 2026-12-30

### The sparkling mark covers loading, and Home opens smoothly
- The US mark on the opening screen now forms in full on its own and stays whole and sparkling until the site has finished loading and Home has settled behind it, then bursts into the stars. The starfield's shaders, the cockpit and the assistant are all ready before Home is shown.

## 2026-12-18 (later)

### The Skills card's planet is round again
- On a phone, the Earth in the Skills card's window could show its night side as a hard-edged black shape cutting across the stars, with straight edges at its right and bottom.
- The cause was the image itself. The planet in `earth2.png` was cut off by a straight line through its night side and by the image's own right and bottom edges. The window slowly turns the image, so those straight edges turned into view.
- The image now holds the whole planet: the same artwork, with the night side completed as a round disc and the canvas grown from 800 to 960px with even space on every side. The sunlit side is untouched, and the scene is scaled to match, so the planet sits exactly where and as big as before.
- The page now loads the smaller `earth2.webp` copy (from the first-load speed-up), so that copy was made again from the fixed image, at about the same size (46 KB).
- `npm run test:earth-art` checks that the planet is a whole round disc inside its image, and that the WebP copy is the fixed 960px image with transparency. It needs nothing installed.

## 2026-12-18

### Flight cards fit a phone screen
- When the flight is paused on a card to read it, the whole card now stays on a phone screen. Before, on a portrait phone (about 360 to 430px wide) the Skills and Experience cards were pushed off the left edge and Projects off the right, cutting off the start or end of the title, the text, "Read more" and the card's button.
- The cause: on phones each card kept part of its desktop sideways offset, and a card held at reading distance is drawn about 9% larger than its own width by the 3D perspective, so an 82vw card had almost no room left either side. Each card's offset is now cut down to what still fits with 12px to spare at each edge. Tablets and landscape phones, which have room, keep their offset, and the desktop layout is unchanged.
- `npm run test:card-fit` checks every card at 360, 375, 390, 412 and 430px wide. It needs nothing installed beyond Node 22.18 or newer.

### New title under the signature
- The line under "Umar Suhail" now reads "Stargazer" in place of "Skyline Nomad", for the night skies, the moon and the stars. It shows wherever the signature does: the loader, the Home card and the end of the flight.
