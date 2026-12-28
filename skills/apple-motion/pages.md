# Pages

How to turn an ordinary web page into one that looks like Apple made it. Keep every fact, price, link and feature. Change how they are shown.

## 1. Find the one thing

Every page sells or shows one thing. Name it before writing any code: the chair, the app, the photo, the number. It gets the whole first screen. Everything else waits below or gets smaller.

An ordinary shop page has a menu, a boxed picture, thumbnails, a title, a price, a paragraph, a dropdown and a button, all the same size and all shouting. The Apple version has **one picture, one word, one button**.

## 2. The first screen

```html
<section class="am-stage">
  <nav class="am-bar am-glass"><b>Shop name</b><a href="…">Chairs</a><a class="am-wide" href="…">Tables</a><a href="…" aria-label="Cart, 0 items">cart icon <span>0</span></a></nav>
  <h1 class="am-title">Lounge</h1>
  <img class="am-subject" src="cognac.webp" alt="Lounge chair in cognac leather">
  <div class="am-foot">
    <div><p id="colour">Cognac leather</p><div class="am-swatches" role="radiogroup" aria-label="Leather">
      <button role="radio" aria-checked="true" aria-label="Cognac" style="--c:#b4602f" data-src="cognac.webp" data-alt="Lounge chair in cognac leather" data-ground="#f3d9c2, #cf9a70"></button>
      <button role="radio" aria-checked="false" aria-label="Ocean" style="--c:#2b50a6" data-src="ocean.webp" data-alt="Lounge chair in ocean blue leather" data-ground="#d5e7ff, #6399ec"></button>
    </div></div>
    <button class="am-buy am-press">Buy for $1,290</button>
  </div>
</section>
<script type="module">
  import { start } from './motion.js'; import { glass } from './glass.js';
  start(); glass(document.querySelector('.am-bar'));
  document.querySelector('.am-swatches').addEventListener('change', e => { document.getElementById('colour').textContent = e.detail.name + ' leather'; });
</script>
```

- **The picture is cut out** (no background) and stands on the page's own ground. Make it bigger than feels polite, around 85 to 90% of the height. If all you have is a photo with a background, let the photo fill the whole screen instead; never put it in a box.
- **Measure the product, not the file.** Cut-out pictures often have empty space around them. Trim it, the same amount on every colour, or change the `height` and `bottom` of `.am-subject`. The ready values suit a file with about 18% empty at the top and 7% at the bottom.
- **The word sits behind the picture**, so the product overlaps it. Use the shortest honest name: one word, 4 to 8 letters. The picture may cover the lower part of a letter or two, never so much that the word can't be read. If it hides too much, move the picture down or the word up. Keep the full name in the text below.
- **The ground is the product's own colour**, much lighter: a soft round light behind the product, a deeper shade at the corners. `data-ground="#f3d9c2, #cf9a70"` for orange leather. Never plain white, never a rainbow.
- **The menu floats** as one glass capsule. Four or five words. No line under it. Keep the cart count showing, and update its `aria-label` too. When something is added, let the count swell a little on a `spring()`.
- **One button**, near black, with the price in it. If the page has a cart, the button still adds to it.
- **Nothing else.** The paragraph, the details and the extra photos go below the first screen.

## 3. Colours and options

Swap a colour dropdown for `.am-swatches`. Each button needs `data-src` (its cut-out picture), `data-alt` (what it shows), `data-ground` (light, deep) and `style="--c:…"` (the dot). Use the real picture for each colour, never a CSS filter. `start()` wires it: the ring slides, the ground spreads from behind the product, the picture changes places. Listen for `change` and update the colour's name from `event.detail.name`.

**If there are pictures of a full turn** (from a 3D model or a turntable, 72 or more, the same camera), give each swatch `data-turn="cognac/{}.webp"` and `data-frames="72"` as well as the rest. Files are numbered 000 upwards, 000 is the view the page opens on. If that isn't straight from the front, add `data-back` to `.am-swatches` with the number of the picture that shows least of the colour. The product then turns round and changes colour while its back is to you. Take the extra photos below from the same set, so they follow the chosen colour. Mind the weight: all the pictures load after the page opens, so keep each near 40 KB. If there are no such pictures, don't fake a turn by squeezing a flat one.

A dropdown with words for options (sizes, models) becomes a row of pills in one grey track, with the chosen one white.

## 4. Below the first screen

- One idea per section, 120 to 160px apart. A short headline (40 to 56px, 600 weight, `letter-spacing: -.022em`), one or two sentences (19 to 21px, `#6e6e73`, `max-width: 30ch; text-wrap: balance` when centred), then a picture as big as the column.
- Change the ground between sections, white then `#f5f5f7`, instead of drawing lines.
- Extra photos become two large tiles side by side, 28px corners, no borders. Never a row of tiny thumbnails. If they exist in one colour only, give them that colour's ground and leave them; don't recolour them.
- Specs are a quiet two-column list with thin lines between rows, not a table with borders.
- Use only the facts you were given. Don't invent reviews, awards, features or numbers.

## 5. Words

Short and plain. "Buy for $1,290", not "Add to Cart Now". No capitals for labels, no exclamation marks. Text is 17px or more.

## 6. On a phone

The word goes to about 29% of the width, the picture may run off both sides a little, the button is full width, and the menu keeps only the name, one link and the cart. Put `am-wide` on the links to hide there, and repeat them in the footer so nobody loses them.
