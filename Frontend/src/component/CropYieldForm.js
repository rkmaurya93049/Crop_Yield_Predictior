import React, { useState } from "react";
import "./CropYieldForm.css";
import { FaMapMarkerAlt } from "react-icons/fa";
import OutputPage from "./OutputPage";

const API_BASE = (
  process.env.REACT_APP_API_URL || "https://rkmaurya-crop-yield-api.hf.space"
).replace(/\/+$/, "");

const CropYieldForm = () => {
  const [formData, setFormData] = useState({
    Soil_Type: "",
    Crop: "",
    Rainfall_mm: "",
    Temperature_Celsius: "",
    Fertilizer_Used: false,
    Irrigation_Used: false,
    Weather_Condition: "",
    Days_to_Harvest: "",
    location: "",
  });

  const [weather, setWeather] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`
      );
      const data = await res.json();

      if (!res.ok || !data.current) {
        alert("Unable to fetch live weather data.");
        return;
      }

      const code = Number(data.current.weather_code);
      let mappedCondition = "Sunny";
      if (code >= 51) {
        mappedCondition = "Rainy";
      } else if (code >= 1) {
        mappedCondition = "Cloudy";
      }

      setWeather(data);
      setFormData((prev) => ({
        ...prev,
        location: prev.location || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
        Temperature_Celsius: Math.round(data.current.temperature_2m),
        Weather_Condition: mappedCondition,
      }));
    } catch (err) {
      console.error("Error fetching weather:", err);
      alert("Unable to fetch live weather data.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const rainfall = Number(formData.Rainfall_mm);
    const temp = Number(formData.Temperature_Celsius);
    const days = Number(formData.Days_to_Harvest);

    if (rainfall < 100) {
      alert("Rainfall is too low (min 100 mm).");
      return;
    } else if (rainfall > 1000) {
      alert("Rainfall is too high (max 1000 mm).");
      return;
    }

    if (temp < -10) {
      alert("Temperature is too cold (min -10 °C).");
      return;
    } else if (temp > 60) {
      alert("Temperature is too hot (max 60 °C).");
      return;
    }

    if (days < 60) {
      alert("Harvest time is too early (min 60 days).");
      return;
    } else if (days > 150) {
      alert("Harvest time is too late (max 150 days).");
      return;
    }

    const payload = {
      Soil_Type: formData.Soil_Type,
      Crop: formData.Crop,
      Rainfall_mm: rainfall,
      Temperature_Celsius: temp,
      Fertilizer_Used: Boolean(formData.Fertilizer_Used),
      Irrigation_Used: Boolean(formData.Irrigation_Used),
      Weather_Condition: formData.Weather_Condition,
      Days_to_Harvest: Math.round(days),
    };

    setLoading(true);
    try {
      const callPredict = () =>
        fetch(`${API_BASE}/predict`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

      let res = await callPredict();
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        await fetch(`${API_BASE}/health`).catch(() => {});
        res = await callPredict();
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert("Error: " + (err.detail || res.statusText));
        return;
      }
      const data = await res.json();
      setPrediction(data.predicted_yield);
    } catch (err) {
      console.error("Error fetching prediction:", err);
      alert("Backend server is waking up or unreachable. Please try again in a few seconds.");
    } finally {
      setLoading(false);
    }
  };

  const handleLocationClick = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.error("Geolocation error:", err);
        alert("Unable to fetch location");
      }
    );
  };

  const handlePredictAgain = () => {
    setPrediction(null);
  };

  if (prediction !== null) {
    return (
      <OutputPage
        result={prediction}
        response={{
          soil: formData.Soil_Type,
          crop: formData.Crop,
          temp: formData.Temperature_Celsius,
          weather: formData.Weather_Condition,
          rainfall: formData.Rainfall_mm,
          irrigation: formData.Irrigation_Used ? "Yes" : "No",
          fertilizer: formData.Fertilizer_Used ? "Yes" : "No",
        }}
        chartUrl="/chart-placeholder.png"
        onPredictAgain={handlePredictAgain}
      />
    );
  }

  return (
    <div className="form-wrapper">
      <form onSubmit={handleSubmit} className="form-card">
        <h2 className="form-title">🌾 Predict Your Yield</h2>
        <div className="form-row">
          <label>Soil Type</label>
          <select
            name="Soil_Type"
            value={formData.Soil_Type}
            onChange={handleChange}
            required
          >
            <option value="">Not Selected</option>
            <option value="Sandy">Sandy</option>
            <option value="Loam">Loamy</option>
            <option value="Clay">Clay</option>
            <option value="Silt">Silt</option>
          </select>
        </div>

        <div className="form-row">
          <label>Crop Type</label>
          <select
            name="Crop"
            value={formData.Crop}
            onChange={handleChange}
            required
          >
            <option value="">Not Selected</option>
            <option value="Maize(Makka)">Maize(Makka)</option>
            <option value="Rice(Chawal)">Rice(Chawal)</option>
            <option value="Barley(Jau)">Barley(Jau)</option>
            <option value="Wheat(Gehu)">Wheat(Gehu)</option>
            <option value="Cotton(Kapaas)">Cotton(Kapaas)</option>
            <option value="Soybean">Soybean</option>
          </select>
        </div>

        <div className="form-row">
          <label>Rainfall (mm)</label>
          <input
            type="number"
            name="Rainfall_mm"
            value={formData.Rainfall_mm}
            onChange={handleChange}
            placeholder="e.g., 58"
            required
          />
        </div>

        

        <div className="form-row weather-row">
          <div className="weather-item location-item">
            <label>Weather Details</label>
            <div className="toggle-wrapper">
              <img
                src={`${process.env.PUBLIC_URL}/weath.png`}
                alt="GPS"
                className="toggle-icon"
              />
              <div
                className={`toggle ${formData.location ? "active" : ""}`}
                onClick={handleLocationClick}
              ></div>
            </div>
            <h5>Use live Weather</h5>
          </div>

          <div className="weather-item">
            <label>Weather Condition</label>
            <select
              name="Weather_Condition"
              value={formData.Weather_Condition}
              onChange={handleChange}
              required
            >
              <option value="">Not Selected</option>
              <option value="Sunny">Sunny</option>
              <option value="Rainy">Rainy</option>
              <option value="Cloudy">Cloudy</option>
            </select>
          </div>

          
        </div>

        <div className="form-row">
            <label>Temperature (°C)</label>
            <input
              type="number"
              name="Temperature_Celsius"
              value={formData.Temperature_Celsius}
              onChange={handleChange}
              placeholder="e.g., 32"
              required
            />
          </div>

        <div className="form-row">
          <label>Days to Harvest</label>
          <input
            type="number"
            name="Days_to_Harvest"
            value={formData.Days_to_Harvest}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Location</label>
          <div className="location-input">
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter city or use GPS"
            />
          </div>
        </div>

        <div className="form-row">
          <label>Irrigation</label>
          <div
            className={`toggle ${formData.Irrigation_Used ? "active" : ""}`}
            onClick={() =>
              setFormData({
                ...formData,
                Irrigation_Used: !formData.Irrigation_Used,
              })
            }
          ></div>
        </div>

        <div className="form-row">
          <label>Fertilizer</label>
          <div
            className={`toggle ${formData.Fertilizer_Used ? "active" : ""}`}
            onClick={() =>
              setFormData({
                ...formData,
                Fertilizer_Used: !formData.Fertilizer_Used,
              })
            }
          ></div>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Predicting..." : "Predict Yield"}
        </button>
      </form>
    </div>
  );
};

export default CropYieldForm;
