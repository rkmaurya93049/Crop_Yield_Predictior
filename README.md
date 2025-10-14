🌾 Yield Crop Prediction
📌 Project Overview
This project predicts crop yield using machine learning, weather data, and a modern full‑stack architecture. It integrates a trained XGBoost Regressor model with a FastAPI backend and a React frontend, providing an interactive interface for farmers, researchers, and policymakers to make data‑driven agricultural decisions.

🚀 Features
- Frontend: React dashboard for user interaction and visualization
- Backend: FastAPI for serving ML predictions and handling API requests
- Model: XGBoost Regressor trained and serialized as .pkl for fast inference
- Weather API Integration: Real‑time weather data incorporated into predictions
- Performance: Achieved 91% RMSE accuracy on test data
- Modular, reproducible codebase with clear separation of concerns

🛠️ Tech Stack
- Frontend: React, Axios, Tailwind/Material UI (if used)
- Backend: FastAPI, Uvicorn
- Machine Learning: Python, XGBoost, Scikit‑learn, Pandas, NumPy
- APIs: Weather API (e.g., OpenWeatherMap)
- Version Control: Git & GitHub
- 
📊 Dataset
- Source: [(https://www.kaggle.com/datasets/rkmaurya93/indian-soil-csv)]
- Features: Rainfall, temperature, soil type, fertilizer usage, crop type, etc.
- Target: Crop yield (tons/hectare)

📈 Results
- Best Model: XGBoost Regressor
- RMSE Score: 91% accuracy
- Key Insight: Weather features (rainfall, temperature) significantly influenced yield predictions
  
👥 Contributors
- Shubham Kumar – React Developer (Frontend development)
- Sudhanshu Kumar – Game Developer (UI architecture design)
- Raushan Kumar – Backend & Machine Learning (FastAPI integration, model training & deployment)
  
🎯 Future Improvements
- Deploy full‑stack app on Render / Railway / Hugging Face Spaces
- Add Streamlit dashboard for quick demos
- Expand dataset with satellite imagery and soil health data
- Implement CI/CD for automated testing and deployment
  
🤝 Contributing
Contributions are welcome! Please fork the repo and submit a pull request.
