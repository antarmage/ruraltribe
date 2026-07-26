import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Thermometer, 
  Droplets, 
  Eye, 
  AlertTriangle,
  Sprout,
  Clock,
  MapPin,
  RefreshCw
} from "lucide-react";
import { WeatherService, type WeatherData, type WeatherForecast, type CropRecommendation, type WeatherAlert } from "@/lib/weather";

interface WeatherWidgetProps {
  className?: string;
}

export default function WeatherWidget({ className }: WeatherWidgetProps) {
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Default coordinates (can be made configurable)
  const defaultLat = 40.7128; // New York
  const defaultLon = -74.0060;

  const fetchWeatherData = async () => {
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
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
    
    // Refresh every 30 minutes
    const interval = setInterval(fetchWeatherData, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getWeatherIcon = (description: string, temp: number) => {
    if (description.includes('rain')) return <CloudRain className="w-8 h-8 text-blue-500" />;
    if (description.includes('cloud')) return <Cloud className="w-8 h-8 text-gray-500" />;
    if (temp > 25) return <Sun className="w-8 h-8 text-yellow-500" />;
    return <Sun className="w-8 h-8 text-orange-500" />;
  };

  const getRecommendationIcon = (action: string) => {
    switch (action) {
      case 'plant': return <Sprout className="w-4 h-4 text-green-500" />;
      case 'harvest': return <Sprout className="w-4 h-4 text-orange-500" />;
      case 'water': return <Droplets className="w-4 h-4 text-blue-500" />;
      case 'protect': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'extreme': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      default: return 'bg-blue-500 text-white';
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8">
          <RefreshCw className="w-8 h-8 mx-auto mb-3 text-gray-300 animate-spin" />
          <p className="text-gray-500">Loading weather data...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medieval text-medieval-brown flex items-center">
            <Cloud className="w-5 h-5 mr-2" />
            Weather & Farming
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchWeatherData}
            className="text-medieval-gold hover:text-medieval-brown"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex items-center text-xs text-gray-500">
          <MapPin className="w-3 h-3 mr-1" />
          {currentWeather?.location || 'Farm Location'}
          <span className="mx-2">•</span>
          <Clock className="w-3 h-3 mr-1" />
          Updated {lastUpdated.toLocaleTimeString()}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs defaultValue="current" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="current" className="text-xs">Now</TabsTrigger>
            <TabsTrigger value="forecast" className="text-xs">Forecast</TabsTrigger>
            <TabsTrigger value="recommendations" className="text-xs">Tips</TabsTrigger>
            <TabsTrigger value="alerts" className="text-xs">
              Alerts
              {alerts.length > 0 && (
                <Badge className="ml-1 bg-red-500 text-white text-xs">
                  {alerts.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-3">
            {currentWeather && (
              <>
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getWeatherIcon(currentWeather.description, currentWeather.temperature)}
                    <div>
                      <div className="text-2xl font-bold text-medieval-brown">
                        {currentWeather.temperature}°C
                      </div>
                      <div className="text-sm text-gray-600 capitalize">
                        {currentWeather.description}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-lg border">
                    <div className="flex items-center text-blue-600 mb-1">
                      <Droplets className="w-4 h-4 mr-1" />
                      <span className="text-xs font-medium">Humidity</span>
                    </div>
                    <div className="text-lg font-bold text-medieval-brown">
                      {currentWeather.humidity}%
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-lg border">
                    <div className="flex items-center text-gray-600 mb-1">
                      <Wind className="w-4 h-4 mr-1" />
                      <span className="text-xs font-medium">Wind</span>
                    </div>
                    <div className="text-lg font-bold text-medieval-brown">
                      {currentWeather.windSpeed} m/s
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-xs font-medium text-green-800 mb-1">
                    Farming Conditions
                  </div>
                  <div className="text-sm text-green-700">
                    {currentWeather.temperature >= 15 && currentWeather.temperature <= 25
                      ? 'Excellent conditions for most crops'
                      : currentWeather.temperature < 10
                      ? 'Cool conditions - protect sensitive plants'
                      : 'Hot conditions - ensure adequate irrigation'}
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="forecast" className="space-y-3">
            {forecast.map((day, index) => (
              <div key={index} className="bg-white p-3 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-medieval-brown">
                    {day.date}
                  </div>
                  <div className="text-sm text-gray-600 capitalize">
                    {day.description}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-medieval-brown">
                    {day.temperature.max}°/{day.temperature.min}°
                  </div>
                  <div className="text-xs text-blue-600">
                    {day.precipitationChance}% rain
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                  {day.farmingAdvice}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-3">
            {recommendations.length > 0 ? (
              recommendations.map((rec, index) => (
                <div key={index} className="bg-white p-3 rounded-lg border">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getRecommendationIcon(rec.action)}
                      <div>
                        <div className="text-sm font-medium text-medieval-brown capitalize">
                          {rec.action} {rec.cropType}
                        </div>
                        <div className="text-xs text-gray-600">
                          {rec.timeWindow}
                        </div>
                      </div>
                    </div>
                    <Badge className={`text-xs ${getUrgencyColor(rec.urgency)}`}>
                      {rec.urgency}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                    {rec.reason}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                <Sprout className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No specific recommendations at this time</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="alerts" className="space-y-3">
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <div key={alert.id} className="bg-white rounded-lg border border-red-200">
                  <div className={`p-3 rounded-t-lg ${getAlertColor(alert.severity)}`}>
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4" />
                      <div className="text-sm font-medium">{alert.title}</div>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-sm text-gray-700 mb-3">
                      {alert.message}
                    </div>
                    <div className="space-y-1">
                      {alert.recommendations.map((rec, index) => (
                        <div key={index} className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                          • {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                <Eye className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No weather alerts at this time</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}