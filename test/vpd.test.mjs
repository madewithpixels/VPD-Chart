// node --test
import test from "node:test";
import assert from "node:assert/strict";
import { TEMPS_C, HUMIDITIES, STAGES, leafVpd, zoneFor, toF, humidityRange, dewPoint } from "../public/vpd.js";

// The source chart, typed in as printed: rows 15–35 °C, columns 90 % down to 0 % humidity.
const CHART = `
-0.11 -0.03 0.06 0.14 0.23 0.31 0.40 0.48 0.57 0.65 0.74 0.82 0.91 0.99 1.08 1.17 1.25 1.34 1.42
-0.12 -0.03 0.06 0.15 0.24 0.34 0.43 0.52 0.61 0.70 0.79 0.88 0.97 1.06 1.15 1.24 1.34 1.43 1.52
-0.12 -0.03 0.07 0.17 0.26 0.36 0.46 0.55 0.65 0.75 0.84 0.94 1.04 1.13 1.23 1.33 1.43 1.52 1.62
-0.13 -0.03 0.08 0.18 0.28 0.39 0.49 0.59 0.70 0.80 0.90 1.00 1.11 1.21 1.31 1.42 1.52 1.62 1.73
-0.14 -0.03 0.08 0.19 0.30 0.41 0.52 0.63 0.74 0.85 0.96 1.07 1.18 1.29 1.40 1.51 1.62 1.73 1.84
-0.14 -0.03 0.09 0.21 0.33 0.44 0.56 0.68 0.79 0.91 1.03 1.14 1.26 1.38 1.49 1.61 1.73 1.85 1.96
-0.15 -0.02 0.10 0.22 0.35 0.47 0.60 0.72 0.85 0.97 1.10 1.22 1.34 1.47 1.59 1.72 1.84 1.97 2.09
-0.15 -0.02 0.11 0.24 0.37 0.51 0.64 0.77 0.90 1.04 1.17 1.30 1.43 1.56 1.70 1.83 1.96 2.09 2.22
-0.16 -0.02 0.12 0.26 0.40 0.54 0.68 0.82 0.96 1.10 1.24 1.38 1.52 1.66 1.81 1.95 2.09 2.23 2.37
-0.17 -0.02 0.13 0.28 0.43 0.58 0.73 0.88 1.03 1.17 1.32 1.47 1.62 1.77 1.92 2.07 2.22 2.37 2.52
-0.17 -0.02 0.14 0.30 0.46 0.62 0.78 0.93 1.09 1.25 1.41 1.57 1.73 1.88 2.04 2.20 2.36 2.52 2.68
-0.18 -0.01 0.15 0.32 0.49 0.66 0.83 0.99 1.16 1.33 1.50 1.67 1.84 2.00 2.17 2.34 2.51 2.68 2.84
-0.19 -0.01 0.17 0.35 0.52 0.70 0.88 1.06 1.24 1.42 1.59 1.77 1.95 2.13 2.31 2.48 2.66 2.84 3.02
-0.20 -0.01 0.18 0.37 0.56 0.75 0.94 1.13 1.32 1.50 1.69 1.88 2.07 2.26 2.45 2.64 2.83 3.02 3.21
-0.20 0.00 0.20 0.40 0.60 0.80 1.00 1.20 1.40 1.60 1.80 2.00 2.20 2.40 2.60 2.80 3.00 3.20 3.40
-0.21 0.00 0.21 0.43 0.64 0.85 1.06 1.27 1.49 1.70 1.91 2.12 2.33 2.55 2.76 2.97 3.18 3.39 3.61
-0.22 0.01 0.23 0.45 0.68 0.90 1.13 1.35 1.58 1.80 2.03 2.25 2.48 2.70 2.93 3.15 3.37 3.60 3.82
-0.23 0.01 0.25 0.49 0.72 0.96 1.20 1.44 1.67 1.91 2.15 2.39 2.63 2.86 3.10 3.34 3.58 3.81 4.05
-0.24 0.02 0.27 0.52 0.77 1.02 1.27 1.53 1.78 2.03 2.28 2.53 2.78 3.03 3.29 3.54 3.79 4.04 4.29
-0.24 0.02 0.29 0.55 0.82 1.09 1.35 1.62 1.88 2.15 2.42 2.68 2.95 3.21 3.48 3.75 4.01 4.28 4.54
-0.25 0.03 0.31 0.59 0.87 1.15 1.44 1.72 2.00 2.28 2.56 2.84 3.12 3.40 3.68 3.96 4.25 4.53 4.81
`.trim().split("\n").map((r) => r.trim().split(/\s+/).map(Number));

test("every cell matches the source chart to two decimal places", () => {
  const wrong = [];
  TEMPS_C.forEach((t, r) =>
    HUMIDITIES.forEach((rh, c) => {
      const got = Number(leafVpd(t, rh).toFixed(2)) + 0;
      if (got !== CHART[r][c] + 0) wrong.push(`${t}°C ${rh}%: ${got} vs ${CHART[r][c]}`);
    }),
  );
  assert.equal(CHART.length, TEMPS_C.length);
  assert.deepEqual(wrong, []);
});

test("zones and Fahrenheit", () => {
  assert.equal(zoneFor(leafVpd(15, 60)), "danger"); // prints 0.40, is just under
  assert.equal(zoneFor(leafVpd(16, 60)), "early");
  assert.equal(zoneFor(leafVpd(20, 35)), "mid");
  assert.equal(zoneFor(leafVpd(20, 30)), "late");
  assert.equal(zoneFor(leafVpd(18, 5)), "danger");
  assert.equal(toF(17), 63);
});

test("humidity range lands inside the stage band, at any leaf difference", () => {
  for (const offset of [-1, 0, 2.8, 4])
    for (const t of [16, 20, 24, 28, 32])
      for (const [stage, { min, max }] of Object.entries(STAGES)) {
        const r = humidityRange(t, offset, stage);
        if (!r) continue;
        for (const rh of [r.low, r.high]) {
          const v = leafVpd(t, rh, offset);
          assert.ok(v >= min - 1e-9 && v <= max + 1e-9, `${t}°C ${offset} ${stage} ${rh}% gave ${v}`);
        }
      }
  assert.deepEqual(humidityRange(24, 2.8, "mid"), { low: 45, high: 57 });
  assert.equal(humidityRange(10, 6, "late"), null);
});

test("leaf at air temperature reads higher than the chart", () => {
  assert.ok(Math.abs(leafVpd(24, 60, 0) - 1.19) < 0.005);
});

test("dew point", () => {
  assert.ok(Math.abs(dewPoint(20, 100) - 20) < 0.01);
  assert.ok(Math.abs(dewPoint(24, 60) - 15.8) < 0.1);
});
