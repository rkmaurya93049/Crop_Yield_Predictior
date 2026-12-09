# Crop Yield Predictor (SoilBuddy)

A full-stack, zero-cost deployed machine-learning web application for crop-yield prediction, combining an XGBoost regression model with a FastAPI backend on Hugging Face Spaces and a React frontend on GitHub Pages.

## Live Demo & Verification Links

- **Live Web Application (GitHub Pages):** https://rkmaurya93049.github.io/Crop_Yield_Predictior/
- **Prediction Page:** https://rkmaurya93049.github.io/Crop_Yield_Predictior/#/predict
- **Backend API (Hugging Face Spaces):** https://rkmaurya-crop-yield-api.hf.space
- **Interactive API Docs (Swagger UI):** https://rkmaurya-crop-yield-api.hf.space/docs
- **Health Check Endpoint:** https://rkmaurya-crop-yield-api.hf.space/health

## Architecture

```text
React Frontend (GitHub Pages — docs/)
      |
      +-- Open-Meteo API (free, keyless live GPS weather & temperature)
      |
      | HTTPS / JSON (POST /predict, GET /yield-data)
      v
FastAPI Backend (Hugging Face Spaces — app.py + Backend/yield_api/app.py)
      |
      +-- Pydantic input bounds validation & per-IP rate limiting (30 req/min)
      +-- TargetEncoder + OrdinalEncoder compatibility shims
      +-- XGBoost Regressor (xgb_yield_model.pkl)
```

## Repository Structure

```text
Crop_Yield_Predictior/
├── app.py                     # Hugging Face Spaces entrypoint (Gradio + FastAPI routes)
├── requirements.txt           # Root runtime dependencies for HF Spaces
├── Dockerfile                 # Container configuration
├── .dockerignore
├── docs/                      # Production React build served by GitHub Pages
├── Backend/
│   ├── model_training_code/   # Model-development/training notebook
│   └── yield_api/
│       ├── app.py             # FastAPI app, validation, rate limiting, and endpoints
│       ├── models/            # xgb_yield_model.pkl & target_encoder.pkl
│       └── requirements.txt
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/            # Bundled UI images and fonts
│   │   └── component/         # React pages & form components
│   ├── package.json
│   └── README.md
├── Resources/                 # Supporting project resources
├── market-prediction.ipynb    # Additional notebook/experiment
├── LICENSE
└── README.md
```

## Tech Stack

- **Frontend:** React 19, React Router (`HashRouter`), GitHub Pages
- **Backend:** FastAPI, Uvicorn, Gradio host wrapper, Hugging Face Spaces
- **Weather Integration:** Open-Meteo API (free, no API key required)
- **Machine Learning:** XGBoost, scikit-learn, `category_encoders`, pandas, joblib
- **Data/experimentation:** Jupyter Notebook
- **Version control:** Git and GitHub

## Backend API Endpoints

- `GET /health` — health check (`{"status": "ok"}`)
- `GET /docs` — interactive Swagger/OpenAPI documentation
- `POST /predict` — predict crop yield (`Kg / Hectare`) from soil, crop, rainfall, temperature, weather, irrigation, fertilizer, and harvest days
- `GET /yield-data?soil=<soil>&crop=<crop>` — temperature-vs-yield curve for a given soil and crop

## Machine-Learning Goal

The model-development workflow uses agricultural and environmental features to predict crop yield. Features described in the project include variables such as rainfall, temperature, soil information, fertilizer usage and crop type.

The original project notes report an **RMSE value of 91** for the selected XGBoost regressor. RMSE is an error magnitude—not a percentage accuracy score—so it should be interpreted in the units/scaling of the target variable used during model evaluation.

## Dataset

A dataset reference used by the project is available from the author's Kaggle data collection:

https://www.kaggle.com/datasets/rkmaurya93/indian-soil-csv

Before treating the model as reproducible research, verify the exact dataset version, preprocessing steps, train/test split and target units used by the training code.

## Local Development

### 1. Backend

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r Backend/yield_api/requirements.txt
uvicorn Backend.yield_api.app:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend

```bash
cd Frontend
npm install
# Optional: point to local backend
# Windows PowerShell: $env:REACT_APP_API_URL="http://localhost:8000"
# macOS/Linux: export REACT_APP_API_URL="http://localhost:8000"
npm start
```

### 3. Rebuild GitHub Pages (`docs/`)

```bash
cd Frontend
npm run build
# Copy Frontend/build contents into /docs on main
```

## Key Fixes & Security Hardening

- Fixed hardcoded local `D:/...` asset paths in CSS and absolute `/...` paths in React components using `src/assets/` and `process.env.PUBLIC_URL`.
- Switched React Router from `BrowserRouter` to `HashRouter` for reliable GitHub Pages routing.
- Replaced hardcoded OpenWeatherMap API keys with the free, keyless Open-Meteo API.
- Connected the frontend to the live Hugging Face Spaces backend with automatic cold-start `/health` wake-up retries.
- Aligned `Soil_Type` (`Loam`) and numeric payload types with the trained XGBoost + `TargetEncoder` pipeline.
- Added Pydantic input bounds validation, per-IP rate limiting (`RATE_LIMIT_PER_MIN`), security headers, and `TargetEncoder`/`OrdinalEncoder` pickle compatibility shims.

## Contributors

- **Raushan Kumar** — backend and machine-learning work
- **Shubham Kumar** — frontend development
- **Sudhanshu Kumar Suman** — UI/architecture contribution listed in the original project documentation

## Limitations and Responsible Use

- Prediction quality depends heavily on dataset coverage and feature quality.
- Agricultural decisions should not rely on this model alone.
- Weather/API inputs can change and require validation.
- Reported performance should be interpreted using the exact evaluation setup rather than presented as a generic accuracy percentage.

## Future Improvements

- Document the exact model-training pipeline and evaluation split.
- Add tested backend dependency files and API launch instructions.
- Add automated tests for preprocessing and inference.
- Add deployment configuration and environment-variable documentation.
- Evaluate the model on geographically and temporally separate data.

## License

See `LICENSE` for licensing information.

---

Maintained by [@rkmaurya93049](https://github.com/rkmaurya93049).