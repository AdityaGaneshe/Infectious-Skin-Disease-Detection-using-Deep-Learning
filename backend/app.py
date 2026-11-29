from __future__ import annotations

import io
import os
import time
import uuid
from pathlib import Path
from threading import Lock

import numpy as np
import timm
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError


PROJECT_ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = PROJECT_ROOT / "outputs" / "models" / "DenseNet121_best.pth"
MODEL_NAME = "DenseNet121"
MODEL_VERSION = "1.0"
CLASSES = ("Chickenpox", "Measles", "Monkeypox", "Normal")
MAX_FILE_SIZE = 10 * 1024 * 1024
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
MEAN = np.array((0.485, 0.456, 0.406), dtype=np.float32)
STD = np.array((0.229, 0.224, 0.225), dtype=np.float32)

app = FastAPI(title="SkinScreen AI Inference API", version=MODEL_VERSION)
cors_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
cors_origins.extend(
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=("GET", "POST"),
    allow_headers=("*",),
)

_model: torch.nn.Module | None = None
_model_lock = Lock()


def load_model() -> torch.nn.Module:
    global _model
    if _model is not None:
        return _model

    with _model_lock:
        if _model is not None:
            return _model
        if not MODEL_PATH.exists():
            raise RuntimeError(f"Model checkpoint not found: {MODEL_PATH}")

        model = timm.create_model(
            "densenet121", pretrained=False, num_classes=len(CLASSES)
        )
        try:
            state_dict = torch.load(MODEL_PATH, map_location=DEVICE, weights_only=True)
        except TypeError:
            state_dict = torch.load(MODEL_PATH, map_location=DEVICE)
        model.load_state_dict(state_dict)
        model.to(DEVICE)
        model.eval()
        _model = model

    return _model


def shades_of_gray(image: np.ndarray, p: int = 6) -> np.ndarray:
    values = image.astype(np.float32)
    illumination = np.power(
        np.mean(np.power(values, p), axis=(0, 1)),
        1.0 / p,
    )
    illumination /= np.linalg.norm(illumination) + 1e-8
    corrected = values / (illumination * np.sqrt(3) + 1e-8)
    return np.clip(corrected, 0, 255).astype(np.uint8)


def preprocess(image_bytes: bytes) -> torch.Tensor:
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail="The uploaded image could not be decoded.") from exc

    image_array = shades_of_gray(np.asarray(image))
    image = Image.fromarray(image_array, mode="RGB")
    image = image.resize((256, 256), Image.Resampling.LANCZOS)
    image = image.resize((224, 224), Image.Resampling.BILINEAR)

    tensor = torch.from_numpy(np.asarray(image, dtype=np.float32) / 255.0)
    tensor = tensor.permute(2, 0, 1)
    tensor = (tensor - torch.from_numpy(MEAN).view(3, 1, 1)) / torch.from_numpy(STD).view(3, 1, 1)
    return tensor.unsqueeze(0).to(DEVICE)


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "status": "ok",
        "model": MODEL_NAME,
        "modelVersion": MODEL_VERSION,
        "device": str(DEVICE),
        "checkpoint": MODEL_PATH.exists(),
    }


@app.get("/api/model-info")
def model_info() -> dict[str, object]:
    return {
        "model": MODEL_NAME,
        "modelVersion": MODEL_VERSION,
        "classes": list(CLASSES),
        "inputSize": 224,
        "testAccuracy": 0.927007299270073,
        "macroF1": 0.9140157945349919,
    }


@app.post("/api/predict")
async def predict(file: UploadFile = File(...)) -> dict[str, object]:
    if file.content_type not in {"image/jpeg", "image/png", "image/jpg"}:
        raise HTTPException(status_code=415, detail="Only JPG, JPEG, and PNG images are supported.")

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="The image must be smaller than 10 MB.")

    started = time.perf_counter()
    inputs = preprocess(image_bytes)
    try:
        model = load_model()
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"The inference model could not be loaded: {exc}") from exc

    with torch.inference_mode():
        logits = model(inputs)
        probabilities = torch.softmax(logits, dim=1)[0].detach().cpu().numpy()

    prediction_index = int(np.argmax(probabilities))
    scores = {
        label: float(probabilities[index]) for index, label in enumerate(CLASSES)
    }

    return {
        "id": str(uuid.uuid4()),
        "prediction": CLASSES[prediction_index],
        "scores": scores,
        "topScore": scores[CLASSES[prediction_index]],
        "model": MODEL_NAME,
        "modelVersion": MODEL_VERSION,
        "abstained": False,
        "processingTimeMs": round((time.perf_counter() - started) * 1000),
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "mock": False,
    }
