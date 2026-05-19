export const CENTER_LAT = 37.7749;
export const CENTER_LNG = -122.4194;
export const GRID_SIZE = 15; // Increased from 10 to 15
export const CELL_STEP_LAT = 0.015; // Increased from 0.008
export const CELL_STEP_LNG = 0.02; // Increased from 0.01

// Generate a dynamic grid of cells based on a center coordinate
export const generateGrid = (centerLat = CENTER_LAT, centerLng = CENTER_LNG) => {
  const cells = [];
  // Snap center to a global grid so cells NEVER jump when panning!
  const snappedLat = Math.round(centerLat / CELL_STEP_LAT) * CELL_STEP_LAT;
  const snappedLng = Math.round(centerLng / CELL_STEP_LNG) * CELL_STEP_LNG;
  
  const startLat = snappedLat - Math.floor(GRID_SIZE / 2) * CELL_STEP_LAT;
  const startLng = snappedLng - Math.floor(GRID_SIZE / 2) * CELL_STEP_LNG;

  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      const lat = startLat + i * CELL_STEP_LAT;
      const lng = startLng + j * CELL_STEP_LNG;
      // create a unique ID based on coords so React keys don't get mixed up
      const id = `cell-${lat.toFixed(3)}-${lng.toFixed(3)}`;
      
      // Assign characteristics deterministically based on coordinates
      // This ensures cells keep their "identity" even when the map center changes and grid regenerates
      const latHash = Math.abs(Math.sin(lat * 100));
      const lngHash = Math.abs(Math.cos(lng * 100));
      const combinedHash = (latHash + lngHash) / 2;

      const isHighway = (latHash > 0.8 && lngHash < 0.2);
      const isIndustrial = (combinedHash > 0.85);
      const isPark = (combinedHash < 0.15 && !isHighway);

      let baseAqi = 40 + (combinedHash * 30); // 40-70
      if (isHighway) baseAqi += 30;
      if (isIndustrial) baseAqi += 50;
      if (isPark) baseAqi -= 15;

      cells.push({
        id,
        lat,
        lng,
        bounds: [
          [lat, lng],
          [lat + CELL_STEP_LAT, lng + CELL_STEP_LNG]
        ],
        baseAqi,
        isHighway,
        isIndustrial,
        isPark
      });
    }
  }
  return cells;
};

// Mock prediction function: returns AQI array for a given hour offset
// Uses a simple diurnal curve + traffic peeking + noise to simulate LSTM
export const predictAQIForGrid = (cells, timeOffsetHours) => {
  const currentHour = new Date().getHours() + timeOffsetHours;
  const dayHour = currentHour % 24;
  
  // Traffic peaks around 8AM and 6PM
  const trafficMultiplier = 
    (dayHour >= 7 && dayHour <= 9) ? 1.8 :
    (dayHour >= 17 && dayHour <= 19) ? 1.6 :
    (dayHour >= 22 || dayHour <= 5) ? 0.6 : 1.0;

  // Temperature/sunlight causes ozone (higher in afternoon)
  const sunlightMultiplier = (dayHour >= 12 && dayHour <= 16) ? 1.3 : 1.0;

  return cells.map(cell => {
    let aqi = cell.baseAqi;
    if (cell.isHighway || cell.isIndustrial) {
      aqi *= trafficMultiplier;
    }
    if (!cell.isPark) {
      aqi *= sunlightMultiplier;
    }
    
    // Add time-based random drift for "prediction uncertainty" or "wind"
    const noise = (Math.random() - 0.5) * 15;
    aqi += noise;
    
    // General wind pattern shifts pollution slightly
    const windEffect = Math.sin(timeOffsetHours * 0.1) * 10;
    aqi += windEffect;

    return {
      ...cell,
      currentAqi: Math.max(0, Math.round(aqi))
    };
  });
};

export const getColorForAQI = (aqi) => {
  if (aqi <= 50) return '#22c55e'; // Good
  if (aqi <= 100) return '#eab308'; // Moderate
  if (aqi <= 150) return '#f97316'; // Unhealthy for sensitive
  if (aqi <= 200) return '#ef4444'; // Unhealthy
  if (aqi <= 300) return '#a855f7'; // Very Unhealthy
  return '#7f1d1d'; // Hazardous
};
