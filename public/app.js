import { HUMIDITIES, LEAF_OFFSET_C, STAGES, TEMPS_C, dewPoint, humidityRange, kpaText, leafVpd, toF, zoneFor } from "./vpd.js";

// Settings are remembered on this device only.
const KEY = "vpd";
const DEFAULTS = {
  stage: "mid",
  lights: "on",
  on: { temp: 24, rh: 60, offset: LEAF_OFFSET_C },
  off: { temp: 20, rh: 60, offset: 0 }, // no lamps, so the leaf starts level with the air
};

function load() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    /* nothing saved, or storage blocked */
  }
  return {
    stage: saved.stage in STAGES ? saved.stage : DEFAULTS.stage,
    lights: saved.lights === "off" ? "off" : "on",
    on: { ...DEFAULTS.on, ...saved.on },
    off: { ...DEFAULTS.off, ...saved.off },
  };
}

const state = load();
const room = () => state[state.lights];
const $ = (id) => document.getElementById(id);
const nearest = (list, v) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const leafText = (offset) => (offset === 0 ? "same as the air" : `${Math.abs(offset).toFixed(1)} °C ${offset > 0 ? "cooler" : "warmer"}`);

const SHOW = {
  temp: (v) => `${v} °C · ${toF(v)} °F`,
  rh: (v) => `${v}%`,
  offset: leafText,
};

// Growth stage buttons
for (const [key, { label }] of Object.entries(STAGES)) {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: label });
  b.dataset.v = key;
  $("stage").append(b);
}
for (const group of ["stage", "lights"]) {
  $(group).addEventListener("click", (e) => {
    const v = e.target.closest("button")?.dataset.v;
    if (!v) return;
    state[group] = v;
    render();
  });
}

// Sliders with −/+ buttons
const sliders = [...document.querySelectorAll(".slider")].map((el) => {
  const { k, label, min, max, step } = el.dataset;
  el.innerHTML = `<div class="top"><span>${label}</span><output></output></div>
    <div class="row"><button type="button" aria-label="${label} down">−</button>
    <input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}">
    <button type="button" aria-label="${label} up">+</button></div><p class="hint"></p>`;
  const input = el.querySelector("input");
  const set = (v) => {
    room()[k] = Math.round(Math.min(+max, Math.max(+min, v)) * 10) / 10;
    render();
  };
  input.addEventListener("input", () => set(Number(input.value)));
  const [down, up] = el.querySelectorAll("button");
  down.addEventListener("click", () => set(room()[k] - Number(step)));
  up.addEventListener("click", () => set(room()[k] + Number(step)));
  return { k, input, output: el.querySelector("output"), hint: el.querySelector(".hint") };
});

// Chart: build the squares once, then just refill them
const table = document.querySelector("#chart table");
table.innerHTML =
  `<thead><tr><th>°C · °F</th>${HUMIDITIES.map((h) => `<th scope="col">${h}%</th>`).join("")}</tr></thead>` +
  `<tbody>${TEMPS_C.map((t) => `<tr><th scope="row">${t}°<small>${toF(t)}°</small></th>${HUMIDITIES.map((h) => `<td data-t="${t}" data-h="${h}"></td>`).join("")}</tr>`).join("")}</tbody>`;
const cells = [...table.querySelectorAll("td")];
table.addEventListener("click", (e) => {
  const td = e.target.closest("td");
  if (!td) return;
  room().temp = Number(td.dataset.t);
  room().rh = Number(td.dataset.h);
  render();
});

let shownHere;

function render() {
  const { temp, rh, offset } = room();
  const vpd = leafVpd(temp, rh, offset);
  const zone = zoneFor(vpd);
  const target = STAGES[state.stage];
  const range = humidityRange(temp, offset, state.stage);

  for (const group of ["stage", "lights"])
    for (const b of $(group).children) b.setAttribute("aria-pressed", String(b.dataset.v === state[group]));

  $("reading").className = zone;
  $("vpd").textContent = kpaText(vpd);
  $("verdict").textContent = vpd < target.min ? "Too humid for this stage" : vpd > target.max ? "Too dry for this stage" : "In range for this stage";
  $("danger").hidden = zone !== "danger";
  $("target").innerHTML = range
    ? `At ${temp}°, aim for <b>${range.low}–${range.high}% humidity</b> (${target.min}–${target.max} kPa).`
    : `No humidity reaches ${target.min}–${target.max} kPa at ${temp}°. Change the temperature.`;

  for (const s of sliders) {
    s.input.value = room()[s.k];
    s.output.textContent = SHOW[s.k](room()[s.k]);
    s.hint.textContent = s.k === "offset" ? `Leaf is ${(temp - offset).toFixed(1)} °C. Right = cooler leaf. Check with an infrared thermometer.` : "";
  }

  const dew = dewPoint(temp, rh);
  $("dew").innerHTML = `Water condenses below <b>${dew.toFixed(1)} °C</b>, ${(temp - dew).toFixed(1)}° under the room now.`;
  $("damp").hidden = temp - dew >= 3;
  // Lights-on air carried into a colder night: the moisture stays, so it can condense when the lamps go off.
  const onDew = dewPoint(state.on.temp, state.on.rh);
  $("night").hidden = state.off.temp - onDew >= 2;
  $("night").textContent = `Lights-off risk: your lights-on air condenses at ${onDew.toFixed(1)} °C and you have lights off at ${state.off.temp} °C. Lower the humidity before the lamps go off.`;

  $("chartnote").textContent = `Lights ${state.lights}, leaf ${offset === 0 ? "at air temperature" : leafText(offset)}. Tap a square to use it.`;

  // Outline the closest square, but only when the reading is actually on the chart.
  const row = temp >= 14.5 && temp <= 35.5 ? nearest(TEMPS_C, temp) : null;
  const col = rh <= 92.5 ? nearest(HUMIDITIES, rh) : null;
  let here = null;
  for (const td of cells) {
    const t = Number(td.dataset.t);
    const h = Number(td.dataset.h);
    const v = leafVpd(t, h, offset);
    const isHere = t === row && h === col;
    td.textContent = kpaText(v);
    td.className = zoneFor(v) + (isHere ? " here" : "");
    if (isHere) here = td;
  }
  // Keep that square in view inside the chart, without moving the page.
  if (here && here !== shownHere) {
    const box = $("chart");
    box.scrollLeft = here.offsetLeft - (box.clientWidth - here.offsetWidth) / 2;
    box.scrollTop = here.offsetTop - (box.clientHeight - here.offsetHeight) / 2;
  }
  shownHere = here;

  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private browsing: just don't remember */
  }
}

render();
