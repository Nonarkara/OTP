# ART-STYLE.md: the SD plate

Owner: Dr Non Arkaraprasertkul. Measured 2026-12-06 from the owner's own reference
drawing (`sd-ref`, 1312 × 1199 px, transparent ground).

This file exists because a style that is only in someone's head cannot ship. Every
number below was measured off the reference, so a different agent can draw a new
slot and it will still belong to the same set.

## The style in one sentence

A super-deformed anime sticker: a head half the height of the figure, one thick
navy-black ink line, flat colour with a single hard shadow, standing on nothing.

## Measured from the reference

| Property | Measured | Rule for a new drawing |
|---|---|---|
| Head share of figure height | 575 px of 1101 px = **52%** | 50–55% |
| Head width against shoulders | 510 px head, 658 px shoulders = **78%** | 75–80% |
| Outline colour | **#0b1121** (16.8% of opaque pixels) | every line #0b1121, never pure black |
| Outline weight | 17–18 px at 1312 px wide = **1.3%** of width | 1.2–1.4%, uniform, closed shapes |
| Skin | **#fac092**, shadow **#e4a06e** | two tones, no third |
| Shirt grey | **#909098**, shadow **#7d7074** | two tones |
| Prop blue | **#506080** | the book / report blue |
| Hair | **#1d1e27** with short parallel hatch strokes | hatch for shine, never a highlight blob |
| Ground bar | **#d8a070** | only when the figure stands on something |

## The line rule changes with the slot size

The 1.3% line is measured on a 1312 px drawing. A `1 / 1` slot displays at 72–112 px,
so a 1024 px source is scaled by about 0.09 and that line lands at **1.2 px** — under
one device pixel, and it greys out. Small slots therefore use a heavier line.

The first rule written here asked for **2.2%** in the small slots. The plates were
then drawn at **1.7%** and measured at 72, 96 and 112 px on both grounds: the face,
the pointing hand and the shirt pattern all still read at 72 px, because the figure
is a solid mass and the line is its edge rather than its only signal. **The rule is
1.7%, and 2.2% was a guess that the render did not need.** A rule in this file is
worth nothing until a render has agreed with it.

## Banned

Gradients, glow, airbrush, photo texture, thin secondary lines, broken or sketchy
strokes, a visible neck, realistic proportions, drop shadows, frames, vignette,
and **any text inside the image** — Thai text stays HTML so it can be selected,
translated and read by a screen reader.

## Why this style ships

- **One line weight and flat colour** survive WebP at quality 82 with no banding and
  no fringe, which is where gradient-heavy art falls apart.
- **A head half the figure** keeps the face legible at 96 px. A realistic face at
  96 px is a smudge.
- **The ink is darker than the site's navy.** #0b1121 against the #1b2440 hero field
  reads as a figure on a ground, so a transparent slot works on both the navy panel
  and the #f6f4ef paper without a backing box.
- **No new colour token.** The plate's greys and blues sit inside the existing
  Sanzo Wada Plate 312 family; only the ink is new, and it is an ink.

## What the style is not

It is not the art this package shipped up to 7 December 2026. `narrator-hero`,
`narrator-cost` and `narrator-report` were semi-realistic figures of a man with a
moustache in a dark floral shirt — a different drawing language, a different
palette, and not the author whose name the alt text carries. Restyling is not a
coat of paint over those files; they were replaced by new drawings. The
replacement set is held uncommitted — see [the archived brief](../studies/archive/site-2026-12-13/ART-BRIEF.md).

## What the render showed about the old set

Measured on the 4 December 2026 files, before the redraw:

- At the 72 px phone size the old `narrator-cost` face was not readable as a person;
  the moustache and the dark floral shirt became noise. The new plate at the same
  72 px still shows eyes, mouth and the pointing hand.
- On the navy hero field the old dark floral shirt lost its edge against #1b2440.
  The plate's grey #909098 keeps the figure separate from the field.
- The old `narrator-report` carried a **471 px wide near-black bar** along its bottom
  edge — a background-removal artefact under the hands, 30% of the opaque pixels in
  the bottom eighth of the frame. On paper it read as a black box under the figure.

## One slot is never seen

`officer-questions` sits inside `<details class="reader-detail">` in `index.html:159`,
which is collapsed on load. The illustration is drawn, shipped and paid for, and a
reader who never opens the disclosure never sees it. An image that never appears
does not earn its role.

**Owner's decision, 7 December 2026: leave it as it is.** This is recorded so the
next agent does not raise it again as an open finding. It is a choice, not an
oversight.

