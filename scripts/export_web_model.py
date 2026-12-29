"""Export the saved preprocessing steps and network for the browser demo.

Writes docs/model.json, which docs/js/predictor.js reads.
Missing values are not supported there: the KNN imputer is left out because
the demo patients have complete records.

Usage: python scripts/export_web_model.py [output.json]
"""
import json
import sys
from pathlib import Path

import joblib
import torch

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "app" / "ml_models"


def rounded(values):
    return [float(f"{v:.7g}") for v in values]


def main(out_path):
    imputer = joblib.load(MODEL_DIR / "imputer.pkl")
    scaler = joblib.load(MODEL_DIR / "scaler.pkl")
    selector = joblib.load(MODEL_DIR / "selector.pkl")
    encoder = joblib.load(MODEL_DIR / "encoder.pkl")
    final_scaler = joblib.load(MODEL_DIR / "final_scaler.pkl")
    state = torch.load(MODEL_DIR / "model.pth", map_location="cpu", weights_only=True)

    layers = []
    for linear, norm in ((0, 1), (4, 5), (8, 9), (12, None)):
        weight = state[f"net.{linear}.weight"].double()
        bias = state[f"net.{linear}.bias"].double()
        if norm is not None:
            # Fold batch norm into the linear layer (inference mode).
            scale = state[f"net.{norm}.weight"].double() / torch.sqrt(
                state[f"net.{norm}.running_var"].double() + 1e-5
            )
            shift = state[f"net.{norm}.bias"].double()
            bias = (bias - state[f"net.{norm}.running_mean"].double()) * scale + shift
            weight = weight * scale[:, None]
        layers.append({"weight": [rounded(r) for r in weight.tolist()], "bias": rounded(bias.tolist())})

    result = {
        "numeric": list(imputer.feature_names_in_),
        "center": rounded(scaler.center_),
        "scale": rounded(scaler.scale_),
        "selected": [int(i) for i in selector.get_support(indices=True)],
        "categorical": list(encoder.feature_names_in_),
        "categories": [[str(v) for v in c] for c in encoder.categories_],
        "finalMean": rounded(final_scaler.mean_),
        "finalScale": rounded(final_scaler.scale_),
        "layers": layers,
    }
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    Path(out_path).write_text(json.dumps(result, separators=(",", ":")))
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ROOT / "docs" / "model.json")
