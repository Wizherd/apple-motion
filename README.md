<p align="center"><img src="pictures/shop.webp" alt="A plain shop page becomes one big chair on a coloured ground. Picking a colour turns the chair round and changes the leather" width="760"></p>

<h1 align="center">apple-motion</h1>

<p align="center">
  Apple's design, as a skill for Claude: the look, the glass and the motion.<br>
  One line, and a plain website or app looks like Apple made it.
</p>

## Install

In Claude Code, type:

```
/plugin install apple-motion --marketplace Wizherd/apple-motion
```

Say `y` to add the marketplace and press Enter.

## Use it

Type the command and say what you want:

```
/apple-motion make this page look like Apple made it
```

Or just ask for it in your own words:

```
Use the apple-motion skill to turn my product page into one big picture
```

```
Use the apple-motion skill to make my cards open from where I tap
```

```
Use the apple-motion skill to add liquid glass to the menu bar
```

It works on a whole site or app, or on one small part.

![The plain shop page, and the same page after one line](pictures/website.jpg)

That's a real run: the page on the left, one line, and the page on the right. The chair turns because the shop had pictures of it from every side. With ordinary product photos, the new colour slides in instead.

<img src="pictures/motion.webp" alt="Glass, switches, a slider, a music card and a button, all moving on springs" width="420">

It does app screens too:

![The same app before, after, and with a card opened](pictures/before-after.png)

An earlier run: the plain app on the left, and what Claude made of it 74 seconds later.

## What's inside

| | |
|---|---|
| **Pages** | One product, one big word, one button. The ground takes the product's colour |
| **Colour picker** | The ring slides, the new colour spreads from behind, and the product turns round if you have the pictures |
| **Springs** | Start from where things are, at the speed they're going. Grab one half way and it turns round |
| **Switches and sliders** | The iOS shapes. The thumb turns to glass while you hold it |
| **Capsules** | The tall sliders from Control Center. They stretch a little at the end |
| **Cards** | Open from where you tap, and go back there |
| **Liquid glass** | Bends what's behind it and catches the light on its edge, in Chrome and Edge. Frosted in other browsers |
| **Shadow** | `2px 4px 12px`, black at 8%, the one on Apple's store page |

Already have it? Get the new version by typing this in a terminal, then restart Claude Code:

```
claude plugin marketplace update apple-motion && claude plugin update apple-motion@apple-motion
```

It's plain CSS and JavaScript with nothing else to install. It works with the keyboard and respects reduced motion.

Not made by or connected to Apple. MIT licence.
