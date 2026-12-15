# Retro

A restoration of an old 2010s portfolio of mine, rebuilt with modern HTML, CSS and JavaScript while
keeping the original design. It will live at retro.mtravisano.io.

## The Story

I designed the original site around 2010. It used table layouts, side-scrolling panels and jQuery
plugins, and it never quite worked on phones: they drew it at desktop width, shrunk into one
corner. This rebuild keeps the look (the tile splash, the wood background, the cyan and pink) and
replaces everything underneath.

## What Changed

- **Responsive layout**: CSS Grid and Flexbox instead of tables, so it fits any screen.
- **Top-to-bottom scrolling** instead of side-scrolling, with a sticky nav that highlights the
  section you're reading.
- **A phone menu** that unrolls from the menu button.
- **No plugins**: the jQuery gallery plugins were replaced with CSS Grid and a little JavaScript,
  including a photo viewer with a slideshow.
- **Accessibility**: semantic HTML, keyboard support, screen-reader labels, and Reduce Motion
  support.

## Please Note

- The text is **lorem ipsum on purpose**, and the gallery images are placeholders. This repository
  shows the code and the design, not the old content.
- The contact form is a **demo**: it shows a note instead of sending anything.

## Built With

Plain HTML, CSS and JavaScript: no frameworks and no build step.

## Running It

Open `index.html` in a browser, or serve the folder with any local server
(for example, VS Code's Live Server).

## Credits

Original design by Micah Travisano (2010). Rebuild directed by Micah Travisano, built with an AI
coding assistant (Claude).

---

© 2026 Micah Travisano. All rights reserved.
