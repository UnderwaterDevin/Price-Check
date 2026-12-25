# Leonida car guide

A static viewer for the 157 standard (base-model) cars in GTA 6. One-off "standout" cars are
left out on purpose, as are bikes, boats, aircraft and service vehicles. Open `index.html`; there is no build step.

- `cars.js`: the data, one record per line
- `draw.js`: draws each side profile from a table of body measurements
- `app.js`: scenes, sorting, filters, details, compare

## Fields in `cars.js`

`n` name, `mk` make, `c` class, `y` year, `dr` drivetrain, `st` seats, `g` gears, `lb` weight, `tq` torque (lb-ft),
`sh` shift time (s); `v` speed, `a` acceleration, `h` road, `o` dirt, `s` strength (all 0-10); `rs`/`ro` street and
off-road ratings; `reg` registration cost, `sell` Pay 'n' Spray price, `mt` tuning style, `tr` tracker, `p` parking areas,
`d` description, `b` drawn body shape, `sc` scene tags, `co` country styled after, `rl` real-life lookalike
(`ru` = uncertain), `ed` edition reward.

## Sources

Stats, prices and descriptions: community data in `dungnt8805/zeakar_games` (December 2026), spot-checked against
`NobNaga/gta6-labo`. Weight and torque are converted assuming kg and Nm. Lookalikes, countries and scene tags are
community identifications plus editorial judgement; Rockstar does not name the real cars.
