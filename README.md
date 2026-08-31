# Crop Yield Predictor

A full-stack machine-learning project for crop-yield prediction, combining a trained regression workflow with a backend API and a React-based frontend.

## Overview

The repository separates model-development, API and frontend concerns so the prediction workflow can be explored as an end-to-end application rather than only as a notebook experiment.

## Repository Structure

```text
Crop_Yield_Predictior/
├── Backend/
│   ├── model_training_code/   # Model-development/training material
│   └── yield_api/             # Prediction API implementation
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── README.md
├── Resources/                 # Supporting project resources
├── market-prediction.ipynb    # Additional notebook/experiment
├── LICENSE
└── README.md
```

## Tech Stack

- **Frontend:** React
- **Backend:** Python / FastAPI-oriented API workflow
- **Machine Learning:** XGBoost, scikit-learn, pandas, NumPy
- **Data/experimentation:** Jupyter Notebook
- **Version control:** Git and GitHub

## Machine-Learning Goal

The model-development workflow uses agricultural and environmental features to predict crop yield. Features described in the project include variables such as rainfall, temperature, soil information, fertilizer usage and crop type.

The original project notes report an **RMSE value of 91** for the selected XGBoost regressor. RMSE is an error magnitude—not a percentage accuracy score—so it should be interpreted in the units/scaling of the target variable used during model evaluation.

## Dataset

A dataset reference used by the project is available from the author's Kaggle data collection:

https://www.kaggle.com/datasets/rkmaurya93/indian-soil-csv

Before treating the model as reproducible research, verify the exact dataset version, preprocessing steps, train/test split and target units used by the training code.

## Running the Frontend

```bash
cd Frontend
npm install
npm start
```

Refer to `Frontend/README.md` and `Frontend/package.json` for the exact scripts supported by the checked-in frontend version.

## Backend / Model Workflow

Backend material is separated into:

- `Backend/model_training_code/` — model training and experimentation
- `Backend/yield_api/` — API-side prediction workflow

Use an isolated Python environment and install the dependencies required by the files in those directories before running the API.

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