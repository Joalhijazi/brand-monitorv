# Mahmoud Albarkat

Arabic RTL landing page for a trading education community. The site uses plain HTML, CSS, and JavaScript; no build step or framework is required.

## Run locally

Open the project folder in VS Code and run `index.html` with Live Server, or open the HTML file directly in a modern browser.

## Add links and media

Edit `js/site-config.js`; all link, video, image, logo, social, and displayed-stat values are centralized there. Keep unavailable URLs as empty strings: their controls remain disabled or show a clear placeholder rather than linking to a fake destination.

- `LINK-01`: partner account registration URL.
- `LINK-02`: learning platform URL.
- `LINK-03`: community URL.
- `LINK-04`: contact URL.
- `LOGO-01`: logo image path (leave empty to use the text-only name).
- `IMAGE-01`: coach/team photo for section 08.
- `IMAGE-02` and `IMAGE-03`: event photos for section 09.
- `VIDEO-01` through `VIDEO-04`: section 12 video links in order V1 to V4.
- `VIDEO-05`: section 13 member experience video V5.
- `social`: optional Instagram, YouTube, and X profile URLs.
- `stats`: the three supplied community figures. Update only with verified figures.

The supplied original logo is stored as `assets/images/Logo-01.png`; `Logo-01-optimized.png` is a cropped, resized copy used by the header and footer. Place the three photos in `assets/images/` and set their matching `IMAGE-*` values above. The four section 12 cards open `assets/videos/v1.mp4` through `v4.mp4` in a new tab when clicked, without loading videos into the cards. Section 13 uses `V5.mp4`. Leave unavailable media values empty to keep placeholders visible and avoid broken sources.

`LINK-01` is the trading account registration URL and is still blank pending the real link. `LINK-02` (learning platform), `LINK-03` (community), `LINK-04` (contact), and the Instagram, YouTube, and X profile URLs are also blank. Their existing controls remain visible but disabled with a note instead of pointing to a placeholder destination.

The affiliate registration button is intentionally unavailable until a real partner URL and current account terms are supplied. The financial disclosure should be retained when editing the page.
