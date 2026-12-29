"""Rebuild the two scalers that the prediction network was trained with.

The training notebook scaled the numeric columns with a RobustScaler, selected
30 of them, added the one-hot columns, then applied a StandardScaler to the
result. The app needs both, fitted on the training table.

Usage: python scripts/fit_scalers.py path/to/Data.csv
"""
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import RobustScaler, StandardScaler

MODEL_DIR = Path(__file__).resolve().parents[1] / "app" / "ml_models"


def main(csv_path):
    features = pd.read_csv(csv_path).drop(columns=["clusterID"])
    # The encoder was fitted with CHEST INFECTION as text ("0" / "1").
    features["CHEST INFECTION"] = features["CHEST INFECTION"].astype(str)
    numeric = features.select_dtypes(include="number")
    text = features.select_dtypes(exclude="number")

    imputer = joblib.load(MODEL_DIR / "imputer.pkl")
    encoder = joblib.load(MODEL_DIR / "encoder.pkl")
    selector = joblib.load(MODEL_DIR / "selector.pkl")

    imputed = imputer.transform(numeric)
    scaler = RobustScaler().fit(imputed)
    selected = selector.transform(scaler.transform(imputed))
    combined = np.hstack([selected, encoder.transform(text).toarray()])
    final_scaler = StandardScaler().fit(combined)

    joblib.dump(scaler, MODEL_DIR / "scaler.pkl")
    joblib.dump(final_scaler, MODEL_DIR / "final_scaler.pkl")
    print(f"scaler.pkl: {scaler.n_features_in_} columns")
    print(f"final_scaler.pkl: {final_scaler.n_features_in_} columns")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
