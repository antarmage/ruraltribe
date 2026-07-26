export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  pressure: number;
  uvIndex: number;
  description: string;
  icon: string;
  location: string;
  timestamp: Date;
}

export interface WeatherForecast {
  date: string;
  temperature: {
    min: number;
    max: number;
  };
  humidity: number;
  precipitation: number;
  precipitationChance: number;
  windSpeed: number;
  description: string;
  icon: string;
  farmingAdvice: string;
}

export interface CropRecommendation {
  cropType: string;
  action: 'plant' | 'harvest' | 'water' | 'fertilize' | 'protect' | 'wait';
  reason: string;
  urgency: 'low' | 'medium' | 'high';
  timeWindow: string;
}

export interface WeatherAlert {
  id: string;
  type: 'frost' | 'drought' | 'heavy_rain' | 'hail' | 'wind' | 'heat';
  severity: 'low' | 'medium' | 'high' | 'extreme';
  title: string;
  message: string;
  startTime: Date;
  endTime: Date;
  recommendations: string[];
}

export class WeatherService {
  private static readonly API_KEY = import.meta.env.VITE_WEATHER_API_KEY || '';
  private static readonly BASE_URL = 'https://api.openweathermap.org/data/2.5';

  static async getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric`
      );
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        temperature: Math.round(data.main.temp),
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        precipitation: data.rain?.['1h'] || 0,
        pressure: data.main.pressure,
        uvIndex: 0, // Would need separate UV API call
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        location: data.name,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('Error fetching weather data:', error);
      // Return mock data for development
      return this.getMockWeatherData();
    }
  }

  static async getForecast(lat: number, lon: number): Promise<WeatherForecast[]> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric`
      );
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      
      return data.list.slice(0, 5).map((item: any) => ({
        date: new Date(item.dt * 1000).toLocaleDateString(),
        temperature: {
          min: Math.round(item.main.temp_min),
          max: Math.round(item.main.temp_max),
        },
        humidity: item.main.humidity,
        precipitation: item.rain?.['3h'] || 0,
        precipitationChance: item.pop * 100,
        windSpeed: item.wind.speed,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
        farmingAdvice: this.generateFarmingAdvice(item),
      }));
    } catch (error) {
      console.error('Error fetching weather forecast:', error);
      return this.getMockForecast();
    }
  }

  static async getWeatherAlerts(lat: number, lon: number): Promise<WeatherAlert[]> {
    // In production, this would fetch from weather alerts API
    const alerts: WeatherAlert[] = [];
    
    try {
      const currentWeather = await this.getCurrentWeather(lat, lon);
      
      // Generate alerts based on weather conditions
      if (currentWeather.temperature < 2) {
        alerts.push({
          id: 'frost-warning',
          type: 'frost',
          severity: 'high',
          title: 'Frost Warning',
          message: 'Temperatures dropping below freezing. Protect sensitive crops.',
          startTime: new Date(),
          endTime: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours
          recommendations: [
            'Cover sensitive plants with frost cloth',
            'Move potted plants indoors',
            'Water plants before sunset to retain heat',
          ],
        });
      }

      if (currentWeather.windSpeed > 15) {
        alerts.push({
          id: 'wind-warning',
          type: 'wind',
          severity: 'medium',
          title: 'High Wind Warning',
          message: 'Strong winds may damage crops and structures.',
          startTime: new Date(),
          endTime: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hours
          recommendations: [
            'Secure loose equipment and covers',
            'Stake tall plants and young trees',
            'Avoid spraying treatments',
          ],
        });
      }

      if (currentWeather.precipitation > 20) {
        alerts.push({
          id: 'heavy-rain-warning',
          type: 'heavy_rain',
          severity: 'medium',
          title: 'Heavy Rain Warning',
          message: 'Heavy rainfall may cause flooding and soil erosion.',
          startTime: new Date(),
          endTime: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours
          recommendations: [
            'Ensure proper drainage around crops',
            'Avoid working in muddy fields',
            'Check for waterlogged areas',
          ],
        });
      }

      return alerts;
    } catch (error) {
      console.error('Error generating weather alerts:', error);
      return [];
    }
  }

  static generateCropRecommendations(weather: WeatherData, forecast: WeatherForecast[]): CropRecommendation[] {
    const recommendations: CropRecommendation[] = [];

    // Temperature-based recommendations
    if (weather.temperature >= 15 && weather.temperature <= 25) {
      recommendations.push({
        cropType: 'vegetables',
        action: 'plant',
        reason: 'Ideal temperature range for most vegetables',
        urgency: 'medium',
        timeWindow: 'next 3 days',
      });
    }

    // Precipitation-based recommendations
    if (weather.precipitation < 2 && weather.humidity < 60) {
      recommendations.push({
        cropType: 'all crops',
        action: 'water',
        reason: 'Low precipitation and humidity indicate dry conditions',
        urgency: 'high',
        timeWindow: 'today',
      });
    }

    // Forecast-based recommendations
    const upcomingRain = forecast.some(day => day.precipitationChance > 70);
    if (upcomingRain && weather.precipitation < 5) {
      recommendations.push({
        cropType: 'grains',
        action: 'harvest',
        reason: 'Heavy rain expected - harvest before conditions worsen',
        urgency: 'high',
        timeWindow: 'next 1-2 days',
      });
    }

    // Wind-based recommendations
    if (weather.windSpeed > 10) {
      recommendations.push({
        cropType: 'tall crops',
        action: 'protect',
        reason: 'Strong winds may damage tall or young plants',
        urgency: 'medium',
        timeWindow: 'today',
      });
    }

    // Seasonal recommendations
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) { // Spring
      recommendations.push({
        cropType: 'spring crops',
        action: 'plant',
        reason: 'Spring planting season with favorable conditions',
        urgency: 'medium',
        timeWindow: 'next 2 weeks',
      });
    }

    return recommendations;
  }

  private static generateFarmingAdvice(weatherData: any): string {
    const temp = weatherData.main.temp;
    const humidity = weatherData.main.humidity;
    const precipitation = weatherData.rain?.['3h'] || 0;

    if (temp < 5) {
      return 'Protect crops from frost. Consider covering sensitive plants.';
    } else if (temp > 30) {
      return 'High heat stress. Ensure adequate irrigation and shade.';
    } else if (precipitation > 10) {
      return 'Heavy rain expected. Check drainage and avoid field work.';
    } else if (humidity < 40) {
      return 'Low humidity. Monitor soil moisture and consider irrigation.';
    } else {
      return 'Good conditions for most farming activities.';
    }
  }

  private static getMockWeatherData(): WeatherData {
    return {
      temperature: 22,
      humidity: 65,
      windSpeed: 8,
      precipitation: 0,
      pressure: 1013,
      uvIndex: 6,
      description: 'partly cloudy',
      icon: '02d',
      location: 'Farm Location',
      timestamp: new Date(),
    };
  }

  private static getMockForecast(): WeatherForecast[] {
    return [
      {
        date: new Date().toLocaleDateString(),
        temperature: { min: 18, max: 24 },
        humidity: 65,
        precipitation: 0,
        precipitationChance: 10,
        windSpeed: 8,
        description: 'partly cloudy',
        icon: '02d',
        farmingAdvice: 'Good conditions for most farming activities.',
      },
      {
        date: new Date(Date.now() + 86400000).toLocaleDateString(),
        temperature: { min: 16, max: 22 },
        humidity: 70,
        precipitation: 2,
        precipitationChance: 40,
        windSpeed: 12,
        description: 'light rain',
        icon: '10d',
        farmingAdvice: 'Light rain expected. Good for recently planted crops.',
      },
      {
        date: new Date(Date.now() + 172800000).toLocaleDateString(),
        temperature: { min: 20, max: 26 },
        humidity: 55,
        precipitation: 0,
        precipitationChance: 5,
        windSpeed: 6,
        description: 'sunny',
        icon: '01d',
        farmingAdvice: 'Excellent conditions for planting and harvesting.',
      },
    ];
  }
}