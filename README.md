# astrochart

Astrological charts for any moment from 1600 to 2200, in plain TypeScript. It runs in a browser and in Node: no server, and no Swiss Ephemeris with its AGPL or paid licence.

**[Try it](https://jamescw116.github.io/astrochart/)**. Dates and places you enter stay in your browser, which remembers the last ones for you, and the orbs you choose.

An early version: names can still change.

## Use it

```
npm install github:jamescw116/astrochart
```

```ts
import { chartOf, houseOf, inSign } from "@jamescw116/astrochart";

const chart = await chartOf({
  time: "1990-06-15T14:30",
  zone: "Asia/Hong_Kong",
  place: { lat: 22.3, lon: 114.167 },
  houses: "P",
});

const sun = chart.bodies[0];
inSign(sun.lon);                         // { sign: "gemini", degrees: 23, minutes: 54 }
houseOf(sun.lon, chart.houses.cusps);    // 9
```

| Asked for | |
|---|---|
| `time` | A `Date`, or what a clock showed. Dates are of the calendar of today, also before a country used it |
| `zone` | The name of a time zone, or the hours ahead of UTC. Needed for the time of a clock |
| `which` | `"first"` or `"second"`, when clocks were put back and showed the time twice |
| `place` | Degrees, north and east above 0. Without it there are no houses: leave it out too when the time of day is not known |
| `houses` | `P` Placidus, `K` Koch, `O` Porphyry, `R` Regiomontanus, `C` Campanus, `E` Equal, `W` Whole Sign |
| `asteroids`, `points`, `stars` | `false` leaves them out. Points are the north node and Lilith |
| `aspects` | Other orbs than `DEFAULT_ASPECT_RULES` |
| `dignities` | Other domiciles and exaltations than `DEFAULT_DIGNITY_RULES`, which are those of Ptolemy |

| Given back | |
|---|---|
| `bodies` | Sun to Pluto, Ceres, Pallas, Juno, Vesta, Chiron, the true north node and mean Lilith: where each is, and how far it moves in a day. Below 0 it is retrograde |
| `stars` | Algol, Aldebaran, Sirius, Regulus, Arcturus, Antares, Vega, Fomalhaut |
| `houses` | Twelve cusps, ascendant and midheaven |
| `aspects` | Which, between whom, how far off, and whether applying or separating |
| `receptions` | Mutual receptions: between whom, through what, and whether they help. `dignitiesOf` says how one planet stands in a sign, `rulerOf` which one rules it |

## Good to know

- **Summer time** is where most wrong charts come from. With the name of a zone, the clocks of that day are used. A time that clocks skipped or showed twice throws a `ClockError` with `code` and `moments`. Records of time zones are only reliable from about 1970; for older times you can give the hours yourself.
- **Near the poles** Placidus and Koch have no answer. Porphyry is used there, and `houses.system` differs from `houses.asked`.
- **After 2026** nobody knows exactly how the Earth will turn. By 2100 this may move the Moon by about a minute of arc, by 2200 by more. Time zones can change by law as well.

## How exact it is

The largest differences from the Swiss Ephemeris in random samples, in minutes of arc (60 are one degree), for the same even time:

| | 1600–1800 | 1800–2200 |
|---|---|---|
| Sun | 0.04 | 0.04 |
| Moon | 0.6 | 0.2 |
| Mercury to Neptune | 0.4 | 0.4 |
| Pluto | 1.0 | 0.5 |
| Asteroids | not compared | 0.2 |
| North node | 1.0 | 0.5 |
| Lilith, stars | 0.1 | 0.1 |
| House cusps, from the same angles of the sky | 0.0001 | 0.0001 |

Before 1800 the asteroids were only checked against positions of JPL that had been left out of the data: 0.1 at most. `scripts/compare-swiss.ts` makes this comparison again, for whoever has the Swiss Ephemeris.

## Development

Needs Node 24 or newer.

```
npm install
npm run dev            # the page
npm run check          # types and tests
npm run preview-pages  # the page in each of its states as plain HTML, in site/preview
```

| | |
|---|---|
| `src` | The package. No words, no page, no framework |
| `site` | The page. `astrochart.css` is generated elsewhere and only copied here |
| `scripts` | What is run by hand |

## License

[MIT](LICENSE). Planets and the Moon come from [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross (MIT), asteroids from data of [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/). Neither has anything to do with this project beyond that.
