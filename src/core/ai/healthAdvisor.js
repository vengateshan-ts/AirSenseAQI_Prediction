/**
 * AI Health Advisory Engine
 * Rule-based system that generates personalised health guidance
 * and travel advisories based on AQI level.
 */

// ── AQI category helper ───────────────────────────────────────────
export function getAQICategory(aqi) {
  if (aqi === null || aqi === undefined) return 'unknown';
  if (aqi <= 50)  return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 150) return 'sensitive';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'very-unhealthy';
  return 'hazardous';
}

// ── Severity meta per category ────────────────────────────────────
const SEVERITY = {
  good:             { label: 'Good',                          emoji: '🟢', color: '#22c55e', level: 1 },
  moderate:         { label: 'Moderate',                      emoji: '🟡', color: '#eab308', level: 2 },
  sensitive:        { label: 'Unhealthy for Sensitive',       emoji: '🟠', color: '#f97316', level: 3 },
  unhealthy:        { label: 'Unhealthy',                     emoji: '🔴', color: '#ef4444', level: 4 },
  'very-unhealthy': { label: 'Very Unhealthy',                emoji: '🟣', color: '#a855f7', level: 5 },
  hazardous:        { label: 'Hazardous',                     emoji: '☣️', color: '#7f1d1d', level: 6 },
  unknown:          { label: 'Unknown',                       emoji: '⚪', color: '#888',    level: 0 },
};

export function getSeverityMeta(aqi) {
  return SEVERITY[getAQICategory(aqi)] ?? SEVERITY.unknown;
}

// ── Travel Advisory per AQI level ────────────────────────────────
const TRAVEL_ADVISORY = {
  good:             null, // no restriction
  moderate:         null,
  sensitive: {
    avoidHours: 2,
    message: 'Sensitive individuals (children, elderly, asthma patients) should avoid non-essential travel to this area for the next few hours.',
    icon: '⚠️',
    color: '#f97316',
  },
  unhealthy: {
    avoidHours: 4,
    message: 'Air quality is unhealthy. Avoid travelling to this area for at least 4 hours unless absolutely necessary. If you must travel, wear an N95 mask.',
    icon: '🚫',
    color: '#ef4444',
  },
  'very-unhealthy': {
    avoidHours: 8,
    message: 'Extremely high pollution detected! Strongly avoid travelling to this location for at least 8 hours. This area poses serious health risks.',
    icon: '🛑',
    color: '#a855f7',
  },
  hazardous: {
    avoidHours: 24,
    message: 'HAZARDOUS conditions! Do NOT travel to this area for at least 24 hours. This is a public health emergency zone.',
    icon: '☣️',
    color: '#7f1d1d',
  },
};

// ── Advisory message bank ─────────────────────────────────────────
const ADVISORIES = {
  good: {
    headline: "Great news! The air is clean today. 🌿",
    summary: "Air quality is excellent. No restrictions needed — enjoy your day outdoors!",
    dos: [
      { icon: '🚶', text: 'Enjoy outdoor walks, jogging, or cycling freely.' },
      { icon: '🪟', text: 'Open windows to let fresh air into your home.' },
      { icon: '🌳', text: 'Great day for gardening or outdoor exercise.' },
      { icon: '🧘', text: 'Do your yoga or meditation outside.' },
    ],
    donts: [
      { icon: '🚗', text: "Don't unnecessarily idle your vehicle — keep the air clean." },
      { icon: '🔥', text: 'Avoid burning waste or leaves even though air is good.' },
    ],
    groups: [],
  },
  moderate: {
    headline: "Air quality is acceptable, but be mindful. 🌤️",
    summary: "Moderate pollution levels detected. Most people are fine, but sensitive individuals should be cautious.",
    dos: [
      { icon: '😷', text: 'Sensitive people should carry a mask (N95) if going out.' },
      { icon: '💧', text: 'Drink plenty of water to help your body flush toxins.' },
      { icon: '🕐', text: 'Prefer outdoor activities in early morning when air is cleaner.' },
      { icon: '🏠', text: 'Keep windows closed during peak traffic hours.' },
    ],
    donts: [
      { icon: '🏃', text: 'Avoid intense outdoor exercise if you have asthma or heart conditions.' },
      { icon: '🚬', text: 'Avoid smoking — it adds to pollution and worsens air quality.' },
    ],
    groups: ['Children', 'Elderly', 'Asthma patients'],
  },
  sensitive: {
    headline: "⚠️ Unhealthy for Sensitive Groups",
    summary: "Sensitive groups should reduce outdoor exposure. Everyone should limit prolonged outdoor activity.",
    dos: [
      { icon: '😷', text: 'Wear an N95 mask if you must go outdoors.' },
      { icon: '🏠', text: 'Stay indoors with windows closed during daytime.' },
      { icon: '🌬️', text: 'Use an air purifier indoors if available.' },
      { icon: '💊', text: 'If you have asthma, keep your inhaler handy at all times.' },
      { icon: '💧', text: 'Drink 8–10 glasses of water. Eat fruits & vegetables rich in antioxidants.' },
      { icon: '🕐', text: 'If outdoors is necessary, go early morning (before 7 AM).' },
    ],
    donts: [
      { icon: '🏃', text: 'Avoid jogging, cycling or any vigorous outdoor exercise.' },
      { icon: '🪟', text: "Don't keep windows open — it lets polluted air inside." },
      { icon: '🔥', text: 'Avoid cooking on open fire or burning anything.' },
    ],
    groups: ['Children under 14', 'Elderly (65+)', 'Asthma patients', 'Heart disease patients', 'Pregnant women'],
  },
  unhealthy: {
    headline: "🔴 Unhealthy Air Alert!",
    summary: "Air quality is unhealthy for everyone. Limit all outdoor activity. Take protective measures immediately.",
    dos: [
      { icon: '😷', text: 'Always wear an N95 or N99 mask outdoors — no exceptions.' },
      { icon: '🏠', text: 'Stay indoors as much as possible. Seal door/window gaps with wet cloth.' },
      { icon: '🌬️', text: 'Run an air purifier (HEPA filter) inside your home or office.' },
      { icon: '🚌', text: 'Use public transport or carpool to reduce vehicle emissions.' },
      { icon: '🥦', text: 'Eat vitamin C & E rich foods (citrus, nuts) to boost lung health.' },
      { icon: '☕', text: 'Drink warm herbal tea — ginger, tulsi, honey help soothe airways.' },
      { icon: '💊', text: 'Consult a doctor immediately if you experience breathing difficulty.' },
    ],
    donts: [
      { icon: '🏃', text: 'Do NOT exercise outdoors — even a short walk can be harmful.' },
      { icon: '🧒', text: 'Do NOT let children play outside today.' },
      { icon: '🪟', text: 'Do NOT open windows or doors unnecessarily.' },
      { icon: '🚗', text: 'Do NOT use private vehicles unless absolutely necessary.' },
      { icon: '🔥', text: 'Do NOT burn candles, incense, or wood indoors.' },
    ],
    groups: ['Everyone', 'Especially children', 'Elderly', 'Heart & lung patients', 'Pregnant women'],
  },
  'very-unhealthy': {
    headline: "🟣 Very Unhealthy — Take Action Now!",
    summary: "Extremely high pollution. Everyone is at risk. Stay indoors, follow all protective measures strictly.",
    dos: [
      { icon: '🚨', text: 'Stay INDOORS. This is a health emergency level.' },
      { icon: '😷', text: 'Wear N99/P100 respirator mask if you MUST go out.' },
      { icon: '🌬️', text: 'Keep air purifiers running 24/7 indoors.' },
      { icon: '💊', text: 'Anyone with respiratory issues must consult a doctor today.' },
      { icon: '📱', text: 'Check AQI updates every hour via this app.' },
      { icon: '🥗', text: 'Eat immunity-boosting foods and avoid processed food.' },
    ],
    donts: [
      { icon: '🚪', text: 'Do NOT go outdoors under any circumstances unless emergency.' },
      { icon: '🧒', text: 'Schools and children must stay completely indoors.' },
      { icon: '🏃', text: 'No outdoor physical activity of any kind.' },
      { icon: '🚗', text: 'Avoid driving — contributes to further pollution.' },
      { icon: '🍳', text: 'Avoid frying/grilling food indoors — use ventilation if cooking.' },
    ],
    groups: ['Entire population at risk'],
  },
  hazardous: {
    headline: "☣️ HAZARDOUS — Emergency Level Pollution!",
    summary: "Life-threatening air quality. This is a public health emergency. Follow all instructions immediately.",
    dos: [
      { icon: '🚨', text: 'EMERGENCY: Stay indoors. Do not venture outside at all.' },
      { icon: '🏥', text: 'If experiencing chest pain, dizziness or breathlessness — call emergency services immediately.' },
      { icon: '😷', text: 'If forced outdoors: wear N100/P100 respirator and goggles.' },
      { icon: '🌬️', text: 'Multiple HEPA air purifiers — keep ALL rooms closed and purified.' },
      { icon: '📞', text: 'Call helpline if you are a senior citizen or have chronic illness.' },
      { icon: '🏫', text: 'All outdoor events, schools, and non-essential businesses should close.' },
    ],
    donts: [
      { icon: '🚪', text: 'Do NOT step outside — this is life-threatening.' },
      { icon: '🪟', text: 'Do NOT open any window or door.' },
      { icon: '🔥', text: 'Do NOT cook with gas/fire indoors without strong ventilation.' },
      { icon: '🏃', text: 'Absolutely no outdoor physical activity.' },
    ],
    groups: ['Entire population — public health emergency'],
  },
};

// ── Main export: generate full advisory ───────────────────────────
export function generateAdvisory({ city, admin2, aqi, pm2_5, pm10 }) {
  const category = getAQICategory(aqi);
  const severity = SEVERITY[category] ?? SEVERITY.unknown;
  const advice = ADVISORIES[category] ?? ADVISORIES.moderate;
  const travelAdvisory = TRAVEL_ADVISORY[category] || null;

  const greeting = buildGreeting(city, admin2, aqi, pm2_5, severity);

  return {
    category,
    severity,
    greeting,
    headline: advice.headline,
    summary: advice.summary,
    dos: advice.dos,
    donts: advice.donts,
    sensitiveGroups: advice.groups,
    travelAdvisory,
    pm2_5,
    pm10,
    city,
    admin2,
    aqi,
  };
}

function buildGreeting(city, admin2, aqi, pm2_5, severity) {
  const locationStr = admin2 && admin2 !== city ? `**${city}** (${admin2})` : `**${city}**`;
  const aqiStr = aqi !== null ? `**AQI: ${aqi}** (${severity.label})` : 'AQI data loaded';
  const pm25Str = pm2_5 !== null ? ` · PM2.5: ${pm2_5?.toFixed(1)} µg/m³` : '';

  if (severity.level >= 4) {
    return `I've detected serious air pollution in ${locationStr}! ${severity.emoji} ${aqiStr}${pm25Str}. Please read the health instructions below carefully.`;
  } else if (severity.level === 3) {
    return `I checked the air quality for ${locationStr}. ${severity.emoji} ${aqiStr}${pm25Str}. Sensitive groups should take precautions.`;
  } else if (severity.level === 2) {
    return `Checked the air in ${locationStr}. ${severity.emoji} ${aqiStr}${pm25Str}. Mostly fine — a few things to keep in mind.`;
  }
  return `Great news for ${locationStr}! ${severity.emoji} ${aqiStr}${pm25Str}. The air quality is clean today!`;
}
