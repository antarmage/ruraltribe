import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { WeatherService, type WeatherData, type WeatherForecast, type CropRecommendation, type WeatherAlert } from "@/lib/weather";
import { useNotifications } from "./NotificationContext";

interface WeatherContextType {
  currentWeather: WeatherData | null;
  forecast: WeatherForecast[];
  recommendations: CropRecommendation[];
  alerts: WeatherAlert[];
  loading: boolean;
  lastUpdated: Date | null;
  refreshWeather: () => Promise<void>;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const { addNotification } = useNotifications();

  // Default coordinates (can be made configurable per user)
  const defaultLat = 40.7128; // New York
  const defaultLon = -74.0060;

  const refreshWeather = useCallback(async () => {
    setLoading(true);
    try {
      const [weather, forecastData, weatherAlerts] = await Promise.all([
        WeatherService.getCurrentWeather(defaultLat, defaultLon),
        WeatherService.getForecast(defaultLat, defaultLon),
        WeatherService.getWeatherAlerts(defaultLat, defaultLon),
      ]);

      setCurrentWeather(weather);
      setForecast(forecastData);
      setAlerts(weatherAlerts);
      
      if (weather && forecastData.length > 0) {
        const cropRecs = WeatherService.generateCropRecommendations(weather, forecastData);
        setRecommendations(cropRecs);
      }
      
      setLastUpdated(new Date());

      // Send notifications for new weather alerts
      weatherAlerts.forEach(alert => {
        if (alert.severity === 'high' || alert.severity === 'extreme') {
          addNotification({
            type: 'info',
            title: alert.title,
            message: alert.message,
            priority: alert.severity === 'extreme' ? 'critical' : 'high',
          });
        }
      });

      // Send notifications for urgent crop recommendations
      cropRecs.forEach(rec => {
        if (rec.urgency === 'high') {
          addNotification({
            type: 'info',
            title: `Crop Action Required: ${rec.cropType}`,
            message: `${rec.reason} - ${rec.timeWindow}`,
            priority: 'medium',
          });
        }
      });

    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    refreshWeather();
    
    // Refresh every 30 minutes
    const interval = setInterval(refreshWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refreshWeather]);

  return (
    <WeatherContext.Provider value={{
      currentWeather,
      forecast,
      recommendations,
      alerts,
      loading,
      lastUpdated,
      refreshWeather,
    }}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);
  if (context === undefined) {
    throw new Error("useWeather must be used within a WeatherProvider");
  }
  return context;
}