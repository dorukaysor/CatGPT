<div align="center">

  # CatGPT

  A calm, editorial AI chatbot where every answer is a carefully deliberated meow.  
  An updated version of [MeowGPT](https://dmitthedazed.github.io/MeowGPT/) ([source](https://github.com/dmitthedazed/MeowGPT/)). Inspired from [CatGPT](https://catgpt.wvd.io/)

</div>

![dashboard](public/screenshots/welcome.png)

## Features

- **Chat interface:** Word-by-word streaming responses, collapsible reasoning steps, copyable code blocks, fictional academic sources with hover cards, local attachments, message editing, version paging (`< 1 / N >`), export to Markdown, and temporary chats.
- **Persistent routing:** Every conversation gets a unique random 16-char hex slug (`/?c=<slug>`), and every Explore tool has its own route (`/?tool=<view>`), with full browser Back/Forward support.
- **9 languages:** English, Chinese, Japanese, Meow, Twink, Brainrot, Corporate, Haiku, and Pirate.
- **3 models:** CatGPT, CatGPT Turbo, and CatGPT Mini.
- **Voice mode:** Real recorded cat meow & purr audio clips bundled locally in `public/audio/`.
- **14 Explore tools & GPTs:** Image studio (with `1:1`, `4:3`, and `16:9` framing), Internet speed test, Document analyzer, Meeting summarizer, Next year predictor, Height counter, Calculator (with 4×5 keypad, `%`/`^`, staged compute animation, and metered invoices), Coin flip oracle, Are you awake detector, Password strength, Is it Friday engine, Battery estimator, Color picker AI, and Age verifier.
- **2-tier subscription system:** `Free` and `Plus` (`Weekly`, `Monthly`, `Yearly`, and a developer-only `Lifetime` tier) with real expiration tracking stored locally in the browser. *Tap the "made by doruk" text in the account menu **7 times** to get a suprise.*
- **Privacy first:** All data stays in `localStorage`. No cookies, no analytics, no backend.

<p align="center">
  <img src="public/screenshots/chat.png" alt="Chat on desktop" height="340">&nbsp;&nbsp;<img src="public/screenshots/mobile-chat.png" alt="Chat on mobile" height="340">
</p>


## Run locally

Requires Node.js 22+.

```sh
git clone https://github.com/dorukaysor/CatGPT.git
cd CatGPT
npm install
npm run dev
```

Or run the dev server in background mode:

```sh
npx astro dev --background
```

## Tech stack

- [Astro 7](https://astro.build) + React 19 + Tailwind CSS v4
- Custom shadcn/ui & AI Elements patterns paired with [@animate-ui/react](https://animate-ui.com/) and `motion`
- Warm Paper & Terracotta Clay design system (light, dark, and system themes)
- Google Fonts via Astro Fonts API (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`, `Space Grotesk`)

## License

[MIT](LICENSE.md)
