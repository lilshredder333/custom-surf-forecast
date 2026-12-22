const MARINE_BASE = 'https://marine-api.open-meteo.com/v1/marine';
const WEATHER_BASE = 'https://api.open-meteo.com/v1/forecast';

export function directionLabel(degrees) {
  if (degrees == null || degrees === '' || !Number.isFinite(Number(degrees))) return '—';
  return ['N','NE','E','SE','S','SW','W','NW'][Math.round((((Number(degrees) % 360) + 360) % 360) / 45) % 8];
}

export function formatHeight(value) {
  return value != null && value !== '' && Number.isFinite(Number(value)) ? `${Number(value).toFixed(1)} m` : '—';
}

export function buildForecastUrls({lat, lon}) {
  const coords = `latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`;
  const marine = `${MARINE_BASE}?${coords}&hourly=wave_height,wave_direction,wave_period,swell_wave_height,swell_wave_direction,swell_wave_period&forecast_days=5&timezone=auto`;
  const weather = `${WEATHER_BASE}?${coords}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&forecast_days=5&timezone=auto&wind_speed_unit=kmh`;
  return {marine, weather};
}

export async function fetchSpotForecast(spot, fetcher = fetch) {
  const urls = buildForecastUrls(spot);
  const [marineResponse, weatherResponse] = await Promise.all([fetcher(urls.marine), fetcher(urls.weather)]);
  if (!marineResponse.ok) throw new Error(`Marine forecast unavailable (${marineResponse.status})`);
  if (!weatherResponse.ok) throw new Error(`Wind forecast unavailable (${weatherResponse.status})`);
  const [marine, weather] = await Promise.all([marineResponse.json(), weatherResponse.json()]);
  const times = marine.hourly?.time ?? [];
  const windTimes = weather.hourly?.time ?? [];
  const windIndex = new Map(windTimes.map((time, index) => [time, index]));
  const now = Date.now();
  const rows = times.map((time, index) => {
    const wi = windIndex.get(time);
    return {
      time,
      waveHeight: marine.hourly.wave_height?.[index] ?? null,
      waveDirection: marine.hourly.wave_direction?.[index] ?? null,
      wavePeriod: marine.hourly.wave_period?.[index] ?? null,
      swellHeight: marine.hourly.swell_wave_height?.[index] ?? null,
      swellDirection: marine.hourly.swell_wave_direction?.[index] ?? null,
      swellPeriod: marine.hourly.swell_wave_period?.[index] ?? null,
      windSpeed: wi == null ? null : weather.hourly.wind_speed_10m?.[wi] ?? null,
      windDirection: wi == null ? null : weather.hourly.wind_direction_10m?.[wi] ?? null,
      windGust: wi == null ? null : weather.hourly.wind_gusts_10m?.[wi] ?? null,
      timestamp: new Date(time).getTime()
    };
  }).filter(row => Number.isFinite(row.timestamp) && row.timestamp >= now - 60 * 60 * 1000);
  return {rows, timezone: marine.timezone || weather.timezone || 'Europe/Madrid', fetchedAt: new Date().toISOString(), source: 'Open-Meteo'};
}

export function nearestForecastRow(rows, timestamp = Date.now()) {
  if (!rows?.length) return null;
  return rows.reduce((best, row) => Math.abs(row.timestamp - timestamp) < Math.abs(best.timestamp - timestamp) ? row : best, rows[0]);
}