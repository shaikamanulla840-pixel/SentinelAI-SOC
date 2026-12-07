import numpy as np
from sklearn.preprocessing import StandardScaler

from app.ml.bff import BFFVector


def build_feature_matrix(
    vectors: list[BFFVector],
) -> np.ndarray:
    if not vectors:
        return np.empty((0, 5), dtype=float)

    return np.asarray(
        [vector.to_list() for vector in vectors],
        dtype=float,
    )


def fit_scaler(
    matrix: np.ndarray,
) -> StandardScaler:
    scaler = StandardScaler()
    scaler.fit(matrix)
    return scaler


def transform_features(
    matrix: np.ndarray,
    scaler: StandardScaler,
) -> np.ndarray:
    return scaler.transform(matrix)