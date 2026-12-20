import { config } from '../config/index.js';

export const CITIES = {
  prayagraj: {
    key: 'prayagraj',
    name: 'Prayagraj',
    state: 'Uttar Pradesh',
    lat: 25.4358,
    lng: 81.8463,
    demo: { temperature: 7.4, feelsLike: 4.6, humidity: 81, windSpeed: 9, cloudCover: 35, condition: 'Cold haze' },
  },
  lucknow: {
    key: 'lucknow',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    lat: 26.8467,
    lng: 80.9462,
    demo: { temperature: 6.8, feelsLike: 4.1, humidity: 84, windSpeed: 8, cloudCover: 40, condition: 'Cold haze' },
  },
  kanpur: {
    key: 'kanpur',
    name: 'Kanpur',
    state: 'Uttar Pradesh',
    lat: 26.4499,
    lng: 80.3319,
    demo: { temperature: 6.5, feelsLike: 3.8, humidity: 79, windSpeed: 10, cloudCover: 30, condition: 'Clear and cold' },
  },
  varanasi: {
    key: 'varanasi',
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    lat: 25.3176,
    lng: 82.9739,
    demo: { temperature: 8.1, feelsLike: 5.6, humidity: 83, windSpeed: 7, cloudCover: 45, condition: 'Partly cloudy' },
  },
  delhi: {
    key: 'delhi',
    name: 'Delhi',
    state: 'Delhi NCR',
    lat: 28.6139,
    lng: 77.209,
    demo: { temperature: 5.2, feelsLike: 2.1, humidity: 88, windSpeed: 11, cloudCover: 55, condition: 'Dense fog' },
  },
  agra: {
    key: 'agra',
    name: 'Agra',
    state: 'Uttar Pradesh',
    lat: 27.1767,
    lng: 78.0081,
    demo: { temperature: 4.8, feelsLike: 1.9, humidity: 86, windSpeed: 9, cloudCover: 50, condition: 'Foggy and cold' },
  },
  gorakhpur: {
    key: 'gorakhpur',
    name: 'Gorakhpur',
    state: 'Uttar Pradesh',
    lat: 26.7606,
    lng: 83.3732,
    demo: { temperature: 8.4, feelsLike: 6.0, humidity: 82, windSpeed: 6, cloudCover: 38, condition: 'Partly cloudy' },
  },
  noida: {
    key: 'noida',
    name: 'Noida',
    state: 'Delhi NCR',
    lat: 28.5355,
    lng: 77.391,
    demo: { temperature: 5.6, feelsLike: 2.6, humidity: 87, windSpeed: 10, cloudCover: 52, condition: 'Foggy and cold' },
  },
};

const WMO = {
  0: { label: 'Clear sky', icon: 'clear' },
  1: { label: 'Mainly clear', icon: 'clear' },
  2: { label: 'Partly cloudy', icon: 'cloudy' },
  3: { label: 'Overcast', icon: 'cloudy' },
  45: { label: 'Fog', icon: 'fog' },
  48: { label: 'Freezing fog', icon: 'fog' },
  51: { label: 'Light drizzle', icon: 'rain' },
  53: { label: 'Drizzle', icon: 'rain' },
  55: { label: 'Heavy drizzle', icon: 'rain' },
  56: { label: 'Freezing drizzle', icon: 'rain' },
  57: { label: 'Freezing drizzle', icon: 'rain' },
  61: { label: 'Light rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy rain', icon: 'rain' },
  66: { label: 'Freezing rain', icon: 'rain' },
  67: { label: 'Freezing rain', icon: 'rain' },
  71: { label: 'Light snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy snow', icon: 'snow' },
  77: { label: 'Snow grains', icon: 'snow' },
  80: { label: 'Rain showers', icon: 'rain' },
  81: { label: 'Rain showers', icon: 'rain' },
  82: { label: 'Violent showers', icon: 'rain' },
  85: { label: 'Snow showers', icon: 'snow' },
  86: { label: 'Snow showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm', icon: 'storm' },
  99: { label: 'Thunderstorm', icon: 'storm' },
};

const RISK_TEXT = {
  low: 'Cold conditions. Take basic precautions outdoors, especially after sunset.',
  moderate: 'Noticeably cold. Limit long exposure and check on people who live alone.',
  high: 'Dangerous cold for anyone sleeping outdoors or without warm clothing. Follow the safety steps.',
  severe: 'Life-threatening cold for exposed people. Move to a warm indoor space immediately and check on vulnerable neighbours.',
};

const RISK_RECOMMENDATIONS = {
  low: [
    'Wear warm layers, including a cap and socks, when going outside.',
    'Keep an extra blanket ready for late-night travel.',
    'Check on elderly neighbours once a day.',
    'Follow local weather bulletins for changes overnight.',
  ],
  moderate: [
    'Limit late-night outdoor exposure and avoid sleeping in the open.',
    'Wear thermals or multiple layers; cover your head, ears, hands and feet.',
    'Make sure children and elderly family members have extra blankets.',
    'Prefer safe, ventilated heating — never burn coal or wood in a closed room.',
  ],
  high: [
    'Avoid sleeping in the open; move to a night shelter or warm indoor space.',
    'Never burn coal, wood or an angithi in an unventilated room — carbon monoxide can be fatal.',
    'Check on elderly, ill and homeless neighbours at least twice a day.',
    'Keep mobile phones charged and share your location when travelling at night.',
    'Call 112 immediately if someone is confused, extremely drowsy or unresponsive after cold exposure.',
  ],
  severe: [
    'Treat this as an emergency for anyone outdoors without shelter.',
    'Move to a warm indoor space or night shelter right away — do not wait until morning.',
    'Watch for hypothermia signs: intense shivering, confusion, slurred speech, slow breathing. Call 112 or 108.',
    'Do not give alcohol to someone who is very cold; it accelerates heat loss.',
    'Check on isolated elderly people and families with infants multiple times a day.',
    'Keep phones charged and keep warm water and food available.',
  ],
};

const RISK_LABELS = { low: 'Low', moderate: 'Moderate', high: 'High', severe: 'Severe' };

export const RISK_DISCLAIMER =
  'Risk level is an estimate from current temperature and wind chill. It is not an official India Meteorological Department (IMD) warning.';

export function assessRisk(feelsLike) {
  const t = Number(feelsLike);
  let level;
  let score;
  if (t <= 3) {
    level = 'severe';
    score = Math.min(100, Math.round(86 + (3 - t) * 3));
  } else if (t <= 7) {
    level = 'high';
    score = Math.min(84, Math.round(60 + (7 - t) * 5));
  } else if (t <= 12) {
    level = 'moderate';
    score = Math.min(55, Math.round(35 + (12 - t) * 4));
  } else {
    level = 'low';
    score = Math.max(8, Math.min(30, Math.round(30 - (t - 12) * 2.5)));
  }
  return {
    level,
    label: RISK_LABELS[level],
    score,
    description: RISK_TEXT[level],
    recommendations: RISK_RECOMMENDATIONS[level],
    disclaimer: RISK_DISCLAIMER,
  };
}

function conditionForCode(code) {
  return WMO[code] || { label: 'Cold conditions', icon: 'cloudy' };
}

function buildDemoWeather(city, reason) {
  const base = city.demo;
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(new Date())
  );
  const isDay = hour >= 6 && hour < 18;
  const offsets = [-1.6, -1.9, -2.1, -2.2, -2.0, -1.5, -0.8, 0, 0.9, 1.7, 2.3, 2.6];
  const start = new Date();
  start.setUTCMinutes(0, 0, 0);
  const hourly = offsets.map((offset, i) => ({
    time: new Date(start.getTime() + i * 3600 * 1000).toISOString(),
    temp: Math.round((base.temperature + offset) * 10) / 10,
  }));
  const risk = assessRisk(base.feelsLike);
  return {
    city: { key: city.key, name: city.name, state: city.state, lat: city.lat, lng: city.lng },
    weather: {
      temperature: base.temperature,
      feelsLike: base.feelsLike,
      humidity: base.humidity,
      windSpeed: base.windSpeed,
      cloudCover: base.cloudCover,
      condition: base.condition,
      conditionIcon: base.condition.toLowerCase().includes('fog') ? 'fog' : 'cloudy',
      isDay,
      hourly,
    },
    risk,
    source: 'demo',
    sourceLabel: 'Demo dataset (not live)',
    sourceNote: `Live weather is unavailable${reason ? ` (${reason})` : ''}. Showing clearly-labelled demonstration conditions.`,
    updatedAt: new Date().toISOString(),
  };
}

async function fetchLiveWeather(city) {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lng),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,cloud_cover',
    hourly: 'temperature_2m,apparent_temperature',
    forecast_days: '2',
    timezone: 'Asia/Kolkata',
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.weather.timeoutMs);
  let json;
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Open-Meteo responded with HTTP ${res.status}`);
    json = await res.json();
  } finally {
    clearTimeout(timer);
  }
  const current = json.current;
  if (!current || typeof current.temperature_2m !== 'number') {
    throw new Error('Open-Meteo returned an unexpected payload');
  }

  const hourly = [];
  const times = json.hourly?.time || [];
  const temps = json.hourly?.temperature_2m || [];
  const floorHour = `${String(current.time).slice(0, 13)}:00`;
  let startIdx = times.indexOf(floorHour);
  if (startIdx < 0) startIdx = 0;
  for (let i = startIdx; i < Math.min(times.length, startIdx + 12); i += 1) {
    hourly.push({ time: `${times[i]}:00+05:30`, temp: temps[i] });
  }

  const condition = conditionForCode(current.weather_code);
  const risk = assessRisk(current.apparent_temperature);
  return {
    city: { key: city.key, name: city.name, state: city.state, lat: city.lat, lng: city.lng },
    weather: {
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      cloudCover: current.cloud_cover,
      condition: condition.label,
      conditionIcon: condition.icon,
      isDay: Boolean(current.is_day),
      hourly,
    },
    risk,
    source: 'live',
    sourceLabel: 'Live weather · Open-Meteo',
    sourceNote: 'Live conditions from Open-Meteo, an open weather data API. Risk level is a ThandAlert estimate, not an official IMD warning.',
    updatedAt: new Date().toISOString(),
  };
}

const cache = new Map();
const LIVE_TTL = 10 * 60 * 1000;
const DEMO_TTL = 60 * 1000;

export function resolveCity(cityKey) {
  const key = String(cityKey || 'prayagraj').trim().toLowerCase();
  return CITIES[key] || CITIES.prayagraj;
}

export async function getWeather(cityKey) {
  const city = resolveCity(cityKey);
  const cached = cache.get(city.key);
  if (cached && Date.now() - cached.at < cached.ttl) {
    return { ...cached.data, cached: true };
  }

  if (config.weather.mode !== 'demo') {
    try {
      const live = await fetchLiveWeather(city);
      cache.set(city.key, { at: Date.now(), ttl: LIVE_TTL, data: live });
      return live;
    } catch (err) {
      const reason = err.name === 'AbortError' ? 'request timed out' : err.message;
      console.warn(`[weather] Live weather failed for ${city.key}: ${reason}. Falling back to demo data.`);
      const demo = buildDemoWeather(city, reason);
      cache.set(city.key, { at: Date.now(), ttl: DEMO_TTL, data: demo });
      return demo;
    }
  }

  const demo = buildDemoWeather(city, 'demo mode is enabled');
  cache.set(city.key, { at: Date.now(), ttl: DEMO_TTL, data: demo });
  return demo;
}

export function listCities() {
  return Object.values(CITIES).map(({ key, name, state, lat, lng }) => ({ key, name, state, lat, lng }));
}
