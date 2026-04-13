import { motion } from "framer-motion";
import { Droplets, Wind, Thermometer } from "lucide-react";
import { WeatherData, toFahrenheit } from "@/lib/weather";

interface Props {
  data: WeatherData;
  useFahrenheit: boolean;
}

export default function WeatherCard({ data, useFahrenheit }: Props) {
  const temp = useFahrenheit ? toFahrenheit(data.temp) : data.temp;
  const feelsLike = useFahrenheit ? toFahrenheit(data.feels_like) : data.feels_like;
  const unit = useFahrenheit ? "°F" : "°C";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass-card rounded-3xl p-8 text-center"
    >
      <p className="text-foreground/60 text-sm font-medium tracking-wide uppercase">
        {data.city}, {data.country}
      </p>

      <img
        src={`https://openweathermap.org/img/wn/${data.icon}@4x.png`}
        alt={data.condition}
        className="w-32 h-32 mx-auto -my-2 drop-shadow-lg"
      />

      <p className="text-7xl font-light text-foreground tracking-tight">
        {temp}<span className="text-3xl text-foreground/50">{unit}</span>
      </p>

      <p className="text-foreground/70 text-lg mt-1 capitalize">{data.condition}</p>

      <div className="flex justify-center gap-6 mt-6 text-sm text-foreground/60">
        <div className="flex items-center gap-1.5">
          <Thermometer className="w-4 h-4" />
          Feels {feelsLike}{unit}
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets className="w-4 h-4" />
          {data.humidity}%
        </div>
        <div className="flex items-center gap-1.5">
          <Wind className="w-4 h-4" />
          {data.wind_speed} km/h
        </div>
      </div>
    </motion.div>
  );
}
