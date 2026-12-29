import { currentPatient, json } from "./common.js";
import { predict } from "./predictor.js";
import { lungState, simulateVitals } from "./rules.js";
import { createViewer } from "./viewer.js";
import { placements } from "./placements.js";

// Classes are ejection-fraction (EF) clusters in the training data.
const HEARTS = [
  { label: "Normal", file: "Normalmotion.glb", color: "text-green-600" },
  { label: "Heart Failure", file: "HeartFailure.glb", color: "text-red-600" },
  { label: "Abnormal", file: "Abnormal.glb", color: "text-yellow-500" },
];
const LUNGS = {
  Normal: { file: "normal-lung.glb", color: "text-green-600" },
  Pneumonia: { file: "pneumonia.glb", color: "text-red-600" },
};

const $ = (id) => document.getElementById(id);
const status = $("status");
const edema = $("edema");
let viewer, model, patient;
let updates = 0;

function setState(element, label, color) {
  element.textContent = label;
  element.className = `font-bold ${color}`;
}

async function update() {
  const current = ++updates;
  const vitals = simulateVitals(patient.record);
  const record = { ...patient.record, BP: vitals.BP, PR: vitals.PR };
  if (edema.checked) record.Edema = 1;

  const heart = HEARTS[predict(model, record)];
  const lung = lungState(record);
  setState($("heart-condition"), heart.label, heart.color);
  setState($("lung-condition"), lung, LUNGS[lung].color);
  $("params-list").innerHTML = [
    ["Pulse Rate (PR)", `${vitals.PR} bpm`],
    ["Diastolic BP (BP_dia)", `${vitals.diastolic} mmHg`],
    ["Systolic BP (BP_sys)", `${vitals.BP} mmHg`],
    ["Respiratory Rate (RR)", `${vitals.respiration} breaths/min`],
    ["Temperature (Temp)", `${vitals.temperature} °C`],
    ["Oxygen Saturation (SpO₂)", `${vitals.oxygen}%`],
    ["Tidal Volume (TV)", `${vitals.tidalVolume} mL`],
  ].map(([label, value]) => `<div class="flex justify-between py-0.5"><span>${label}</span><span class="font-semibold">${value}</span></div>`).join("");

  if (!viewer) return;
  const slow = setTimeout(() => { if (current === updates) status.textContent = "Loading 3D models…"; }, 200);
  const results = await Promise.allSettled([
    viewer.show("heart", heart.file, patient.heartScale),
    viewer.show("lungs", LUNGS[lung].file),
  ]);
  clearTimeout(slow);
  if (results.some((result) => result.status === "rejected")) status.textContent = "A 3D model didn't load. Trying again…";
  else if (current === updates) status.textContent = "";
}

async function start() {
  [model, patient] = await Promise.all([json("model.json"), currentPatient()]);
  $("todashboard").href = `dashboard.html?patient=${patient.id}`;
  try {
    viewer = createViewer($("container3D"), placements);
  } catch (error) {
    console.error(error);
    status.textContent = "This browser can't show 3D graphics. The predictions still work.";
  }
  edema.addEventListener("change", update);
  $("view-buttons").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    for (const other of event.currentTarget.children) other.setAttribute("aria-pressed", String(other === button));
    viewer?.setView(button.dataset.view);
  });
  update();
  setInterval(() => { if (!document.hidden) update(); }, 5000);
}

start().catch((error) => {
  console.error(error);
  status.textContent = "The demo didn't load. Please refresh the page.";
});
