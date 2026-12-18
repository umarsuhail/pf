# Release notes

## 2026-12-18

### Flight cards fit a phone screen
- When the flight is paused on a card to read it, the whole card now stays on a phone screen. Before, on a portrait phone (about 360 to 430px wide) the Skills and Experience cards were pushed off the left edge and Projects off the right, cutting off the start or end of the title, the text, "Read more" and the card's button.
- The cause: on phones each card kept part of its desktop sideways offset, and a card held at reading distance is drawn about 9% larger than its own width by the 3D perspective, so an 82vw card had almost no room left either side. Each card's offset is now cut down to what still fits with 12px to spare at each edge. Tablets and landscape phones, which have room, keep their offset, and the desktop layout is unchanged.
- `npm run test:card-fit` checks every card at 360, 375, 390, 412 and 430px wide. It needs nothing installed beyond Node 22.18 or newer.

### New title under the signature
- The line under "Umar Suhail" now reads "Stargazer" in place of "Skyline Nomad", for the night skies, the moon and the stars. It shows wherever the signature does: the loader, the Home card and the end of the flight.
