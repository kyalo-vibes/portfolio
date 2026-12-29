# ⚡ kevin-kyalo — personal site

![Payments. Wallets. Investments. Multi-tenant SaaS.](assets/og.png)

![Lighthouse](https://img.shields.io/badge/Lighthouse-100%20%C2%B7%20100%20%C2%B7%20100%20%C2%B7%20100-0CCE6B?style=flat-square&logo=lighthouse&logoColor=white)
![Size](https://img.shields.io/badge/page-~14%20KB%20gzipped-2C99D6?style=flat-square)
![Framework](https://img.shields.io/badge/framework-none-080F1B?style=flat-square)
![WCAG](https://img.shields.io/badge/WCAG%202.1-AA-1D6FA3?style=flat-square)

**🔗 Live:** https://kevin-kyalo.vercel.app

I'm a backend engineer, so I built my portfolio like a production service: a **performance budget**, **security headers**, **accessibility checks** and **zero dependencies**. Plain HTML, CSS and ~3 KB of vanilla JS.

## 📊 The numbers (Lighthouse, mobile on slow 4G)

| | Budget | Actual |
|---|---|---|
| Lighthouse (all 4 categories) | ≥ 95 | **100** |
| Largest Contentful Paint | < 2.5 s | **1.1 s** |
| Layout shift | 0 | **0** |
| Page weight (gzipped, before photo) | < 100 KB | **~14 KB** |

## 🧠 Why it's built this way

- **No framework:** a one-page site barely changes after it loads. React would add ~45 KB of JS and a blank screen on slow phones for nothing the browser can't already do.
- **Works without JS:** scripts only add motion and never hide content.
- **Smooth on cheap phones:** animations use only `transform`, `opacity` and `clip-path`, and switch off for reduced-motion users.
- **Secure by default:** CSP with a hashed inline script, HSTS, `nosniff` and frame-deny, all set in `vercel.json`.

## ✨ Fun bits

🌓 Circular light/dark switch (View Transitions) · 🐍 Experience timeline that draws itself as you scroll · 🔢 Count-up stats with no layout shift · 🔦 Cursor spotlight on cards · 📋 Copy-email button that keeps the address away from bots

**👋 Say hi:** [LinkedIn](https://www.linkedin.com/in/kevin-kyalo/) · [GitHub](https://github.com/kyalo-vibes)
