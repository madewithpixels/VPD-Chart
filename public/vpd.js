// Leaf vapour pressure deficit (VPD). Matches the DimLuxLighting.com "Recommended Leaf VPD" chart,
// which assumes the leaf is 2.8 °C (about 5 °F) cooler than the room.

export const LEAF_OFFSET_C = 2.8;
export const TEMPS_C = Array.from({ length: 21 }, (_, i) => 15 + i);
export const HUMIDITIES = Array.from({ length: 19 }, (_, i) => 90 - i * 5);

/** Target leaf VPD in kPa for each growth stage, as on the chart. */
export const STAGES = {
  early: { label: "Propagation / early veg", min: 0.4, max: 0.8 },
  mid: { label: "Late veg / early flower", min: 0.8, max: 1.2 },
  late: { label: "Mid / late flower", min: 1.2, max: 1.6 },
};

/** Saturation vapour pressure in kPa at t °C (Tetens). These constants reproduce every cell of the chart. */
const svp = (t) => 0.6108 * Math.exp((17.269 * t) / (t + 237.3));

/** `offset` is how much cooler the leaf is than the room, in °C (negative if warmer). */
export const leafVpd = (roomC, rh, offset = LEAF_OFFSET_C) => svp(roomC - offset) - svp(roomC) * (rh / 100);

/** Whole-number humidity range (%) that puts the leaf in the stage's band, or null if none does. */
export function humidityRange(roomC, offset, stage) {
  const { min, max } = STAGES[stage];
  const rhFor = (kpa) => ((svp(roomC - offset) - kpa) / svp(roomC)) * 100;
  const low = Math.max(0, Math.ceil(rhFor(max)));
  const high = Math.min(100, Math.floor(rhFor(min)));
  return low <= high ? { low, high } : null;
}

/** Air temperature (°C) at which water starts to condense out of this room's air. */
export function dewPoint(roomC, rh) {
  const g = Math.log((svp(roomC) * Math.max(rh, 1)) / 100 / 0.6108);
  return (237.3 * g) / (17.269 - g);
}

export const toF = (c) => Math.round((c * 9) / 5 + 32);

export function zoneFor(kpa) {
  if (kpa < 0.4 || kpa > 1.6) return "danger";
  if (kpa < 0.8) return "early";
  if (kpa < 1.2) return "mid";
  return "late";
}

/** Kilopascals as printed: two places, never "-0.00". */
export const kpaText = (v) => (Math.round(v * 100) / 100 + 0).toFixed(2);
