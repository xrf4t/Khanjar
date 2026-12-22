# Khanjar website

- **See it:** open `site/index.html` in any browser. The Bangla version is in `site/bn/`.
- **Change prices, sizes, WhatsApp number, address, licence or delivery charges:** edit `src/store.json`, then run `node src/build.mjs`.
- **One-file version:** `khanjar-one-file.html` is the whole website in a single file.
- **Change wording:** edit `src/text.mjs`, then run `node src/build.mjs`.
- **Add a product photo:** save it as `site/assets/img/<product id>.webp` and set `"photo": true` in `src/store.json`.
- **Prices still to come:** a size with `"price": null` shows "Price coming soon". Type the number in its place when you have it.
- **Trade licence:** the line is hidden while `licence` is empty in `src/store.json`, and appears once you fill it in.
- **Offers:** the free delivery amount and gift box price are `freeDeliveryFrom` and `giftBox` in `src/store.json`.
- **Out of stock:** add `"out": true` to a product, or delete it when the product is back.
- **Put it online:** upload everything inside `site/`.
- **Checkout:** the page is built in `src/build.mjs` and works through the checkout part of `src/app.js`. Orders are sent as a WhatsApp message.
- **bKash, Nagad, Rocket and bank details:** fill in `payments` in `src/store.json`, then run `node src/build.mjs`. Until then the checkout shows a placeholder.
- **Divisions, districts and upazilas:** `src/bd.js`.
- **Put it on Cloudflare:** `wrangler.jsonc` is ready for the Worker named `khanjar`. It puts the `site` folder online.
