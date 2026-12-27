<p align="center"><img src="pictures/motion.webp" alt="A glass lens, switches, a slider, a music card and a button, all moving on springs" width="560"></p>

<h1 align="center">apple-motion</h1>

<p align="center">
  Apple's motion, as a skill for Claude.<br>
  One line, and a plain app starts to move like an iPhone.
</p>

## Install

In Claude Code, type:

```
/plugin install apple-motion --marketplace Wizherd/apple-motion
```

Say `y` to add the marketplace and press Enter.

## Use it

```
/apple-motion make this app feel like Apple
```

![The same app before, after, and with a card opened](pictures/before-after.png)

That's one real run: the plain app on the left, and what Claude made of it 74 seconds later.

## What's inside

| | |
|---|---|
| **Springs** | Start from where things are, at the speed they're going. Grab one half way and it turns round |
| **Switches and sliders** | The iOS shapes. The thumb turns to glass while you hold it |
| **Capsules** | The tall sliders from Control Center. They stretch a little at the end |
| **Cards** | Open from where you tap, and go back there |
| **Liquid glass** | Bends what's behind it in Chrome and Edge. Frosted in other browsers |
| **Shadow** | `2px 4px 12px`, black at 8%, the one on Apple's store page |

It's plain CSS and JavaScript with nothing else to install. It works with the keyboard and respects reduced motion.

Not made by or connected to Apple. MIT licence.
