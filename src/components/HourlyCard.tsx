import { motion } from "framer-motion";
import { HourlyForecast, toFahrenheit } from "@/lib/weather";

interface Props {
  hourly: HourlyForecast[];
  useFahrenheit: boolean;
}

export default function HourlyCard({ hourly, useFahrenheit }: Props) {
  const unit = useFahrenheit ? "°F" : "°C";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="glass-card rounded-3xl p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-4">Next Hours</p>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {hourly.map((h, i) => {
          const temp = useFahrenheit ? toFahrenheit(h.temp) : h.temp;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.04 }}
              className="flex flex-col items-center gap-1 min-w-[60px]"
            >
              <span className="text-xs text-foreground/50">{h.time}</span>
              <img
                src={`https://openweathermap.org/img/wn/${h.icon}@2x.png`}
                alt={h.condition}
                className="w-10 h-10"
              />
              <span className="text-sm font-medium text-foreground/80">{temp}{unit}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
