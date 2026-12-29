import { json } from "./common.js";

const container = document.getElementById("patients-container");
try {
  const patients = await json("patients.json");
  container.innerHTML = patients.map(({ id, name, record }) => `
    <a href="dashboard.html?patient=${id}" class="block bg-white/70 border border-pastel3 rounded-xl p-6 shadow hover:shadow-lg transition-all duration-300">
      <h3 class="text-xl font-semibold text-heading mb-2">${name}</h3>
      <div class="space-y-2 text-gray-600">
        <p><span class="font-medium">Age:</span> ${record.AGE}</p>
        <p><span class="font-medium">Gender:</span> ${record.Sex}</p>
      </div>
    </a>`).join("");
} catch (error) {
  console.error(error);
  container.innerHTML = '<div class="text-red-500 col-span-2">Failed to load patients. Please refresh the page.</div>';
}
