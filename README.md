<div align="center">

# Infectious Skin Disease Detection using Deep Learning

### A leakage-free comparison of four pretrained CNNs for classifying Chickenpox, Measles, Monkeypox and Normal skin

<br>

![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-Deep%20Learning-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![timm](https://img.shields.io/badge/timm-Pretrained%20Models-4B8BBE?style=for-the-badge)
![Jupyter](https://img.shields.io/badge/Jupyter-Notebook-F37626?style=for-the-badge&logo=jupyter&logoColor=white)
![Status](https://img.shields.io/badge/Status-Research%20Prototype-informational?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

<br>

**Best model: DenseNet121 &nbsp;|&nbsp; 92.7% accuracy &nbsp;|&nbsp; 0.914 macro-F1 &nbsp;|&nbsp; only 7.0 M parameters**

<br>

*Mini Project · 23044H25: Machine Learning · B.Tech. Honors (AI & ML)*
*MIT Academy of Engineering, Pune · Savitribai Phule Pune University · 2026–27*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Highlights](#key-highlights)
- [Results at a Glance](#results-at-a-glance)
- [Dataset](#dataset)
- [Methodology](#methodology)
- [Models](#models)
- [Training Recipe](#training-recipe)
- [Detailed Results](#detailed-results)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Reproducibility](#reproducibility)
- [Limitations](#limitations)
- [Ethical Considerations and Disclaimer](#ethical-considerations-and-disclaimer)
- [Future Scope](#future-scope)
- [References](#references)
- [Citation](#citation)
- [Author and Acknowledgements](#author-and-acknowledgements)
- [License](#license)

---

## Overview

Infectious diseases such as **chickenpox, measles and monkeypox** produce rashes that look alike, yet each demands a different public-health response. Visual diagnosis is subjective, and access to specialist dermatologists is limited in many regions.

This project builds an **image-based, four-class classifier** (Chickenpox, Measles, Monkeypox, Normal) and answers a practical question:

> *Which pretrained CNN gives the best balance of accuracy, class-wise reliability and computational cost on a consumer laptop GPU, when the data is small, imbalanced and partly duplicated?*

Four ImageNet-pretrained architectures are fine-tuned under **one identical training recipe**, so any difference in performance can be attributed to the model rather than the setup.

---

## Key Highlights

- **Leakage-free data.** Exact (MD5) and near-duplicate (dHash) images were removed *before* splitting. More than a third of the raw dataset turned out to be repeated images (1,429 → 908).
- **Colour-constancy preprocessing** with the Shades-of-Gray algorithm to reduce lighting variation between photographs.
- **Fair comparison** of ResNet50, DenseNet121, EfficientNet-B0 and ConvNeXt-Tiny with the same loss, optimiser, scheduler, augmentation and early stopping.
- **Imbalance-aware training** with stratified splits, inverse-frequency class weights, label smoothing and macro-averaged metrics.
- **Laptop-friendly.** Every model trains in under 3 minutes on an RTX 4050 (6 GB) using mixed precision.
- **Honest reporting.** Per-class metrics, confusion matrices and an explicit discussion of limitations.

---

## Results at a Glance

Evaluated once on a held-out, untouched **test set of 137 images**.

| Rank | Model | Accuracy | Macro-F1 | Parameters | Checkpoint |
|:----:|:------|:--------:|:--------:|:----------:|:----------:|
| 1 | **DenseNet121** | **0.9270** | **0.9140** | 7.0 M | 27.8 MB |
| 2 | ConvNeXt-Tiny | 0.9270 | 0.9080 | 27.8 M | 108.8 MB |
| 3 | ResNet50 | 0.9124 | 0.8939 | 23.5 M | 92.2 MB |
| 4 | EfficientNet-B0 | 0.8613 | 0.8316 | 4.0 M | 16.0 MB |

**Takeaway:** DenseNet121 delivers the best accuracy-to-size trade-off, matching a model four times larger. The main error source across all models is **Monkeypox lesions predicted as Chickenpox**.

---

## Dataset

Source: [Infectious Skin Disease Dataset](https://www.kaggle.com/datasets/gupiii/infectious-skin-disease-dataset) on Kaggle (`gupiii/infectious-skin-disease-dataset`), using the merged folder `Dataset_Gabungan`.

| Class | Dataset_1 | Dataset_2 | Combined (raw) | After cleaning |
|:------|:---------:|:---------:|:--------------:|:--------------:|
| Chickenpox | 100 | 107 | 207 | 124 |
| Measles | 80 | 91 | 171 | 101 |
| Monkeypox | 264 | 279 | 543 | 316 |
| Normal | 215 | 293 | 508 | 367 |
| **Total** | **659** | **770** | **1,429** | **908** |

**Cleaning summary**

- 10 exact duplicates found by MD5 file hash.
- 521 images shared a 64-bit difference hash (dHash) with an earlier image.
- No hash appeared under conflicting labels.
- 908 of 1,429 images retained (63.5%).

**Stratified 70 / 15 / 15 split** (seed 42) with a programmatic check that no image appears in more than one split:

| Split | Chickenpox | Measles | Monkeypox | Normal | Total |
|:------|:----------:|:-------:|:---------:|:------:|:-----:|
| Train | 87 | 70 | 221 | 257 | 635 |
| Validation | 18 | 16 | 47 | 55 | 136 |
| Test | 19 | 15 | 48 | 55 | 137 |

> The dataset is not redistributed in this repository. It is downloaded via `kagglehub`. Please respect the dataset's licence terms.

---

## Methodology

```mermaid
flowchart LR
    A["Raw images<br/>(1,429)"] --> B["Duplicate removal<br/>MD5 + dHash<br/>(908)"]
    B --> C["Preprocessing<br/>Shades-of-Gray<br/>256 x 256 PNG"]
    C --> D["Stratified split<br/>70 / 15 / 15"]
    D --> E["Fine-tune 4 CNNs<br/>augmentation + AMP"]
    E --> F["Best checkpoint<br/>val macro-F1<br/>+ early stopping"]
    F --> G["Test evaluation<br/>Acc, P, R, F1,<br/>confusion matrix"]
    G --> H["Compare models<br/>and select best"]
```

**Preprocessing.** Each image is validated (minimum side 64 px, non-constant), colour-corrected with Shades-of-Gray (Minkowski power p = 6), resized to 256 × 256 and saved losslessly as PNG.

**Augmentation (training only).** Random resized crop (scale 0.7–1.0) to 224 × 224, horizontal flip, rotation up to 20°, brightness / contrast / saturation jitter, ImageNet normalisation. Validation and test use plain resize and normalisation.

---

## Models

All models are loaded from [`timm`](https://github.com/huggingface/pytorch-image-models) with ImageNet-pretrained weights and a freshly initialised four-class head. **All layers are fine-tuned.**

| Model | Key idea | Params | Learning rate |
|:------|:---------|:------:|:-------------:|
| ResNet50 | Residual skip connections, 50-layer bottleneck design | 23.5 M | 2e-4 |
| DenseNet121 | Dense connectivity: each layer sees all earlier feature maps | 7.0 M | 2e-4 |
| EfficientNet-B0 | Mobile inverted bottlenecks with compound scaling | 4.0 M | 3e-4 |
| ConvNeXt-Tiny | Modernised pure CNN (7×7 kernels, LayerNorm, GELU) | 27.8 M | 1e-4 |

---

## Training Recipe

Common to all four models:

| Component | Setting |
|:----------|:--------|
| Loss | Cross-entropy, inverse-frequency class weights, label smoothing 0.1 |
| Class weights | Chickenpox 1.82 · Measles 2.27 · Monkeypox 0.72 · Normal 0.62 |
| Optimiser | AdamW, weight decay 0.01 |
| Scheduler | Cosine annealing over 25 epochs |
| Batch size / input | 32 / 224 × 224 |
| Precision | Automatic mixed precision (AMP) |
| Model selection | Best validation macro-F1 checkpoint |
| Early stopping | Patience of 7 epochs |
| Random seed | 42 |

---

## Detailed Results

### Overall test-set metrics

| Metric | DenseNet121 | ConvNeXt-Tiny | ResNet50 | EfficientNet-B0 |
|:-------|:-----------:|:-------------:|:--------:|:---------------:|
| Accuracy | **0.9270** | **0.9270** | 0.9124 | 0.8613 |
| Precision (macro) | 0.9048 | **0.9143** | 0.8802 | 0.8116 |
| Recall (macro) | **0.9298** | 0.9171 | 0.9216 | 0.8777 |
| F1-score (macro) | **0.9140** | 0.9080 | 0.8939 | 0.8316 |
| Best validation macro-F1 | 0.9071 | **0.9184** | 0.9025 | 0.8384 |
| Epochs run (best epoch) | 14 (7) | 12 (5) | 17 (10) | 21 (14) |
| Training time (min) | 1.94 | **1.59** | 2.06 | 2.64 |

### Per-class F1-score

| Class (test support) | DenseNet121 | ConvNeXt-Tiny | ResNet50 | EfficientNet-B0 |
|:---------------------|:-----------:|:-------------:|:--------:|:---------------:|
| Chickenpox (19) | 0.8372 | 0.8000 | 0.8095 | 0.7727 |
| Measles (15) | 0.9333 | 0.9286 | 0.9091 | 0.7568 |
| Monkeypox (48) | 0.9130 | 0.9213 | 0.8837 | 0.8636 |
| Normal (55) | 0.9725 | 0.9821 | 0.9735 | 0.9333 |

### DenseNet121 classification report (best model)

| Class | Precision | Recall | F1-score | Support |
|:------|:---------:|:------:|:--------:|:-------:|
| Chickenpox | 0.7500 | 0.9474 | 0.8372 | 19 |
| Measles | 0.9333 | 0.9333 | 0.9333 | 15 |
| Monkeypox | 0.9545 | 0.8750 | 0.9130 | 48 |
| Normal | 0.9815 | 0.9636 | 0.9725 | 55 |
| **Macro average** | **0.9048** | **0.9298** | **0.9140** | 137 |
| **Weighted average** | **0.9347** | **0.9270** | **0.9286** | 137 |

### Visual results

After running the notebook, figures are saved to `outputs/figures/`.

<div align="center">

| Model comparison | Training curves |
|:----------------:|:---------------:|
| <img src="outputs/figures/model_comparison.png" width="420" alt="Test-set comparison of the four models"> | <img src="outputs/figures/training_curves_all.png" width="420" alt="Validation loss and macro-F1 per epoch"> |

| Class distribution (raw) | Preprocessing before / after |
|:------------------------:|:----------------------------:|
| <img src="outputs/figures/class_distribution_raw.png" width="420" alt="Class distribution before cleaning"> | <img src="outputs/figures/preprocessing_before_after.png" width="420" alt="Shades-of-Gray before and after"> |

</div>

### Discussion

- **Small differences, small test set.** With 137 test images, one image shifts accuracy by about 0.7 percentage points. The gap between DenseNet121, ConvNeXt-Tiny and ResNet50 should not be over-interpreted.
- **Chickenpox precision is the weak spot.** Every model over-predicts Chickenpox (precision 0.68–0.75, recall 0.89–0.95). Between 4 and 6 of the 48 Monkeypox test images were labelled Chickenpox by each model. These diseases produce similar vesicular and pustular lesions, and class weights trade precision for recall on the minority class.
- **Normal is almost perfect** (F1 0.93–0.98), which may partly reflect photographic style rather than pure disease features (see [Limitations](#limitations)).
- **Mild overfitting** was observed on 635 training images (training accuracy 0.97–0.997). Augmentation, label smoothing, weight decay, early stopping and best-checkpoint selection limited its effect.

---

## Repository Structure

```text
.
├── Infectious_Skin_Disease_Detection.ipynb   # Complete pipeline notebook
├── README.md
├── backend/                                  # FastAPI inference service
├── frontend files/                           # Next.js web interface
└── outputs/
    ├── models/
    │   └── DenseNet121_best.pth               # Selected inference checkpoint
    ├── results/
    │   ├── config.json
    │   ├── model_comparison.csv
    │   ├── class_names.json
    │   └── per-model history, meta, metrics and classification reports
    └── figures/
        ├── class_distribution_raw.png
        ├── sample_images.png
        ├── preprocessing_before_after.png
        ├── training_curves_all.png
        ├── model_comparison.png
        └── per-model training curves and confusion matrices
```

Raw datasets, generated preprocessing files, local caches and the remaining
model checkpoints are intentionally kept out of version control.

### Notebook modules

| Module | Responsibility |
|:-------|:---------------|
| Environment | Creates project folders, redirects caches into the project, fixes seed, selects GPU with AMP |
| Configuration | Central dictionaries for hyperparameters and the four models |
| Data discovery and cleaning | Scans folders, computes MD5 and dHash, removes duplicates and label conflicts |
| Preprocessing | Robust image reading, Shades-of-Gray, resize, lossless PNG (CLAHE available as a switch) |
| Dataset and loaders | PyTorch `Dataset`, stratified split with leakage assertion, class weights |
| Training | Epoch loop, cosine scheduling, best-checkpoint saving, early stopping |
| Evaluation | Test predictions, classification reports, confusion matrices, curves |
| Comparison | Aggregates metrics into `model_comparison.csv` and comparison charts |

---

## Getting Started

### Prerequisites

- Python 3.x
- An NVIDIA GPU with CUDA is recommended (developed on an RTX 4050 Laptop GPU, 6 GB VRAM). CPU training works but is much slower.
- A Kaggle account, if `kagglehub` asks for authentication.

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Create and activate a virtual environment
python -m venv venv
# Windows
venv\Scripts\activate
# Linux / macOS
source venv/bin/activate

# 3. Install PyTorch for your CUDA version (see https://pytorch.org/get-started/locally/)
#    then install the remaining dependencies
pip install -r requirements.txt
```

**`requirements.txt`**

```text
torch
torchvision
timm
scikit-learn
opencv-python
pillow
numpy
pandas
matplotlib
seaborn
tqdm
kagglehub
jupyter
```

> Developed with PyTorch 2.12.0 (CUDA 13.0 build) and timm 1.0.30.

### Usage

```bash
jupyter notebook Infectious_Skin_Disease_Detection.ipynb
```

Then run the cells in order. The notebook will:

1. Download the dataset with `kagglehub`.
2. Clean duplicates and preprocess the images.
3. Create the stratified train / validation / test splits.
4. Fine-tune and evaluate all four models.
5. Save checkpoints, metrics and figures under `outputs/`.

### Run the web application locally

The repository also contains a Next.js interface and a FastAPI inference
service. Start the API from the repository root in one terminal:

```powershell
py -3.10 -m pip install -r backend\requirements.txt
py -3.10 -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Start the frontend from another terminal:

```powershell
cd "frontend files"
npm ci
npm run dev
```

Open `http://localhost:3000`. The API loads the tracked
`outputs/models/DenseNet121_best.pth` checkpoint. The other checkpoints, raw
datasets, generated preprocessing files, local caches and frontend build files
are intentionally excluded by `.gitignore`.

### Deploy the web application

Vercel can host the Next.js frontend, but it is not the inference runtime for
this project. PyTorch and the FastAPI service must be deployed separately on a
Python-capable host such as Render, Railway or Hugging Face Spaces.

For Vercel:

1. Import this repository.
2. Set the Vercel **Root Directory** to `frontend files`.
3. Use the default Next.js build settings.
4. Add `NEXT_PUBLIC_API_BASE_URL` with the public URL of the deployed FastAPI service.

For the API host, configure `CORS_ORIGINS` with the Vercel deployment URL, for
example `https://your-project.vercel.app`. The API exposes `GET /health`,
`GET /api/model-info` and `POST /api/predict`.

The Vercel frontend and Python API are separate deployments. Setting only the
Vercel project will publish the interface, but image screening will work
globally only after the FastAPI service is also deployed and its URL is set in
Vercel.

### Core snippets

<details>
<summary><b>Near-duplicate detection (dHash)</b></summary>

```python
def dhash(p, size=8):
    img = Image.open(p).convert("L").resize((size + 1, size), Image.LANCZOS)
    px = np.asarray(img, dtype=np.int16)
    return "".join("1" if v else "0" for v in (px[:, 1:] > px[:, :-1]).flatten())
```

</details>

<details>
<summary><b>Shades-of-Gray colour constancy</b></summary>

```python
def shades_of_gray(img, p=6):
    x = img.astype(np.float32)
    illum = np.power(np.mean(np.power(x, p), axis=(0, 1)), 1.0 / p)
    illum = illum / (np.linalg.norm(illum) + 1e-8)
    x = x / (illum * np.sqrt(3) + 1e-8)
    return np.clip(x, 0, 255).astype(np.uint8)
```

</details>

<details>
<summary><b>Model creation and training setup</b></summary>

```python
def build_model(timm_name):
    return timm.create_model(timm_name, pretrained=True, num_classes=NUM_CLASSES)

criterion = nn.CrossEntropyLoss(weight=class_weights, label_smoothing=0.1)
optimizer = torch.optim.AdamW(model.parameters(), lr=cfg["lr"], weight_decay=1e-2)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=25)
```

</details>

---

## Reproducibility

| Aspect | Detail |
|:-------|:-------|
| Random seed | 42 (split, training) |
| Splits | Generated locally as CSV files in `outputs/results/` |
| Configuration | Saved to `outputs/results/config.json` |
| Run count | Each model trained once on a single split |
| Hardware | NVIDIA RTX 4050 Laptop GPU (6 GB), Windows |

```python
CFG = dict(img_size=224, batch_size=32, epochs=25, patience=7, num_workers=0,
           val_size=0.15, test_size=0.15, label_smoothing=0.1, weight_decay=1e-2)
```

---

## Limitations

- **Small test set** (137 images; only 15 Measles and 19 Chickenpox), so metrics carry wide uncertainty.
- **Single run, single split, single seed.** No cross-validation or confidence intervals.
- **One public dataset** with no external or clinical validation. Images are low resolution (about 224–256 px).
- **Possible dataset bias.** The Normal class largely consists of clean, well-lit photographs, so a model may learn photographic style rather than disease. Real-world performance may be lower.
- **Monkeypox vs Chickenpox** remains hard to separate for all models.
- **No explainability analysis** (for example Grad-CAM), so it is not shown which regions drive predictions.

---

## Ethical Considerations and Disclaimer

> **This project is a research prototype. It is NOT a medical device and must NOT be used for diagnosis.**

- **Privacy and consent.** Skin images can identify people. Any real-world system needs informed consent, secure storage and compliance with health-data law, such as India's Digital Personal Data Protection Act, 2023.
- **Bias.** Skin-tone, age, body site and image quality are not controlled. Performance may be lower on under-represented skin tones.
- **Safety.** A missed case may delay isolation, while a false alarm may cause stigma or anxiety. Any use must be as a screening or decision-support aid under clinical supervision.
- **Sustainability.** All training took about eight minutes in total on a single laptop GPU, so the energy cost is small.
- **Regulation.** Medical use would require regulatory approval.

---

## Future Scope

- [ ] Collect a larger, clinically verified, multi-centre dataset with diverse skin tones and body sites
- [ ] Use k-fold cross-validation and multiple seeds with confidence intervals
- [ ] Add explainability (Grad-CAM) and uncertainty estimation
- [ ] Try vision transformers, ensembles, focal loss or oversampling for minority classes
- [ ] Add more diseases and a "not sure" option
- [ ] Deploy the lightweight DenseNet121 as a mobile or web screening application

---

## References

1. A. Esteva *et al.*, "Dermatologist-level classification of skin cancer with deep neural networks," *Nature*, vol. 542, pp. 115–118, 2017.
2. J. Deng *et al.*, "ImageNet: A large-scale hierarchical image database," *IEEE CVPR*, 2009.
3. K. He *et al.*, "Deep residual learning for image recognition," *IEEE CVPR*, 2016.
4. G. Huang *et al.*, "Densely connected convolutional networks," *IEEE CVPR*, 2017.
5. M. Tan and Q. V. Le, "EfficientNet: Rethinking model scaling for convolutional neural networks," *ICML*, 2019.
6. Z. Liu *et al.*, "A ConvNet for the 2020s," *IEEE/CVF CVPR*, 2022.
7. R. Wightman, "PyTorch Image Models (timm)," [GitHub](https://github.com/huggingface/pytorch-image-models).
8. S. N. Ali *et al.*, "Monkeypox skin lesion detection using deep learning models: A feasibility study," *arXiv:2207.03342*, 2022.
9. C. Sitaula and T. B. Shahi, "Monkeypox virus detection using pre-trained deep learning-based approaches," *J. Med. Syst.*, vol. 46, art. 78, 2022.
10. G. D. Finlayson and E. Trezzi, "Shades of gray and colour constancy," *12th Color and Imaging Conf.*, 2004.
11. C. Szegedy *et al.*, "Rethinking the Inception architecture for computer vision," *IEEE CVPR*, 2016.
12. I. Loshchilov and F. Hutter, "Decoupled weight decay regularization," *ICLR*, 2019.
13. I. Loshchilov and F. Hutter, "SGDR: Stochastic gradient descent with warm restarts," *ICLR*, 2017.
14. P. Micikevicius *et al.*, "Mixed precision training," *ICLR*, 2018.
15. Infectious Skin Disease Dataset, Kaggle, [`gupiii/infectious-skin-disease-dataset`](https://www.kaggle.com/datasets/gupiii/infectious-skin-disease-dataset).

---

## Citation

If you use this work, please cite it as:

```bibtex
@misc{ganeshe2026skin,
  author       = {Ganeshe, Aditya},
  title        = {Infectious Skin Disease Detection using Deep Learning},
  year         = {2026},
  institution  = {MIT Academy of Engineering, Savitribai Phule Pune University},
  note         = {Mini Project, 23044H25: Machine Learning, B.Tech. Honors (AI \& ML)}
}
```

---

## Author and Acknowledgements

<div align="center">

**Aditya Ganeshe** &nbsp;·&nbsp; PRN 202301070142
B.Tech. Honors (Artificial Intelligence & Machine Learning)
Department of Computer Engineering, MIT Academy of Engineering, Pune

**Project Guide:** Prof. Kuldeep Hule

</div>

Sincere thanks to the project guide and faculty of the Department of Computer Engineering, the creators of the Infectious Skin Disease dataset on Kaggle, and the PyTorch and timm open-source communities.

---

## License

Distributed under the **MIT License**. See `LICENSE` for details. The dataset is subject to its own licence terms on Kaggle.

<div align="center">

<br>

**If you found this project useful, consider giving it a ⭐**

</div>
