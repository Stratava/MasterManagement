# Master Management

Marketing website for Master Management, Stratava's AI-native platform for Managing Agents of sectional title schemes.

The site is a single static page with no build step. It uses the Master Management design system: colour, type, spacing and radius tokens, the component styles, Phosphor icons and the logo marks.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html` | The homepage |
| `privacy.html`, `terms.html` | Privacy notice and website terms |
| `404.html` | Not-found page (Netlify serves it automatically) |
| `robots.txt`, `sitemap.xml` | Search engine files |
| `assets/css/fonts.css` | Plus Jakarta Sans and the Phosphor icons this site uses, served from `assets/fonts/` |
| `assets/css/components.css` | Design-system component styles (buttons, tags, cards, steps, FAQ, status pills) |
| `assets/css/site.css` | Design tokens as CSS variables, page layout, nav, menus, demo modal, pricing and the legal pages |
| `assets/js/main.js` | Nav menus, Book a demo modal, FAQ accordion, contact form, pricing calculator and Try Manje |
| `assets/img/` | Logo marks and favicon. `assets/img/signature/` holds email-signature images that sent emails link to, so do not rename or remove them. |

## Deploy

The forms rely on Netlify Forms, so deploy on Netlify. On another static host the forms fall back to the visitor's email app.

## Before going live

- **Lead capture:** the Book a demo modal and the contact form submit to Netlify Forms (form names `demo` and `contact`). In the Netlify site, turn on form detection (Forms → Enable form detection) and add an email notification to hello@mastermanagement.africa for both forms, or submissions are stored but nobody is told. If a submit fails, the visitor is offered their email app instead.
- **Legal review:** `privacy.html` and `terms.html` were drafted from what this site does. Have them reviewed, and confirm the Information Officer contact, the hosting and email providers named, and the retention wording.
- **Statistics:** the CSOS figures cite the 2024/25 annual report. Check them against the report and update them when a newer one is published.
- **Login links:** Owner, Tenant, Property Manager and Service Provider Login open the demo sign-in at `https://app.mastermanagement.africa/sign-in?as=owner` (`tenant`, `agent`, `provider`).
- **Icons:** `assets/fonts/phosphor-*-subset.woff2` hold only the icons in use. To add an icon, re-subset from `@phosphor-icons/web` 2.1.1 and add its rule to `fonts.css`.
- **Small screens:** below 1100px the section links move into the menu button in the nav. The Try Manje panel opens by itself only on screens wider than 720px.
- **Font:** the design system names Gordita first. The site falls back to Plus Jakarta Sans unless Gordita is licensed and added.
