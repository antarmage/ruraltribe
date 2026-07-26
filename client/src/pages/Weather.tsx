import { useAuth } from "@/contexts/AuthContext";
import { useWeather } from "@/contexts/WeatherContext";
import VillageHeader from "@/components/VillageHeader";
import Navigation from "@/components/Navigation";
import WeatherWidget from "@/components/WeatherWidget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Thermometer, 
  Droplets, 
  AlertTriangle,
  Sprout,
  Clock,
  MapPin,
  RefreshCw,
  Calendar,
  Target
} from "lucide-react";

export default function Weather() {
  const { user } = useAuth();
  const { 
    currentWeather, 
    forecast, 
    recommendations, 
    alerts, 
    loading, 
    lastUpdated,
    refreshWeather 
  } = useWeather();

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
      <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen">
        <VillageHeader 
          userName={user?.name || "Chief Farmer"}
          villageName={user?.village_name || "Greenhill Village"}
          assetCount={0}
        />
        <Navigation currentPage="weather" />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 mx-auto mb-3 text-gray-300 animate-spin" />
            <p className="text-gray-500">Loading weather data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
      <VillageHeader 
        userName={user?.name || "Chief Farmer"}
        villageName={user?.village_name || "Greenhill Village"}
        assetCount={0}
      />
      
      <Navigation currentPage="weather" />

      <main className="p-4 pb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medieval font-bold text-medieval-brown">
            <Cloud className="inline mr-2" size={20} />
            Weather & Farming
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={refreshWeather}
            className="text-medieval-gold hover:text-medieval-brown"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Current Weather */}
          {currentWeather && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-blue-900">Current Weather</CardTitle>
                  <div className="flex items-center text-xs text-blue-600">
                    <MapPin className="w-3 h-3 mr-1" />
                    {currentWeather.location}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getWeatherIcon(currentWeather.description, currentWeather.temperature)}
                    <div>
                      <div className="text-3xl font-bold text-blue-900">
                        {currentWeather.temperature}°C
                      </div>
                      <div className="text-sm text-blue-700 capitalize">
                        {currentWeather.description}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-lg">
                    <div className="flex items-center text-blue-600 mb-1">
                      <Droplets className="w-4 h-4 mr-1" />
                      <span className="text-sm font-medium">Humidity</span>
                    </div>
                    <div className="text-lg font-bold text-blue-900">
                      {currentWeather.humidity}%
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-lg">
                    <div className="flex items-center text-blue-600 mb-1">
                      <Wind className="w-4 h-4 mr-1" />
                      <span className="text-sm font-medium">Wind</span>
                    </div>
                    <div className="text-lg font-bold text-blue-900">
                      {currentWeather.windSpeed} m/s
                    </div>
                  </div>
                </div>

                <div className="mt-4 bg-green-50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-green-800 mb-1">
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
              </CardContent>
            </Card>
          )}

          {/* Weather Alerts */}
          {alerts.length > 0 && (
            <Card className="border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-red-900 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Weather Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {alerts.map((alert) => (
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
                ))}
              </CardContent>
            </Card>
          )}

          {/* Forecast */}
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-gray-900 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                3-Day Forecast
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {forecast.map((day, index) => (
                <div key={index} className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-gray-900">
                      {day.date}
                    </div>
                    <div className="text-sm text-gray-600 capitalize">
                      {day.description}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-lg font-bold text-gray-900">
                      {day.temperature.max}°/{day.temperature.min}°
                    </div>
                    <div className="text-sm text-blue-600">
                      {day.precipitationChance}% rain
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-600 bg-white p-2 rounded">
                    {day.farmingAdvice}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Farming Recommendations */}
          <Card className="border-green-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-green-900 flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Farming Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendations.length > 0 ? (
                <div className="space-y-3">
                  {recommendations.map((rec, index) => (
                    <div key={index} className="bg-green-50 p-3 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getRecommendationIcon(rec.action)}
                          <div>
                            <div className="text-sm font-medium text-green-900 capitalize">
                              {rec.action} {rec.cropType}
                            </div>
                            <div className="text-xs text-green-700">
                              {rec.timeWindow}
                            </div>
                          </div>
                        </div>
                        <Badge className={`text-xs ${getUrgencyColor(rec.urgency)}`}>
                          {rec.urgency}
                        </Badge>
                      </div>
                      <div className="text-sm text-green-800 bg-white p-2 rounded">
                        {rec.reason}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <Sprout className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No specific recommendations at this time</p>
                  <p className="text-xs mt-1">Weather conditions are suitable for normal farming activities</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 text-center text-xs text-gray-500">
          <div className="flex items-center justify-center space-x-2">
            <Clock className="w-3 h-3" />
            <span>Last updated: {lastUpdated?.toLocaleTimeString()}</span>
          </div>
        </div>
      </main>
    </div>
  );
}