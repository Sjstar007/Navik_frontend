# AvsarPath Civic Indigo & Saffron

Stitch project 16065935195481686004. The **Verified Opportunities** and **Filter Opportunities** screens define the public website baseline. Runtime tokens and shared component styles live in [civic.css](src/app/civic.css). The original AvsarPath image at `public/assets/avsarpath.png` is the site logo.

## Color roles

| Role | Color | Usage |
| --- | --- | --- |
| Ivory Mist | `#F9F9FF` | Site canvas |
| White | `#FFFFFF` | Cards, form fields, dialog |
| Cool Mist | `#EEF0FA` | Secondary sections, selected filter background |
| Cool Slate | `#E0E2EB` | Raised surfaces and secondary hover |
| Midnight Ink | `#141B2B` | Main text and selected dark chips |
| Muted Ink | `#43474E` | Supporting copy and metadata |
| Civic Indigo | `#022448` | Primary actions, links, focus outlines |
| Saffron | `#D97707` | Verification icons and active-tab indicators |
| Saffron Wash | `#FFEDE3`, border `#FFB77D` | Active filter chips and result accents |
| Civic Teal | `#006A63`, wash `#F2FFFC` | Open and verified status |
| Cool Outline | `#C4C6CF` | One-pixel borders |

Primary buttons use Civic Indigo with white labels and Midnight Ink on hover. Secondary buttons use white, Cool Outline, and Midnight Ink. Keep saffron for indicators and teal for status.

## Typography

| Role | Typeface | Size / line | Weight |
| --- | --- | --- | --- |
| Display desktop | Crimson Pro | 48 / 54 px | 600 |
| Display mobile | Crimson Pro | 32 / 38 px | 600 |
| Section headline desktop / mobile | Crimson Pro | 36 / 42 and 28 / 34 px | 600 |
| Smaller headline | Crimson Pro | 24 / 30 px | 600 |
| Card title | Lato | 18 / 26 or 16 / 24 px | 700 |
| Body | Lato | 16 / 26 or 14 / 22 px | 400 |
| Control label | Lato | 14 / 20 px | 700 |
| Compact label | Lato | 12 / 16 px | 700 |
| Dates, IDs, counts | Spline Sans Mono | 12 / 16 px | 500 |

Fonts are served locally. Use real date and count values, with tabular figures where values align.

## Components and spacing

- Center sections at 1200 px. Use 16 px side padding on mobile and 24 px from the desktop breakpoint. Use the shared 4, 8, 16, 24, 32 and 48 px spacing scale.
- Keep the header at 64 px on desktop and the existing logo at 36 px high. Keep navigation text on one line when the desktop header fits.
- Opportunity cards use a white surface, 12 px corners, 1 px outline, and 20 px padding. Use a 16 px grid gap, two columns from the medium breakpoint, and one column on mobile.
- Buttons use 8 px corners, 14/20 px bold labels, and at least 40 px control height. Form inputs use at least 44 px height. Circular icon buttons use a 40 px box.
- Use a 20 px search or filter icon, an 18 px verification icon, and 16 px inline action icons. Use pill corners for filters and status chips.
- The filter dialog uses a 568 px desktop maximum, white surface, muted backdrop, 24 px interior padding, and a separate action footer. Keep focus visible and preserve keyboard dismissal.
- Separate sections with tone and a one-pixel border. Reserve a shadow for the dialog. Keep hover transitions around 120 ms and respect reduced motion.

Use `civic-container`, `civic-card`, `civic-input`, `civic-button-primary`, `civic-button-secondary`, and the icon size classes for new public UI. Preserve documented exceptions on the reference screens.
