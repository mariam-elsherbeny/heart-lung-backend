export async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

// The patient comes from the address, such as dashboard.html?patient=2. The default is the first one.
export async function currentPatient() {
  const patients = await json("patients.json");
  const id = Number(new URLSearchParams(location.search).get("patient"));
  return patients.find((patient) => patient.id === id) ?? patients[0];
}
