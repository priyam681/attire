# Attire: Shopify theme

- `assets/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/`, `templates/`: Online Store 2.0 theme
- `attire-theme.zip`: the same theme, ready to upload
- `store-data/products.csv`: 72 pieces and 24 looks
- `store-data/journal/`: the 5 journal articles

## Setup in Shopify admin
1. **Settings → Store defaults:** set the currency to EUR (prices in the CSV are euros).
2. **Online Store → Themes → Add theme → Upload zip file:** `attire-theme.zip`.
3. **Products → Import:** `store-data/products.csv`. Shopify downloads the images from the Framer site, so keep it published until the import finishes. Stock is set to 10 per size; change it before selling.
4. **Products → Collections**, create two automated collections and publish both to Online Store:
   | Title | Handle | Condition | Theme template |
   |---|---|---|---|
   | Collection | `collection` | Product type is not equal to `Look` | Default collection |
   | Looks | `looks` | Product type is equal to `Look` | `looks` |
5. **Online Store → Pages**, create `Atelier` (template `atelier`), `Stores` (template `stores`), `Legal` (template `legal`), `Contact` (template `contact`), `About us` (template `about`), `Privacy policy` (template `privacy`), `Shop policy` (template `policy`). Leave their content empty: Contact and About us are edited in the theme editor, and the Privacy and Shop policy text shows until you write your own. The policy text is placeholder copy, so replace it before selling.
6. **Online Store → Blog posts**, create a blog with the handle `journal`, then one post per file in `store-data/journal/`. The comment at the top of each file gives title, handle, excerpt, date, tags and image. Paste the rest in the editor's HTML view. Keep the tags as written: they link the products under "In this story".
7. **Content → Menus:** header links come from `main-menu` (Collection, Looks, Atelier, Journal); footer links from `footer` (Collection, Looks, Atelier, Stores, Legal, Journal). Collection page category tabs come from `category-tabs`, one link per tag, such as Collection filtered by `outerwear`.

## Editing the text and images
- Page and section text: theme editor, on the section itself (header, footer, bag, each page template).
- Shared wording (buttons, messages, look labels): theme editor → Theme settings.
- Colours and fonts: theme editor → Theme settings. To change fonts, turn off "Use original fonts" first.
- Page width (preset or custom px / %) and left-right padding (desktop and mobile, px / %): Theme settings → Layout.
- Heading size, weight, style and colour, and body text size: Theme settings → Headings and text.
- All buttons: Theme settings → Buttons.
- One section or block: click it in the theme editor → Background colour and Text colour. Leave empty for the theme colours; a chosen colour is used in light and dark mode.
- Look pop-up and search panel colours: Theme settings → Pop-up and search colours.
- Products, collections, pages and articles: Shopify admin.

## Collection page
Theme editor → Collection page → **Collection**: banner, grid, product card, filtering, sorting and pagination.

Filters come from Shopify: install the **Search & Discovery** app and choose them under Filters. Until then only the sizes, price and availability filters that Shopify provides by default can appear.

## Languages
1. **Settings → Languages → Add language**, then **Publish** it. The switcher in the header appears once there are two or more.
2. Translate with the free **Translate & Adapt** app (products, pages, menus and theme text).

## Home page products
Theme editor → Home page → Look wall → **Add block → Product**, one per item, in the order you want. With no products picked, the wall shows the chosen collection, or all looks. Cut-out photos on a transparent background look best.

## Home page animation
Theme editor → Home page → Look wall → **Animation**: automatic movement on/off, direction (right to left, left to right, alternate rows), speed (desktop and mobile), pause on mouse over, zoom, drag speed, scroll speed and look opening time.

## Reusable sections
On any page except the home page: **Add section**, then add blocks inside it.

| Section | Blocks |
|---|---|
| Page heading | none (title, intro) |
| Text and buttons | Heading, Text, Button |
| Image with text | Heading, Text, Button |
| Images (1, 2 or 3 per row) | Image |
| Quotes | Quote |
| Featured products | Product |

The Atelier page is built from these. The home page is a full-screen wall, so they are not offered there.

## How looks work
A look is a product of type `Look`. Its SKU (`L01` to `L24`) sets the order. Tags `piece1:`, `piece2:`, `piece3:` name its pieces by handle, and each piece has a `look:` tag pointing back. The tag `women` or `men` drives the filter.

Looks are not meant to be bought as items; the buttons add the three pieces.

## Local preview
    shopify theme dev --store YOUR-STORE.myshopify.com
