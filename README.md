# Secret Gift Box — website

A bilingual (Georgian first, English second) gift-box shop with animations, a cart and an order form that sends each order to your email (Netlify Forms) and offers a one-tap WhatsApp message.

## What is where

Everything you see on the site comes from the `content/` folder, which the admin panel edits:

| File | What it holds |
|---|---|
| `content/pages/*.json` | each page as a list of **sections** (add, remove, reorder, hide) |
| `content/pages/custom.json` | extra pages you create (open at `yoursite/#page-<address>`) |
| `content/products.json` | the boxes: name, price, old price, badge, photos, hints, "sold out" |
| `content/occasions.json`, `reviews.json`, `faq.json` | occasions, customer reviews, questions & answers |
| `content/design.json` | every colour (main palette + 100 details), title font, logo, favicon, page background, box pictures, gift drawings, icons |
| `content/settings.json` | menu, footer, contacts, delivery price, announcement bar |
| `content/labels.json` | page names, button texts and other small texts |
| `css/`, `js/` | design and animations (no need to touch) |

## Before you go live, change in Settings → Menu, contacts & delivery

- `contact.whatsapp` — your WhatsApp number, digits only, with country code (e.g. `9955XXXXXXXX`)
- `contact.phone`, `contact.email`, social links
- `settings.showPlaceholderNotes` — set to `false` once real prices and photos are in

Product photos: put them in a folder such as `images/` and list them in a product's `"images": ["images/grandma-1.jpg", "images/grandma-2.jpg", "images/grandma-3.jpg"]`. Until then, the illustrations are shown.

## Put it on Netlify (quick preview, no GitHub needed)

1. Go to https://app.netlify.com/drop and log in (free account).
2. Drag this whole folder onto the page.
3. Netlify gives you a link like `something.netlify.app`.
4. In Netlify: **Site configuration → Forms → Form notifications → Add notification → Email** and enter your email. Every order and contact message will then be emailed to you.

To update the site with Drop, drag the folder again on the site's **Deploys** page.

## Admin panel (`yoursite/admin`)

The admin panel is already in the `admin/` folder. It needs the site to come from GitHub (Netlify Drop alone can't save changes). One-time setup, about 20 minutes:

1. **GitHub account:** sign up free at https://github.com/signup.
2. **New repository:** on GitHub click **New repository**, name it `secret-gift-box`, choose **Private**, create it.
3. **Upload the files:** on the new repository page click **uploading an existing file**, drag in everything *inside* this folder (not the folder itself), then **Commit changes**.
4. **Connect Netlify:** in Netlify choose **Add new project → Import an existing project → GitHub**, pick `secret-gift-box`, leave the build settings empty, and **Deploy**.
5. **Turn on log-in:** in the Netlify project open **Project configuration → Identity → Enable Identity**. Then set **Registration** to **Invite only**, and under **Services → Git Gateway** click **Enable Git Gateway**.
6. **Invite yourself:** **Identity → Invite users**, enter your email. Open the email, click the link, choose a password.
7. **Log in:** go to `yoursite.netlify.app/admin` and log in with that email and password.

Every **Publish** in the admin panel saves to GitHub, and the live site updates about a minute later.

Order emails: **Project configuration → Forms → Form notifications → Add notification → Email**.
