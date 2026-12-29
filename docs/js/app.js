import { predict } from "./predictor.js";
import { lungState, simulateVitals } from "./rules.js";
import { createViewer } from "./viewer.js";
import { placements } from "./placements.js";

// Classes are ejection-fraction (EF) clusters in the training data.
const HEARTS = [
  { label: "Normal", file: "Normalmotion.glb", tone: "good" },
  { label: "Heart Failure", file: "HeartFailure.glb", tone: "bad" },
  { label: "Abnormal", file: "Abnormal.glb", tone: "warn" },
];
const LUNGS = {
  Normal: { file: "normal-lung.glb", tone: "good" },
  Pneumonia: { file: "pneumonia.glb", tone: "bad" },
};

const $ = (selector) => document.querySelector(selector);
const status = $("#status");
const edema = $("#edema input");
let viewer, model, patients, patient;
let updates = 0;

function fill(list, rows) {
  list.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    return row;
  }));
}

function setState(element, label, tone) {
  element.textContent = label;
  element.className = tone;
}

async function update() {
  const current = ++updates;
  const vitals = simulateVitals(patient.record);
  const record = { ...patient.record, BP: vitals.BP, PR: vitals.PR };
  if (edema.checked) record.Edema = 1;

  const heart = HEARTS[predict(model, record)];
  const lung = lungState(record);
  setState($("#heart-state"), heart.label, heart.tone);
  setState($("#lung-state"), lung, LUNGS[lung].tone);
  fill($("#vitals"), [
    ["Blood pressure", `${vitals.BP}/${vitals.diastolic} mmHg`],
    ["Pulse", `${vitals.PR} bpm`],
    ["Breathing rate", `${vitals.respiration} /min`],
    ["Oxygen saturation", `${vitals.oxygen}%`],
    ["Temperature", `${vitals.temperature} °C`],
    ["Tidal volume", `${vitals.tidalVolume} mL`],
  ]);

  if (!viewer) return;
  const slow = setTimeout(() => { if (current === updates) status.textContent = "Loading 3D models…"; }, 200);
  const results = await Promise.allSettled([
    viewer.show("heart", heart.file, patient.heartScale),
    viewer.show("lungs", LUNGS[lung].file),
  ]);
  clearTimeout(slow);
  const failed = results.some((result) => result.status === "rejected");
  if (failed) status.textContent = "A 3D model didn't load. Trying again…";
  else if (current === updates) status.textContent = "";
}

function choose(next) {
  patient = next;
  edema.checked = false;
  for (const button of $("#patients").children) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.id) === patient.id));
  }
  const r = patient.record;
  fill($("#record"), [
    ["Age and sex", `${r.AGE}, ${r.Sex}`],
    ["Ejection fraction", `${r.EF}%`],
    ["BNP", `${r.BNP} pg/mL`],
    ["Urea", `${r.UREA} mg/dL`],
    ["Creatinine", `${r.CREATININE} mg/dL`],
    ["Family history", patient.familyHistory],
  ]);
  update();
}

async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

async function start() {
  [model, patients] = await Promise.all([json("model.json"), json("patients.json")]);
  $("#patients").append(...patients.map((p) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.id = p.id;
    button.textContent = p.name;
    button.addEventListener("click", () => choose(p));
    return button;
  }));
  let noGraphics = false;
  try {
    viewer = createViewer($("#viewer"), placements);
  } catch (error) {
    console.error(error);
    noGraphics = true;
  }
  edema.addEventListener("change", update);
  $("#view-buttons").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    for (const other of event.currentTarget.children) other.setAttribute("aria-pressed", String(other === button));
    viewer?.setView(button.dataset.view);
  });
  choose(patients[0]);
  if (noGraphics) status.textContent = "This browser can't show 3D graphics. The predictions still work.";
  setInterval(() => { if (!document.hidden) update(); }, 5000);
}

start().catch((error) => {
  console.error(error);
  status.textContent = "The demo didn't load. Please refresh the page.";
});
