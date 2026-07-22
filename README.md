# Tropical Drum Co. Ltd: African Mart 🌴🥁

A simple ecommerce storefront for **Tropical Drum Co. Ltd (African Mart)**, an African
hair-care, cosmetics and foods shop at Langstrasse 238, 8005 Zürich, Switzerland.

Built with plain **HTML, CSS and JavaScript**: no frameworks, no build step.

## Features

- **65+ real products** across 8 categories: relaxers & kits, texturizers,
  shampoo & conditioner, moisturizers, curl & styling, kids & baby, natural oils
  and treatments (ORS, Dark & Lovely, Cantu, African Pride, Creme of Nature,
  Luster's Pink, Palmer's, and more).
- **Category filters + live search** over names, brands and descriptions.
- **Shopping basket** with quantities, persisted in `localStorage`.
- **WhatsApp checkout**: the basket is turned into a pre-filled WhatsApp order
  message to the shop (+233 54 295 0106).
- **Product quick-view** modal with variant selection (Regular / Super / Coarse…).
- Brand palette taken from the shop flyer: burnt orange, coconut cream,
  cobalt blue and wordmark yellow, with the flyer's geometric maze pattern.
- Fully responsive; graceful branded placeholders for any missing product photo.

## Run it

Just open `index.html` in a browser, or serve the folder:

```sh
npx serve .
# or
python -m http.server 8000
```

## Structure

```
index.html              single-page storefront
css/style.css           all styling (CSS variables for the brand palette)
js/products.js          product catalog data
js/app.js               filtering, search, cart, WhatsApp checkout
images/                 brand imagery
images/products/        product photos (fetched via scripts/fetch-images.sh)
scripts/fetch-images.sh, re-downloads product photos from the web
```

## Contact

- 📞 +41 44 271 19 13
- 💬 WhatsApp: +233 54 295 0106
- 🌐 https://www.tropicaldrum.com
