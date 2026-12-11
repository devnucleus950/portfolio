# Aditya — portfolio (v2)

Next.js (App Router) · TypeScript · Tailwind CSS v4 · GSAP · Lenis

This project collects each portfolio piece as its own component. At the end they get combined into the final page.

## Run it

```bash
npm install     # downloads all the libraries listed in package.json into node_modules/
npm run dev     # starts a local dev server; open http://localhost:3000
```

## What's where

| File | What it is |
| --- | --- |
| `components/Navbar.tsx` | Corner navbar: frosted card top-left, folds on scroll, click to toggle, sliding hover dot. All Tailwind + GSAP. |
| `components/SmoothScroll.tsx` | Lenis smooth scroll, synced to GSAP's clock. |
| `app/layout.tsx` | Puts SmoothScroll and Navbar on every page. |
| `app/page.tsx` | Temporary demo content so there's something to scroll. |
| `app/globals.css` | Tailwind, the two fonts (Inter Tight, JetBrains Mono), page background. |

## Changing the navbar

In `app/layout.tsx` you can pass settings:

```tsx
<Navbar
  logo="ADITYA"
  footLeft="AM"
  footRight="2026"
  links={[
    { label: "About", href: "#about" },
    { label: "Work", href: "#work" },
  ]}
/>
```

Each `href` like `#work` scrolls to the section with `id="work"`.
Width is `w-[200px]` on the `<header>` in `Navbar.tsx`.
