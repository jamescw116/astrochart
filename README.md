# astrochart

Astrological charts for any moment, in plain TypeScript. It is meant to run anywhere, in a browser too: no server, and no Swiss Ephemeris with its AGPL or paid licence.

**Just begun.** The calculation is not here yet, so there is nothing to install. What it is going to have:

- Any moment from 1600 to 2100, not only births
- Sun, Moon and planets, Ceres, Pallas, Juno, Vesta and Chiron, the true north node, mean Lilith, and eight fixed stars
- Houses after Placidus, Koch, Porphyry, Regiomontanus, Campanus, Equal and Whole Sign
- Aspects, applying or separating, with rules that can be changed
- Local time from the name of a time zone, with the summer time of that day

## Folders

| | |
|---|---|
| `src` | The package. No words, no page, no framework |
| `site` | The page that shows it, for GitHub Pages |
| `scripts` | What is run by hand |
| `tests` | Tests |

## Development

Needs Node 24 or newer.

```
npm install
npm run check          # types and tests
npm run preview-pages  # the page in each of its states as plain HTML, in site/preview
```

## License

[MIT](LICENSE). Uses [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross, MIT.
