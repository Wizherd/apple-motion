---
name: apple-motion
description: Makes a web app or website look, feel and move like Apple made it. Full-screen product pages with one big picture, liquid glass menus and controls, Apple's soft card shadow, type and spacing, colour pickers, iOS-style switches and sliders, cards that open from where you tap, and springs that can be grabbed and turned round, with ready CSS and JavaScript. Use when someone wants a page, shop, landing page, app or interface to look or feel like Apple, iOS or iPhone, asks for liquid glass, spring or fluid animation, a better switch, slider, card, sheet, menu or button, or says a site feels stiff, plain, cheap, laggy or AI-made.
---

# Apple design

Two jobs: let one thing lead the page, and make the interface answer the finger. Every rule below serves one of them.

**A web page** (shop, landing page, product page, portfolio): read [pages.md](pages.md) first, then use the parts below.
**An app screen** (settings, lists, a player, a dashboard): the parts below are enough.

## Start

1. Read the page or app first. Keep its content, its features and its brand colours.
2. Copy `motion.css` and `motion.js` from this skill's folder into the project (and `glass.js` if there is glass). Import them; don't retype them.
3. Swap stiff controls for the ones below, then call `start()` once the page is ready. In React, Vue or Svelte call `toggle(el)`, `slider(el)` or `opens(card, panel)` on the element when it mounts.
4. Keep every existing handler working. The controls fire a bubbling `change` event with `event.detail.checked` or `event.detail.value`.
5. `motion.js` is a module, so the page must come from a server (`python3 -m http.server`), not from a double-clicked file. If the project has to open as a file, put the script inline in the page.
6. Run it and use it: tap, drag, let go half way, use the keyboard.

| Stiff thing | Use |
|---|---|
| Checkbox for a setting | `<button class="am-switch" role="switch" aria-checked="true" aria-label="Wi-Fi"></button>` |
| Range input | `<div class="am-slider" role="slider" tabindex="0" aria-valuenow="40" aria-label="Brightness"></div>` |
| Volume, brightness, dimmer | `.am-capsule`, the same markup plus `aria-orientation="vertical"`, with an icon inside. Two or three at most, over a dark or blurred picture |
| Button | add `am-press` |
| Box with a border | `.am-card` |
| Card that leads to a page | `data-am-open="#id"` on the card, `.am-panel` with that id, `data-am-close` on its close button |
| Bar or control floating over a picture | `.am-glass`, then `glass(el)` |
| Colour or size dropdown on a product page | `.am-stage` with `.am-swatches`, see pages.md |
| Site menu with a line under it | `.am-bar.am-glass`, floating over the picture |

## Springs

Two numbers. **Response** is how quick it is, in seconds. **Damping** is how much it overshoots: 1 is none.

| For | Response | Damping |
|---|---|---|
| Almost everything | 0.4 | 1 |
| Small things: switches, thumbs | 0.3 | 0.9 to 1 |
| Something the finger threw | 0.4 | 0.8 |

- In CSS: `transition: transform var(--spring-time) var(--spring)`. Also `--spring-quick` and `--spring-lively`.
- For anything a finger can hold, use `spring()` from `motion.js`. CSS can't carry the finger's speed.
- Never use `ease-in-out` or a bounce on something that was only tapped.

## Rules

1. **Answer on touch, not on release.** The press shows within 100 ms.
2. **Never make people wait.** Anything moving can be grabbed or turned round. No locks, no queues.
3. **Follow the finger exactly,** then carry on at the speed it left.
4. **Things come from somewhere.** A card opens from its own place and goes back there. No fading in from nowhere.
5. **Edges give a little.** Past the end, follow less and less, then spring back.
6. **One thing moves at a time.** If two things must move, one causes the other.
7. **Keep it small.** A pressed button goes to 97%. A held thumb grows 10%.

## Look

- **Page** `#f5f5f7`, **cards** white, **text** `#1d1d1f`, quiet text `#6e6e73`. One accent colour. Let pictures bring the rest.
- **Shadow:** `2px 4px 12px rgb(0 0 0 / .08)`. One layer, plain black, no tint, no border as well.
- **Type:** the system font (`-apple-system, system-ui`). Big titles 600 weight with `letter-spacing: -.022em`; body near 0. Never ship Apple's font files.
- **Corners:** 18 to 28px on cards, less on what sits inside them.
- **Space:** more than feels needed. Remove lines and boxes before adding any.

## Glass

- Only for controls that float over something: a tab bar, player buttons, a menu. Never for whole pages or text cards, and never glass on glass.
- It needs a picture or colour behind it. On white it looks like nothing.
- `glass(el)` bends the background at the rim and lights the edge from the upper left. It frosts by itself when there are words on it. Leave the options alone unless something is hard to read; then raise `frost`.
- Don't add a border, a white inner glow or a second shadow. The rim is already drawn.
- White icons need a dark enough picture behind them.

## Before you finish

- Every switch, slider and card works by tap, drag and keyboard, and the old behaviour still happens.
- Look at it at 1440 wide and at 390 wide. Nothing is cut off, no words sit under a floating bar, and the first screen has one clear thing in it.
- With reduced motion turned on, things change place at once and nothing slides.
- In animations you add yourself, move only `transform`, `opacity` and `clip-path`.
- Say what you changed in a few plain lines.
