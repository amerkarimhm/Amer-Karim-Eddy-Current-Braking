# Amer Karim · Eddy Current Braking

A metal disc spinning between the poles of a magnet: the emf it generates, the current that flows in it, the power that power burns, and the torque that stops it. In Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Eddy-Current-Braking/

## What it does

1. **The disc in the field.** `E = ½ B ω a²` between the centre and the rim, with `ω = 2πn/60` from revolutions per minute. From the emf and the disc's resistance: the current, the power burned and the braking torque (`power / ω`).
2. **When does it stop?** The disc's own kinetic energy (`½ I ω²` with `I = ½ m a²`) against the power being burned, which gives the time. This is the honest limit of the model: as the disc slows the power falls, so the real stop takes longer than this constant-power estimate, and the page says so.
3. **Braking against speed.** The same disc at five speeds, where the power grows with the square of the speed and the torque grows with the speed itself.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
EddyCurrent.discEmf({ fieldT: 0.5, rpm: 600, radiusM: 0.1 })            // 0.15708 V
EddyCurrent.brakingPower({ ..., resistanceOhm: 0.002 })                 // 78.54 A, 12.337 W
EddyCurrent.brakingTorque({ ..., resistanceOhm: 0.002 })                // 0.19635 N·m
EddyCurrent.stopTime({ ..., massKg: 0.4 })                              // 3.948 J, 0.32 s
EddyCurrent.speedTable({ fieldT: 0.5, radiusM: 0.1, resistanceOhm: 0.002 })
```

Every refusal throws with an Arabic message the page shows as it is: a zero field, a zero speed, a zero radius, a zero resistance, a zero mass, and a non-numeric entry.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: 600 rpm in radians per second, the emf at 0.15708 V, the current and power, the torque being the power over the angular speed, the stop time at 0.32 s, twice the speed giving twice the emf and four times the power, the five-row speed table growing both ways, six refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without its own radians conversion.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
