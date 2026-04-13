import { useState, useRef, useEffect } from "react";
import { Search, MapPin, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getRecentSearches } from "@/lib/weather";

interface Props {
  onSearch: (city: string) => void;
  onLocate: () => void;
}

export default function SearchBar({ onSearch, onLocate }: Props) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focused) setRecent(getRecentSearches());
  }, [focused]);

  const submit = () => {
    if (query.trim()) {
      onSearch(query.trim());
      setQuery("");
      setFocused(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="flex items-center gap-2 glass-card px-4 py-3 rounded-2xl">
        <Search className="w-5 h-5 text-foreground/50" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          onKeyDown={e => e.key === "Enter" && submit()}
          placeholder="Search city..."
          className="flex-1 bg-transparent outline-none text-foreground placeholder:text-foreground/40"
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-foreground/40 hover:text-foreground/70 transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
        <button onClick={onLocate} className="text-foreground/50 hover:text-foreground/80 transition-colors" title="Use my location">
          <MapPin className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {focused && recent.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 right-0 mt-2 glass-card rounded-xl overflow-hidden z-10"
          >
            {recent.map(city => (
              <button
                key={city}
                onMouseDown={() => onSearch(city)}
                className="w-full text-left px-4 py-2.5 text-sm text-foreground/80 hover:bg-foreground/5 transition-colors flex items-center gap-2"
              >
                <Search className="w-3.5 h-3.5 text-foreground/30" />
                {city}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
