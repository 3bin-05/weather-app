import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  drift: number;
  angle: number;
}

function createParticles(count: number): Particle[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 2 + Math.random() * 4,
    speed: 0.3 + Math.random() * 0.7,
    opacity: 0.2 + Math.random() * 0.5,
    drift: (Math.random() - 0.5) * 0.3,
    angle: Math.random() * Math.PI * 2,
  }));
}

type WeatherType = "rain" | "snow" | "cloud" | "clear" | "thunder" | "mist" | "default";

function getWeatherType(condition: string): WeatherType {
  const c = condition.toLowerCase();
  if (c.includes("thunder")) return "thunder";
  if (c.includes("rain") || c.includes("drizzle")) return "rain";
  if (c.includes("snow")) return "snow";
  if (c.includes("cloud")) return "cloud";
  if (c.includes("clear")) return "clear";
  if (c.includes("mist") || c.includes("fog") || c.includes("haze")) return "mist";
  return "default";
}

interface Props {
  condition: string;
  isNight: boolean;
}

export default function WeatherParticles({ condition, isNight }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number>(0);
  const weatherType = getWeatherType(condition);

  useEffect(() => {
    const count = weatherType === "rain" ? 120 : weatherType === "snow" ? 80 : weatherType === "clear" ? 25 : 40;
    particlesRef.current = createParticles(count);
  }, [weatherType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;
      const baseColor = isNight ? "200, 220, 255" : "255, 255, 255";

      for (const p of particles) {
        const px = (p.x / 100) * w;
        const py = (p.y / 100) * h;

        ctx.globalAlpha = p.opacity;

        if (weatherType === "rain") {
          ctx.strokeStyle = `rgba(${baseColor}, ${p.opacity})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 1, py + p.size * 3);
          ctx.stroke();
          p.y += p.speed * 1.8;
          p.x += 0.15;
        } else if (weatherType === "thunder") {
          ctx.strokeStyle = `rgba(${baseColor}, ${p.opacity})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 1.5, py + p.size * 4);
          ctx.stroke();
          p.y += p.speed * 2.2;
          p.x += 0.2;
          // occasional flash
          if (Math.random() < 0.0005) {
            ctx.globalAlpha = 0.03;
            ctx.fillStyle = `rgba(255, 255, 255, 1)`;
            ctx.fillRect(0, 0, w, h);
          }
        } else if (weatherType === "snow") {
          ctx.fillStyle = `rgba(${baseColor}, ${p.opacity})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
          p.y += p.speed * 0.4;
          p.x += Math.sin(p.angle) * 0.15;
          p.angle += 0.01;
        } else if (weatherType === "cloud") {
          ctx.fillStyle = `rgba(${baseColor}, ${p.opacity * 0.3})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 3, 0, Math.PI * 2);
          ctx.fill();
          p.x += p.drift * 0.2;
          p.y += Math.sin(p.angle) * 0.02;
          p.angle += 0.005;
        } else if (weatherType === "mist") {
          ctx.fillStyle = `rgba(${baseColor}, ${p.opacity * 0.15})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 6, 0, Math.PI * 2);
          ctx.fill();
          p.x += p.drift * 0.1;
          p.angle += 0.003;
          p.opacity = 0.1 + Math.sin(p.angle) * 0.1;
        } else if (weatherType === "clear") {
          // gentle sparkles
          const sparkle = Math.sin(p.angle) * 0.5 + 0.5;
          ctx.fillStyle = isNight
            ? `rgba(255, 255, 240, ${sparkle * p.opacity * 0.6})`
            : `rgba(255, 255, 200, ${sparkle * p.opacity * 0.4})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
          p.angle += 0.02 + Math.random() * 0.01;
        }

        // wrap around
        if (p.y > 105) { p.y = -5; p.x = Math.random() * 100; }
        if (p.x > 105) p.x = -5;
        if (p.x < -5) p.x = 105;
      }

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [weatherType, isNight]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
