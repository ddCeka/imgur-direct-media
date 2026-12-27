# Imgur Direct Image/Media Page Without HTML

A lightweight userscript that bypasses Imgur's heavy HTML wrapper page and renders the raw `<img>` or `<video>` directly in your browser without triggering server-side redirect loops.

## Features

- **Zero Redirect Loops:** Resolves the underlying `i.imgur.com` asset via concurrent `HEAD` requests (`gif`, `mp4`, `jpeg`, `png`), halts Imgur's SPA bundle (`window.stop()`), and mounts a clean native media viewer directly on the page.
- **Click-to-Zoom Images:** Images larger than the viewport display a `zoom-in` cursor and toggle between fit-to-screen and full native resolution centered on where you clicked.
- **Video Keyboard Shortcuts & Speed Controls:** Built-in controls for `.mp4` media:
  - `Space` / `K`: Play or pause
  - `M`: Mute or unmute
  - `Left Arrow` / `Right Arrow`: Seek backward or forward 5 seconds
  - `Up Arrow` / `Down Arrow`: Increase or decrease volume by 10%
  - `<` / `>` (`Shift+,` / `Shift+.`): Decrease or increase playback speed in `0.25x` steps (`0.25x` to `4x`)
  - `F`: Toggle fullscreen

## Installation

1. Install a userscript manager in your browser:
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox, Edge)
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Firefox, Edge, Safari)
2. Open [`Imgur_direct_media.user.js`](https://github.com/ddCeka/imgur-direct-media/raw/master/Imgur_direct_media.user.js) and confirm installation in your userscript manager.

## How It Works

When opening a direct `i.imgur.com/<id>.<ext>` link in a browser tab, Imgur inspects the `Accept: text/html` navigation header and redirects to `imgur.com/<id>`. Because a plain userscript (`@grant none`) cannot modify browser navigation headers, redirecting back to `i.imgur.com` causes an infinite loop.

Instead, this script intercepts `imgur.com/<id>` at `document-start`, checks which media format exists on `i.imgur.com` in parallel, stops the page load once verified, and replaces the document with a dark `#0e0e0e` canvas containing only the `<img>` or `<video>` element.

## License

[MIT](LICENSE)
