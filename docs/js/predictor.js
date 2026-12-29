// Runs the saved preprocessing steps and network in the browser.
// Mirrors /api/predict in app/main.py. Data: scripts/export_web_model.py
export function predict(model, record) {
  const scaled = model.numeric.map((name, i) => {
    const value = Number(record[name]);
    if (!Number.isFinite(value)) throw new Error(`Missing value: ${name}`);
    return (value - model.center[i]) / model.scale[i];
  });
  let x = model.selected.map((i) => scaled[i]);
  model.categorical.forEach((name, i) => {
    for (const category of model.categories[i]) x.push(String(record[name]) === category ? 1 : 0);
  });
  x = x.map((v, i) => (v - model.finalMean[i]) / model.finalScale[i]);

  model.layers.forEach((layer, n) => {
    const last = n === model.layers.length - 1;
    x = layer.weight.map((row, r) => {
      let sum = layer.bias[r];
      for (let c = 0; c < row.length; c++) sum += row[c] * x[c];
      return last || sum > 0 ? sum : sum * 0.01; // LeakyReLU
    });
  });
  return x.indexOf(Math.max(...x));
}
