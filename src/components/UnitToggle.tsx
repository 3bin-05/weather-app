import { motion } from "framer-motion";

interface Props {
  useFahrenheit: boolean;
  onToggle: () => void;
}

export default function UnitToggle({ useFahrenheit, onToggle }: Props) {
  return (
    <button onClick={onToggle} className="glass-card rounded-full px-1 py-1 flex items-center gap-0.5 text-xs font-medium">
      <span className={`px-2.5 py-1 rounded-full transition-all ${!useFahrenheit ? "bg-foreground/10 text-foreground" : "text-foreground/40"}`}>°C</span>
      <span className={`px-2.5 py-1 rounded-full transition-all ${useFahrenheit ? "bg-foreground/10 text-foreground" : "text-foreground/40"}`}>°F</span>
    </button>
  );
}
