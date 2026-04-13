const API_KEY = import.meta.env.VITE_API_KEY as string;
const BASE = "https://api.openweathermap.org/data/2.5";

export interface WeatherData {
  city: string;
  country: string;
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  condition: string;
  icon: string;
  dt: number;
}

export interface ForecastDay {
  date: string;
  temp_min: number;
  temp_max: number;
  condition: string;
  icon: string;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  icon: string;
  condition: string;
}

export async function fetchHourlyForecast(city: string): Promise<HourlyForecast[]> {
  const res = await fetch(`${BASE}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&cnt=8`);
  if (!res.ok) throw new Error("Failed to fetch hourly forecast");
  const d = await res.json();
  return d.list.map((item: any) => ({
    time: new Date(item.dt * 1000).toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
    temp: Math.round(item.main.temp),
    icon: item.weather[0].icon,
    condition: item.weather[0].main,
  }));
}

export function getWeatherGradient(condition: string, icon: string): string {
  const isNight = icon.endsWith("n");
  const c = condition.toLowerCase();
  if (isNight) return "linear-gradient(135deg, hsl(230 35% 15%), hsl(250 30% 22%), hsl(220 40% 12%))";
  if (c.includes("clear")) return "linear-gradient(135deg, hsl(200 85% 65%), hsl(210 90% 55%), hsl(195 80% 70%))";
  if (c.includes("cloud")) return "linear-gradient(135deg, hsl(210 25% 72%), hsl(215 30% 65%), hsl(220 20% 78%))";
  if (c.includes("rain") || c.includes("drizzle")) return "linear-gradient(135deg, hsl(215 35% 45%), hsl(220 40% 38%), hsl(210 30% 52%))";
  if (c.includes("thunder")) return "linear-gradient(135deg, hsl(240 30% 25%), hsl(250 35% 20%), hsl(230 25% 30%))";
  if (c.includes("snow")) return "linear-gradient(135deg, hsl(210 20% 88%), hsl(215 25% 82%), hsl(200 15% 90%))";
  if (c.includes("mist") || c.includes("fog") || c.includes("haze")) return "linear-gradient(135deg, hsl(210 15% 75%), hsl(200 10% 70%), hsl(215 12% 80%))";
  return "linear-gradient(135deg, hsl(210 60% 92%), hsl(200 50% 88%), hsl(220 55% 94%))";
}

export function isLightBackground(condition: string, icon: string): boolean {
  const isNight = icon.endsWith("n");
  if (isNight) return false;
  const c = condition.toLowerCase();
  if (c.includes("rain") || c.includes("thunder")) return false;
  return true;
}

export async function fetchCurrentWeather(city: string): Promise<WeatherData> {
  const res = await fetch(`${BASE}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("City not found");
    throw new Error("Failed to fetch weather data");
  }
  const d = await res.json();
  return {
    city: d.name,
    country: d.sys.country,
    temp: Math.round(d.main.temp),
    feels_like: Math.round(d.main.feels_like),
    humidity: d.main.humidity,
    wind_speed: Math.round(d.wind.speed * 3.6),
    condition: d.weather[0].main,
    icon: d.weather[0].icon,
    dt: d.dt,
  };
}

export async function fetchForecast(city: string): Promise<ForecastDay[]> {
  const res = await fetch(`${BASE}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
  if (!res.ok) throw new Error("Failed to fetch forecast");
  const d = await res.json();
  const daily: Record<string, { min: number; max: number; icon: string; condition: string }> = {};
  for (const item of d.list) {
    const date = new Date(item.dt * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    if (!daily[date]) {
      daily[date] = { min: item.main.temp_min, max: item.main.temp_max, icon: item.weather[0].icon, condition: item.weather[0].main };
    } else {
      daily[date].min = Math.min(daily[date].min, item.main.temp_min);
      daily[date].max = Math.max(daily[date].max, item.main.temp_max);
    }
  }
  return Object.entries(daily).slice(0, 5).map(([date, v]) => ({
    date,
    temp_min: Math.round(v.min),
    temp_max: Math.round(v.max),
    condition: v.condition,
    icon: v.icon,
  }));
}

export async function fetchWeatherByCoords(lat: number, lon: number): Promise<WeatherData> {
  const res = await fetch(`${BASE}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
  if (!res.ok) throw new Error("Failed to fetch weather");
  const d = await res.json();
  return {
    city: d.name,
    country: d.sys.country,
    temp: Math.round(d.main.temp),
    feels_like: Math.round(d.main.feels_like),
    humidity: d.main.humidity,
    wind_speed: Math.round(d.wind.speed * 3.6),
    condition: d.weather[0].main,
    icon: d.weather[0].icon,
    dt: d.dt,
  };
}

export function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem("weather_recent") || "[]");
  } catch { return []; }
}

export function addRecentSearch(city: string) {
  const recent = getRecentSearches().filter(c => c.toLowerCase() !== city.toLowerCase());
  recent.unshift(city);
  localStorage.setItem("weather_recent", JSON.stringify(recent.slice(0, 5)));
}

export function toFahrenheit(c: number) {
  return Math.round(c * 9 / 5 + 32);
}
