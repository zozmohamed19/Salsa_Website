# Salsa — مطعم صلصة

An Arabic (RTL) restaurant ordering site: menu with categories, item details, cart and checkout,
a printable order invoice, order tracking by code, and an admin panel for menu items and live orders.

The site runs as a **static demo with no server at all**. The menu comes from a local dataset and
orders are stored in the visitor's browser, so every screen works when someone opens the link.

## Project structure

```
frontend/               static site (this is what gets deployed)
  index.html            menu, item details, cart, order tracking, admin panel mount
  invoice.html          printable order invoice
  login.html            admin login (demo credentials only)
  panel/
    admin-9x21.html     admin dashboard
    admin.js            admin dashboard logic
  script.js             storefront logic
  demo-data.js          demo menu + browser-side order store  ← the "fake backend"
  style.css             custom styles
  assets/menu/          menu photos
backend/                Express + Socket.IO API (not used by the demo, not touched here)
```

`backend/` belongs to a teammate. The demo never calls it, and nothing in it was changed.

## Stack

- Plain HTML, CSS and JavaScript — no build step, no framework
- Tailwind CSS (CDN build), Font Awesome, Cairo font from Google Fonts
- Optional API in `backend/`: Express + Socket.IO, data kept in memory

## Run it locally

```bash
cd frontend
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (`npx serve` works too.) Opening `index.html` directly from the
file system mostly works as well, but a local server matches how the site is hosted.

## How the demo data works

`frontend/demo-data.js` is the whole "backend" for the demo:

- **`SALSA_DEMO_PRODUCTS`** — 14 menu items: `name`, `price` (EGP), `cat`, `img`, `desc`.
  Edit this array to change the menu. Categories are derived from `cat`, so a new category shows up
  on its own.
- **`SalsaDemoOrders`** — a small localStorage store. A demo order is saved under the
  `salsaDemoOrders` key, which is what order tracking and the admin panel read from. Clear the site
  data in the browser to reset it.
- **`SALSA_CONFIG.apiBase`** — empty means demo mode. Set it to a server URL to talk to a real
  backend instead.

An amber banner at the top of the site and a note on the invoice mark it as a demo. The banner only
appears when `apiBase` is empty.

Admin panel: <login.html> → `admin` / `admin123`. In demo mode the product list is read-only
(adding and editing products needs the real server); order status changes are saved in the browser.

## Screens

| Screen | What works in the demo |
| --- | --- |
| Menu (`index.html`) | Categories from the data, filter, 14 items with photos and prices |
| Item details | Click any card: photo, description, price, add to cart |
| Cart | Add, remove, live count and total, delivery form |
| Checkout → invoice | Order saved locally, invoice rendered and printable |
| Track order | Enter the order code (e.g. `ORD4912`) to reopen its invoice |
| Admin panel | Product list, incoming orders, status buttons |

## Connecting the real backend

Set `apiBase` in `demo-data.js` to the API URL, then delete the `<script src="demo-data.js">` tags
in `index.html` and `panel/admin-9x21.html`. The frontend then talks to `backend/server.js`, which
serves:

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/products` | — | array of `{ name, price, cat, img }` |
| POST | `/order` | `{ code, time, name, phone, address, items, total, status }` | `{ success: true }` |
| GET | `/track/:code` | — | the order, or `{ error: "not found" }` |
| POST | `/update-status` | `{ code, status }` | `{ success: true }` |
| POST | `/add-product`, `PUT /update-product/:name`, `DELETE /delete-product/:name` | product | `{ success: true }` |
| Socket.IO | `newOrder`, `orderUpdated` | — | live events for the admin panel |

That server keeps everything in memory (no database), so it starts with an empty menu and loses
orders when it restarts.

## Deploy on Vercel

1. Fork this repo to your own GitHub account.
2. In Vercel: **Add New → Project**, import the fork.
3. Set **Root Directory** to `frontend`.
4. **Framework Preset**: Other. Build Command: empty. Output Directory: empty (or `.`).
5. Deploy.

No environment variables are needed for the demo. `frontend/` is the only folder that has to be
deployed.

## Limits of the demo

- It is a portfolio demo, not a working ordering service: no payments, no server, no real delivery.
- The admin login is client-side (`admin` / `admin123`) and the panel guard is a localStorage flag.
  Fine for a demo, not for production — real auth needs the backend.
- Tailwind is loaded from its CDN build. A production version should build Tailwind locally.
- Menu photos are CC-licensed stock photos (credits below), not photos of the restaurant's food.

## Photo credits

All menu photos are used under Creative Commons licenses via [Openverse](https://openverse.org).

| File | Title | Author | License | Source |
| --- | --- | --- | --- | --- |
| pizza-margherita.jpg | Margherita Pizza - Abbotsford Slow Food Convent Cafe | avlxyz | CC BY-SA | https://www.flickr.com/photos/10559879@N00/2684906438 |
| pizza-veggie.jpg | Vegetarian Pizza - Paesano | avlxyz | CC BY-SA | https://www.flickr.com/photos/10559879@N00/4192667968 |
| pizza-bbq-chicken.jpg | Grilled gluten-free BBQ chicken pizza | Gudlyf | CC BY | https://www.flickr.com/photos/80093862@N00/3647617987 |
| pizza-cheese.jpg | Triple Cheese Pizza | lynac | CC BY | https://www.flickr.com/photos/39932276@N00/272253976 |
| shawarma-chicken.jpg | Veggie Shawarma | whologwhy | CC BY | https://www.flickr.com/photos/60417477@N00/7884232442 |
| sandwich-kofta.jpg | Pita bread sandwich | bluewaikiki.com | CC BY | https://www.flickr.com/photos/85356407@N00/2169221425 |
| burger-beef.jpg | Ettore's Hamburger | ray_explores | CC BY | https://www.flickr.com/photos/66801522@N00/15324282248 |
| meal-grilled-chicken.jpg | Vietnamese style grilled chicken over rice | stu_spivack | CC BY-SA | https://www.flickr.com/photos/35034346243@N01/1511223353 |
| meal-mixed-grill.jpg | Mixed grill platter | stu_spivack | CC BY-SA | https://www.flickr.com/photos/35034346243@N01/6161151515 |
| meal-kofta.jpg | Egyptian Entree | La.Catholique | CC BY | https://www.flickr.com/photos/38559542@N02/6139521904 |
| shish-tawook.jpg | Lamb and Chicken Wing Skewers | avlxyz | CC BY-SA | https://www.flickr.com/photos/10559879@N00/4953204751 |
| juice-mango.jpg | Mango & kiwi juice | gadl | CC BY-SA | https://www.flickr.com/photos/24183489@N00/193763879 |
| juice-orange.jpg | Orange juice glass | Retinafunk | CC BY-SA | https://www.flickr.com/photos/59328597@N00/5453634156 |
| soft-drink.jpg | Choose your thirst-quenchers | ^riza^ | CC BY | https://www.flickr.com/photos/44115070@N00/180330713 |

## License

MIT — see [LICENSE](LICENSE).
