// Demo rules copied from app/static/js/3d.js. Not clinical thresholds.
const between = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
const decimal = (low, high) => (low + Math.random() * (high - low)).toFixed(1);

export function simulateVitals(record) {
  if (Number(record["HEART FAILURE"]) === 1) {
    const crisis = Math.random() < 0.5;
    return {
      BP: crisis ? between(181, 190) : between(140, 169),
      diastolic: crisis ? between(121, 125) : between(90, 99),
      PR: between(100, 110), respiration: between(24, 29), temperature: decimal(36, 37),
      oxygen: between(85, 90), tidalVolume: between(350, 400),
    };
  }
  return {
    BP: between(110, 119), diastolic: between(70, 79), PR: between(60, 100),
    respiration: between(12, 18), temperature: decimal(36.5, 37),
    oxygen: between(95, 99), tidalVolume: between(475, 525),
  };
}

export function lungState(record) {
  const yes = (name) => ["1", "Y"].includes(String(record[name]));
  const UREA_MIN = 15, UREA_MAX = 43; // mg/dL
  const heartFailure = yes("HEART FAILURE");
  const coronary = yes("ACS") || yes("STEMI");
  const infected = yes("CHEST INFECTION") || yes("PULMONARY EMBOLISM");
  const edema = yes("Edema");
  const { UREA: urea, CREATININE: creatinine, BNP: bnp, EF: ef } = record;
  const signs = infected || edema || yes("Function Class") || creatinine > 1.3 || urea > UREA_MAX;

  if (!heartFailure && !coronary) return signs || yes("AKI") ? "Pneumonia" : "Normal";
  if (coronary && !heartFailure && !infected && !edema) return "Normal";
  if (coronary && signs) return "Pneumonia";
  const compensated = heartFailure && bnp > 100 && ef < 50 && yes("RAISED CARDIAC ENZYMES") &&
    !signs && creatinine >= 0.6 && urea >= UREA_MIN;
  if (compensated) return "Normal";
  return heartFailure && (signs || yes("AKI")) ? "Pneumonia" : "Normal";
}
