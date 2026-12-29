import { currentPatient } from "./common.js";

const rows = (items) => `<div class="space-y-2">${items.map(([label, value]) => `<p><strong>${label}:</strong> ${value}</p>`).join("")}</div>`;
const level = (value, borderline, high) => (value >= high ? "High" : value >= borderline ? "Borderline High" : "Normal");
const $ = (id) => document.getElementById(id);

try {
  const patient = await currentPatient();
  const { record } = patient;
  $("toSimulation").href = `simulation.html?patient=${patient.id}`;
  $("patient-image").src = `images/${patient.mri}`;
  $("demographics").innerHTML = rows([
    ["Name", patient.name],
    ["Age", record.AGE],
    ["Gender", record.Sex],
    ["Weight", `${record.Weight} kg`],
    ["Blood Type", patient.bloodType],
    ["Contact", patient.contact],
  ]);
  const white = patient.whiteCells;
  $("blood-tests").innerHTML = rows([
    ["WBC Count", `${white} cells/µL (${white < 4500 ? "Low" : white > 11000 ? "High" : "Normal"})`],
    ["Cholesterol", `${patient.cholesterol} mg/dL (${level(patient.cholesterol, 200, 240)})`],
    ["Glucose (Fasting)", `${record.GLUCOSE} mg/dL (${level(record.GLUCOSE, 100, 126)})`],
    ["Urea", `${record.UREA} mg/dL`],
  ]);
  $("medical-history").innerHTML = `
    <div class="bg-white/30 p-4 rounded-xl border-l-4 border-pastel3">
      <h3 class="text-lg font-semibold mb-1">Family History</h3>
      <p>${patient.familyHistory}</p>
    </div>`;
} catch (error) {
  console.error(error);
  $("demographics").innerHTML = '<div class="text-red-500">Failed to load patient details. Please refresh the page.</div>';
}
