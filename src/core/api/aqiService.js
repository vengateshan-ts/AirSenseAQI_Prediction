/**
 * Geocodes a city name with rich details (admin1=state, admin2=district).
 * Returns { lat, lng, name, admin1, admin2, country, displayName }
 */
export async function geocodeCity(cityName) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding network error');
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`"${cityName}" not found. Try a different city or district name.`);
  }
  return formatResult(data.results[0]);
}

/**
 * Fetch autocomplete suggestions as user types.
 * Returns array of { lat, lng, name, admin1, admin2, country, displayName }
 */
export async function searchCitySuggestions(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  if (!data.results) return [];
  return data.results.map(formatResult);
}

function formatResult(r) {
  const parts = [r.name];
  if (r.admin2 && r.admin2 !== r.name) parts.push(r.admin2);
  if (r.admin1 && r.admin1 !== r.admin2) parts.push(r.admin1);
  if (r.country) parts.push(r.country);

  return {
    lat: r.latitude,
    lng: r.longitude,
    name: r.name,
    admin1: r.admin1 || '',   // state/province
    admin2: r.admin2 || '',   // district/county
    country: r.country || '',
    displayName: parts.join(', '),
  };
}

/**
 * Fetches real-time AQI data from Open-Meteo Air Quality API.
 * Returns { pm2_5, pm10, us_aqi, european_aqi }
 */
export async function fetchRealAQI(lat, lng) {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi,pm2_5,pm10,european_aqi&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('AQI fetch error');
  const data = await res.json();
  const c = data.current || {};
  return {
    us_aqi: c.us_aqi ?? null,
    european_aqi: c.european_aqi ?? null,
    pm2_5: c.pm2_5 ?? null,
    pm10: c.pm10 ?? null,
  };
}

/**
 * Returns a human-readable label for a US AQI value.
 */
export function getAQILabel(aqi) {
  if (aqi === null || aqi === undefined) return 'Unknown';
  if (aqi <= 50)  return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}
