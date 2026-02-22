# Noel's Board Game Theater — Design Doc

## Overview

A single-page showcase site for Noel's favorite board games, styled as a classic theater stage. Each game is revealed with a Three.js cloth-physics red velvet curtain animation, showing the game's rating and review.

## Tech Stack

- Plain HTML/CSS/JS (no framework, no build tools)
- Three.js via CDN for cloth curtain simulation
- WebGL fallback to CSS slide animation

## Layout

Single spotlight stage design:

- **Header**: "Noel's Board Game Theater" — serif/display font, gold on dark background, subtle spotlight glow
- **Main stage**: Large centered area (~60-70% viewport) with gold proscenium arch frame. Contains the Three.js curtain canvas overlaying game content
- **Thumbnail strip**: Below the stage, 6 small cards showing game titles + star ratings. Active game highlighted with gold border/glow
- **Navigation arrows**: Left/right arrows flanking the stage
- **Background**: Deep burgundy/near-black. Stage floor has warm wood-grain texture (CSS gradient)

## Curtain System

- Three.js scene rendered into a `<canvas>` overlay on the stage
- Two cloth meshes (left/right panels) with particle-based physics, hanging from a top rail
- Red velvet texture (~100KB tileable image)
- On click: inner edge constraint points animate outward, fabric bunches and folds naturally
- On game switch: curtains close → content swaps → curtains reopen
- Simulation pauses when curtains are fully open (no idle CPU)
- Fallback: CSS slide animation if WebGL unavailable

## Game Content (revealed behind curtain)

- **Game image**: Large centered placeholder (box art to be added later)
- **Game title**: Large serif text
- **Star rating**: Gold filled/half-filled/empty stars (supports half stars)
- **Genre tag**: Small pill badge (e.g. "Pure Negotiation", "Social Deduction")
- **Review text**: Playbill-styled paragraph, warm cream/parchment, serif font

## Game Data

Games ordered low → high rating (finale = best game):

| # | Title | Rating | Genre |
|---|-------|--------|-------|
| 1 | Chinatown | 4.0 | Pure Negotiation |
| 2 | Fae | 4.0 | Area Control + Social Deduction |
| 3 | Catan | 4.0 | Pure Negotiation |
| 4 | I'm the Boss | 4.5 | Pure Negotiation |
| 5 | Zoo Vadis | 4.5 | Pure Negotiation |
| 6 | Skull | 5.0 | Social Deduction |

Data stored as a JS array of objects for easy editing.

## Interactions

1. Page loads → first game selected, curtain closed
2. Click stage → curtains part with cloth physics
3. Game content fades in as curtains clear
4. Click different thumbnail → curtains close, content swaps, curtains reopen
5. Left/right arrows advance sequentially with same close-swap-open flow
6. Subtle radial spotlight brightens when curtain opens, dims when closed

## Visual Style

Classic theater: rich reds and golds, velvet curtains, wood stage floor, warm spotlights, dark background. Elegant and theatrical.

## File Structure

```
noelsboardgames/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── curtain.js
├── textures/
│   └── velvet.jpg
└── images/
```
