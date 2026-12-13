# LEVERAGE Central Asia

A responsive business-card website built with HTML, CSS and vanilla JavaScript.
Includes the rotating business card, animated expertise panels, programme previews,
founder profiles, Gmail links and individual LinkedIn QR codes.

## Publish with GitHub Pages

1. Create a public GitHub repository, for example `leverage-central-asia`.
2. Upload all files and the `assets` folder from this directory to the repository.
   `index.html` must be at the repository root, beside `app.js` and `styles.css`.
   Extract the ZIP before uploading; upload its contents rather than the ZIP itself.
3. Open the repository's **Settings > Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Choose the **main** branch and **/(root)** folder, then click **Save**.
6. When publication finishes, use **Visit site** in the Pages settings.

For a repository named `leverage-central-asia`, the usual address is
`https://YOUR-USERNAME.github.io/leverage-central-asia/`.
GitHub Pages supplies the actual published address in the repository settings.

Official setup instructions:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Files to edit

- `index.html`: page content and component structure.
- `styles.css`: colours, typography, layout and CSS animations.
- `app.js`: card rotation, accordion animation, QR selection, sharing and contacts.
- `assets/`: founder portraits, LinkedIn QR images, company-profile PDF and fonts.
- `.nojekyll`: makes GitHub Pages serve this static website directly.

The website needs no build step, package installation or backend.
The optional `server.mjs` is only for local preview; GitHub Pages serves the files itself.

## Preview locally

With Node.js installed, open a terminal in this directory and run:

```sh
node server.mjs
```

Then open `http://127.0.0.1:4173`.

## Contact details and sharing

Contact details are in the `PEOPLE` object near the top of `app.js`:

- Shynar Jetpissova: `shynarj@gmail.com`.
- Maxut Molynbay: `Maxmolynbay@gmail.com`.
- General company contact: `+7 701 524 2844`, configured in `COMPANY_PHONE`.

Each QR code points directly to that founder's LinkedIn profile.
The website's Share button automatically uses the address where this copy is hosted,
including a GitHub Pages repository path. No domain edit is required before uploading.

## Content and fonts

Company content, portraits and the downloadable PDF come from the supplied company profile.
Programme artwork illustrates proposed formats. Font licenses for Cormorant Garamond
and Manrope are included in `assets/`.
