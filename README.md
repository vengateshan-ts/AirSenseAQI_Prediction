<div align="center">
  <img src="public/concept.png" alt="AirSense AI Concept" width="100%" />

  <h1>🍃 AirSense AI</h1>
  <p><strong>Hyperlocal Pollution Intelligence & Real-Time Air Quality Prediction</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-18.x-blue?style=for-the-badge&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/Vite-5.x-purple?style=for-the-badge&logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/Leaflet-Maps-199900?style=for-the-badge&logo=leaflet" alt="Leaflet" />
  </p>
</div>

<br />

## 🌍 About The Project

**AirSense AI** is a next-generation environmental intelligence platform that provides real-time monitoring, pollution analysis, and smart health insights for healthier urban environments. Built with modern web technologies, AirSense AI visually maps air quality indexes (AQI), predicts future pollution patterns, and offers AI-driven health advisories to help citizens make informed decisions.

### ✨ Key Features

- **📍 Hyperlocal Heatmaps**: View real-time, beautifully glowing ambient heatmaps of Air Quality Indexes across any city or district globally.
- **🔮 Simulation Forecasts**: Predict pollution levels up to 24 hours in the future based on diurnal curves, traffic, and wind patterns.
- **🤖 AI Health Advisor**: Receive instant, context-aware health advisories based on your local PM2.5/PM10 readings and the current AQI.
- **🔐 Secure Authentication**: Fast and secure user accounts powered by Supabase.
- **⚡ Lightning Fast**: Built on Vite and React for immediate, responsive user experiences.

---

## 📸 Application Interface

*(Save your actual dashboard screenshot as `screenshot.png` inside the `public/` folder, and it will appear here!)*

<img src="public/screenshot.png" alt="AirSense AI Dashboard" width="100%" />

---

## 🚀 Getting Started

To run this project locally, follow these steps:

### Prerequisites
Make sure you have Node.js installed on your machine.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vengateshan-ts/AirSenseAQI_Prediction.git
   cd AirSenseAQI_Prediction
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **View in browser**
   Open your browser and navigate to `http://localhost:5173`

---

## 📂 Project Structure

```text
├── public/                 # Static assets (images, icons, etc.)
├── src/
│   ├── components/         # Reusable UI components (AQIMap, AIBot, etc.)
│   ├── context/            # Global state (AuthContext)
│   ├── core/
│   │   ├── ai/             # AI logic for health advisories
│   │   ├── api/            # API integrations (Open-Meteo, Geocoding)
│   │   └── sim/            # Grid simulation and prediction models
│   ├── pages/              # Application views (Dashboard, Login)
│   ├── App.jsx             # Root component and router
│   └── main.jsx            # Application entry point
├── package.json            # Dependencies and scripts
└── vite.config.js          # Vite build configuration
```

---

## 🛠️ Built With

* [React.js](https://reactjs.org/)
* [Vite](https://vitejs.dev/)
* [Supabase](https://supabase.com/)
* [React Leaflet](https://react-leaflet.js.org/)
* [Lucide Icons](https://lucide.dev/)
* [Open-Meteo APIs](https://open-meteo.com/)

---

<div align="center">
  <p>Built with ❤️ for a healthier, smarter world.</p>
</div>
