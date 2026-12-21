# Starlit Valley

[Open the winter scene](https://hankhsu1996.github.io/starlet-ballet/) · [Watch the code](https://hankhsu1996.github.io/starlet-ballet/#code)

A rotating ASCII fir over a snow-covered valley, for Tiffany & Hank. The browser draws the tree with WebGL 2 and falls back to Canvas 2D. The site uses native JavaScript modules with no build step or third-party assets.

## Controls

Drag to rotate. Move the pointer or tap to reveal replay, code view and full screen where supported.

| Key | Action |
| --- | --- |
| F | Toggle full screen |
| R | Replay growth |
| Space | Pause or resume |
| E | Switch between art and code |
| I | Show frame rate, resolution and renderer |
| Wheel / 0 | Zoom / reset zoom |

## Run locally

From the repository root run `python -m http.server 8000 --bind 127.0.0.1 --directory site` and visit [localhost](http://127.0.0.1:8000/). Modules require HTTP when previewing locally.

With Node 24 and Chrome installed, run `node tests/check.js`. Windows defaults to Edge. Set `CHROME_BIN` to override the executable. Tests serve the site under its Pages path and check the animation, code view and renderer at 1280×720 and 390×844, including a run with WebGL disabled.

## Publish to GitHub Pages

1. In [Settings → Pages](https://github.com/hankhsu1996/starlet-ballet/settings/pages), select **GitHub Actions** under **Build and deployment → Source**. This is a one-time setting.
2. Push to `main` or merge a pull request. Pull requests run checks only. After checks pass on main, the workflow uploads only `site/` and deploys it to the `github-pages` environment using the built-in token.
3. Follow [Test and deploy](https://github.com/hankhsu1996/starlet-ballet/actions/workflows/pages.yml). Open the URL shown by the deploy job. To republish, choose **Run workflow** on main.
4. To roll back a single ordinary commit, run `git revert <commit-sha>` on an up-to-date main branch and `git push origin main`. The checks run again before publication.

## Edit the scene

The HTML and stylesheet live in `site/`. Under `site/js/`, edit `tree.js` for seeded geometry, `landscape.js` for snowfields, stars and houses, `timeline.js` for growth timing, `renderer.js` for shaders and the fallback, and `main.js` for controls, the dedication and code view. Keep asset URLs relative to the project path.
