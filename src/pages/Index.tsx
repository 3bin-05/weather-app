import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloudSun, Loader2 } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import WeatherCard from "@/components/WeatherCard";
import ForecastCard from "@/components/ForecastCard";
import HourlyCard from "@/components/HourlyCard";
import UnitToggle from "@/components/UnitToggle";
import WeatherParticles from "@/components/WeatherParticles";
import {
  WeatherData, ForecastDay, HourlyForecast,
  fetchCurrentWeather, fetchForecast, fetchHourlyForecast, fetchWeatherByCoords,
  addRecentSearch, getWeatherGradient, isLightBackground,
} from "@/lib/weather";

export default function Index() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [hourly, setHourly] = useState<HourlyForecast[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useFahrenheit, setUseFahrenheit] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const bgGradient = weather ? getWeatherGradient(weather.condition, weather.icon) : undefined;
  const light = weather ? isLightBackground(weather.condition, weather.icon) : true;

  const search = async (city: string) => {
    setLoading(true);
    setError("");
    try {
      const [w, f, h] = await Promise.all([
        fetchCurrentWeather(city),
        fetchForecast(city),
        fetchHourlyForecast(city),
      ]);
      setWeather(w);
      setForecast(f);
      setHourly(h);
      addRecentSearch(w.city);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
      setWeather(null);
      setForecast([]);
      setHourly([]);
    } finally {
      setLoading(false);
    }
  };

  const locate = () => {
    if (!navigator.geolocation) return setError("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLoading(true);
        setError("");
        try {
          const w = await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
          const [f, h] = await Promise.all([fetchForecast(w.city), fetchHourlyForecast(w.city)]);
          setWeather(w);
          setForecast(f);
          setHourly(h);
          addRecentSearch(w.city);
        } catch { setError("Could not fetch weather for your location"); }
        finally { setLoading(false); }
      },
      () => setError("Location access denied"),
    );
  };

  return (
    <motion.div
      animate={{ background: bgGradient }}
      transition={{ duration: 1.2, ease: "easeInOut" }}
      className={`weather-bg relative min-h-screen flex flex-col items-center px-4 py-10 sm:py-16 transition-colors duration-700 ${!light ? "dark-weather" : ""}`}
    >
      {weather && (
        <WeatherParticles condition={weather.condition} isNight={weather.icon.endsWith("n")} />
      )}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 flex items-center gap-3 mb-2">
        <CloudSun className="w-8 h-8 opacity-70" />
        <h1 className="text-2xl font-semibold tracking-tight opacity-90">Weather</h1>
      </motion.div>

      <p className="relative z-10 opacity-40 text-sm mb-8">
        {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · {now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
      </p>

      <div className="relative z-10 w-full max-w-md flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <SearchBar onSearch={search} onLocate={locate} />
          </div>
          <UnitToggle useFahrenheit={useFahrenheit} onToggle={() => setUseFahrenheit(p => !p)} />
        </div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loader" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin opacity-30" />
            </motion.div>
          )}

          {error && !loading && (
            <motion.div key="error" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-card rounded-2xl p-6 text-center">
              <p className="text-destructive font-medium">{error}</p>
              <p className="opacity-40 text-sm mt-1">Try searching for another city.</p>
            </motion.div>
          )}

          {weather && !loading && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-5">
              <WeatherCard data={weather} useFahrenheit={useFahrenheit} />
              {hourly.length > 0 && <HourlyCard hourly={hourly} useFahrenheit={useFahrenheit} />}
              {forecast.length > 0 && <ForecastCard forecast={forecast} useFahrenheit={useFahrenheit} />}
            </motion.div>
          )}
        </AnimatePresence>

        {!weather && !loading && !error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center opacity-30 text-sm py-16">
            Search a city or use your location to get started.
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
