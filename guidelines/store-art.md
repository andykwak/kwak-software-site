# Store poster and box art

How every Kwak Software app lays out the poster art (1440 x 2160) and the 1:1
box art (2160 x 2160) for its Microsoft Store listing. Pecan's are the
reference: [pecan-poster.png](pecan-poster.png) and [pecan-box.png](pecan-box.png).
ReKarver's follow them, drawn by `packaging/make-store-images.py` in the
recarve repository.

Sizes and positions are shares of the picture's height, so they work at the
smaller sizes Partner Center also takes (720 x 1080 and 1080 x 1080).

## Both

- One solid background in the app's colour, and a band along the bottom in
  its darker colour (for ReKarver, the colour and the strip of its icon).
  No gradients, no photos.
- The icon's mark, large, in the upper middle: Pecan's P, ReKarver's R. Not
  the whole square icon: its darker strip and glyph would repeat the band
  along the bottom.
- The app's short name under the icon, in white Public Sans (SemiBold or
  Medium), centred.
- The photo glyph (the outlined picture with two hills and a sun) in the
  band, centred on the band's height.
- Nothing else: no taglines, prices, badges or screenshots.

## Poster (1440 x 2160)

| What | Where |
|------|-------|
| Icon | from 18% to 61% of the height; about 45 to 55% of the width |
| Name | capitals 7.8% of the height tall, centred at 68% |
| What the app does ("Photo Organizer", "Photo Recovery") | capitals 3.75% tall, centred at 78%, white with a little of the background mixed in |
| Band | the bottom 14% |
| In the band | the glyph and "Kwak Software" side by side, centred, in the same pale white; capitals 2.4% tall |

The line under the name is translated, so the poster is drawn once per
listing language (ReKarver's French one says "Récupération de photos").

## Box art (2160 x 2160)

| What | Where |
|------|-------|
| Icon | from 15% to 62% of the height |
| Name | capitals 8.3% of the height tall, centred at 70% |
| Band | the bottom 18.5% |
| In the band | only the glyph, white, about 6.5% of the width, centred |

The box art has no subtitle and no company name. With no words to translate
but the app's name, one box art serves every listing language.
