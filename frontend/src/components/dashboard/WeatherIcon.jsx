import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from 'lucide-react';

const ICONS = {
  clear: { day: Sun, night: Moon },
  cloudy: { day: CloudSun, night: Cloud },
  fog: { day: CloudFog, night: CloudFog },
  rain: { day: CloudRain, night: CloudRain },
  snow: { day: Snowflake, night: Snowflake },
  storm: { day: CloudLightning, night: CloudLightning },
};

export default function WeatherIcon({ icon = 'cloudy', isDay = false, className = 'h-6 w-6' }) {
  const pair = ICONS[icon] || ICONS.cloudy;
  const Icon = isDay ? pair.day : pair.night;
  return <Icon className={className} aria-hidden="true" />;
}
