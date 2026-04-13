import { motion } from "framer-motion";
import { ForecastDay, toFahrenheit } from "@/lib/weather";

interface Props {
  forecast: ForecastDay[];
  useFahrenheit: boolean;
}

export default function ForecastCard({ forecast, useFahrenheit }: Props) {
  const unit = useFahrenheit ? "°F" : "°C";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="glass-card rounded-3xl p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-4">5-Day Forecast</p>
      <div className="divide-y divide-foreground/5">
        {forecast.map((day, i) => {
          const min = useFahrenheit ? toFahrenheit(day.temp_min) : day.temp_min;
          const max = useFahrenheit ? toFahrenheit(day.temp_max) : day.temp_max;
          return (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="flex items-center justify-between py-3"
            >
              <span className="text-sm text-foreground/70 w-28">{day.date}</span>
              <img
                src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                alt={day.condition}
                className="w-10 h-10"
              />
              <span className="text-sm text-foreground/50 w-20 text-right">
                {min}{unit} / <span className="text-foreground/80">{max}{unit}</span>
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
