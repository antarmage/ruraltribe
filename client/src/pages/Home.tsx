import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useAsset } from "@/contexts/AssetContext";
import { useWeather } from "@/contexts/WeatherContext";
import VillageHeader from "@/components/VillageHeader";
import Navigation from "@/components/Navigation";
import AssetTile from "@/components/AssetTile";
import AssetDetailModal from "@/components/AssetDetailModal";
import WeatherWidget from "@/components/WeatherWidget";
import LandLeaseMap from "@/components/LandLeaseMap";
import WorkerScheduling from "@/components/WorkerScheduling";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar, Cloud, AlertTriangle, Sprout, Thermometer } from "lucide-react";
import type { Asset } from "@shared/schema";

interface DashboardData {
  totalYield: string;
  totalEarnings: string;
  healthScore: number;
  assetCount: number;
}

export default function Home() {
  const { user } = useAuth();
  const { setSelectedAsset, setIsModalOpen } = useAsset();
  const { currentWeather, alerts, recommendations } = useWeather();

  const { data: assets, isLoading: assetsLoading } = useQuery<Asset[]>({
    queryKey: ["/api/assets"],
    queryFn: async () => {
      const response = await fetch(`/api/assets?userId=${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch assets");
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard", user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch dashboard data");
      return response.json();
    },
    enabled: !!user?.id,
  });

  const handleAssetClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsModalOpen(true);
  };

  if (assetsLoading || dashboardLoading) {
    return (
      <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-medieval-brown font-medieval">Loading village...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
      <VillageHeader 
        userName={user?.name || "Chief Farmer"}
        villageName={user?.village_name || "Greenhill Village"}
        assetCount={assets?.length || 0}
      />
      
      <Navigation currentPage="map" />

      <main className="p-4 pb-20">
        {/* Village Status Banner */}
        <div className="bg-gradient-to-r from-forest-green to-green-600 text-white p-3 rounded-lg mb-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm opacity-90">Today's Yield</div>
              <div className="text-lg font-bold">{dashboardData?.totalYield || "0"} L</div>
            </div>
            <div>
              <div className="text-sm opacity-90">Total Earnings</div>
              <div className="text-lg font-bold">${dashboardData?.totalEarnings || "0"}</div>
            </div>
            <div>
              <div className="text-sm opacity-90">Health Score</div>
              <div className="text-lg font-bold">{dashboardData?.healthScore || 0}%</div>
            </div>
          </div>
        </div>

        {/* Weather & Alerts */}
        <div className="space-y-3 mb-4">
          {/* Current Weather */}
          {currentWeather && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Thermometer className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="font-medium text-blue-900">{currentWeather.temperature}°C</div>
                      <div className="text-xs text-blue-700 capitalize">{currentWeather.description}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-blue-800">{currentWeather.humidity}% humidity</div>
                    <div className="text-xs text-blue-600">{currentWeather.windSpeed} m/s wind</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Weather Alerts */}
          {alerts.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">Weather Alert</span>
                </div>
                <div className="text-sm text-red-700">
                  {alerts[0].message}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Farming Recommendations */}
          {recommendations.length > 0 && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2 mb-2">
                  <Sprout className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">Farming Tip</span>
                </div>
                <div className="text-sm text-green-700">
                  {recommendations[0].reason}
                </div>
                <Badge className="mt-2 bg-green-100 text-green-800 text-xs">
                  {recommendations[0].action} {recommendations[0].cropType}
                </Badge>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Asset Grid */}
        <div className="space-y-4">
          <h2 className="text-lg font-medieval font-bold text-medieval-brown mb-3">
            <i className="fas fa-map mr-2"></i>Village Assets
          </h2>
          
          {assets && assets.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {assets.map((asset) => (
                <AssetTile
                  key={asset.id}
                  asset={asset}
                  onClick={() => handleAssetClick(asset)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="font-medieval">No assets in your village yet</p>
              <p className="text-sm mt-2">Add your first asset to get started!</p>
            </div>
          )}
        </div>

        {/* Dashboard Widgets */}
        <div className="mt-6 space-y-4">
          <WeatherWidget />
          <LandLeaseMap />
          <WorkerScheduling />
        </div>

        {/* Quick Actions */}
        <div className="mt-6">
          <h3 className="text-lg font-medieval font-bold text-medieval-brown mb-3">
            <i className="fas fa-bolt mr-2"></i>Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Button className="bg-medieval-gold hover:bg-medieval-gold/90 text-white p-3 rounded-lg font-medium flex items-center justify-center space-x-2">
              <Plus size={16} />
              <span>Add Asset</span>
            </Button>
            <Button 
              className="bg-forest-green hover:bg-forest-green/90 text-white p-3 rounded-lg font-medium flex items-center justify-center space-x-2"
              onClick={() => window.location.href = '/weather'}
            >
              <Cloud size={16} />
              <span>Weather</span>
            </Button>
          </div>
        </div>
      </main>

      <AssetDetailModal />
    </div>
  );
}
