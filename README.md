# NOVA — Next.js Product Showcase

A responsive product showcase website built with **Next.js App Router**.

## Run the project
1. Install the current Node.js LTS version.
2. Extract this ZIP.
3. Open the extracted `nova-nextjs-product-showcase` folder in VS Code.
4. Open Terminal in that folder.
5. Run `npm install`.
6. Run `npm run dev`.
7. Open http://localhost:3000.

## Build check
Run `npm run build`. Next.js creates the production build in `.next`.

## Deploy on Vercel
1. Upload the project to a GitHub repository.
2. Open https://vercel.com and import that repository.
3. Vercel should detect **Next.js** automatically.
4. Keep the default build command `next build`.
5. Click **Deploy**.

## Navigation and refresh
Internal links use Next.js App Router navigation, so moving between Home, Brands, Categories and product detail pages is handled client-side without a full document reload. A direct browser refresh or opening a page URL still requests that page normally, as expected.

## Included
- 12 sample products with individual remote Unsplash images
- Home page, dynamic product detail routes, brand and category filtering
- Quantity counter (1–10), total price and add-to-bag counter
- Light/Dark theme persisted in localStorage
- Responsive navigation, product cards and footer
- App Router routes and Vercel-ready configuration

This is a front-end assignment demo. The cart count is held in client state for the current app session; it is not a real checkout or database-backed cart.
