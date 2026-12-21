# lunar-wrapped

2026 Wrapped magazine assets for 40 creators: Jack, Stacy, and 38 pipeline creators.

`manifest.json` is the root index. Each creator has a `data/<slug>/` dataset folder and a `<slug>-2026/` folder of 14 WebP spreads.

## Fetch examples

Copy these URLs into the template. Replace `<slug>` with a creator slug from `manifest.json`.

### Full 40-creator index

```
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/manifest.json
```

### Structured magazine data

```
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/data/<slug>/data.json
```

Example:

```
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/data/vitalikbuterin/data.json
```

The 38 pipeline creators also include `profile.json`, `posts_2026.json`, and `research_notes.md` in the same `data/<slug>/` folder. Jack and Stacy keep their source files under `data/jack/` and `data/stacy/`. Those file URLs are listed on each creator entry in `manifest.json`.

### WebP spreads

Each creator folder holds 14 spreads, from `00-cover.webp` through `13-closing-wrap.webp`.

```
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/00-cover.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/01-jan.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/02-feb.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/03-mar.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/04-apr.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/05-may.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/06-jun.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/07-jul.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/08-aug.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/09-sep.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/10-oct.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/11-nov.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/12-dec.webp
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/<slug>-2026/13-closing-wrap.webp
```

Example cover:

```
https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/stacy-2026/00-cover.webp
```

## Layout

- `manifest.json`: index of all 40 creators, including `slug`, `data_dir`, and `spreads_dir`
- `data/<slug>/`: captured JSON and markdown datasets
- `<slug>-2026/`: 14 WebP spreads per creator
- `jack-2026/`: Jack Haldorsson's 14 spreads plus `JackFlipbook.jsx`

## jack-2026

The `jack-2026/` directory holds Jack Haldorsson's 2026 Wrapped magazine spreads. It contains 14 WebP images, from `00-cover.webp` through `13-closing-wrap.webp`.

`jack-2026/JackFlipbook.jsx` is a lightweight React flipbook that displays those 14 spreads.
