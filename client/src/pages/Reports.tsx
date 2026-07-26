import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import VillageHeader from "@/components/VillageHeader";
import Navigation from "@/components/Navigation";
import AnalyticsChart from "@/components/AnalyticsChart";
import YieldPredictionPanel from "@/components/YieldPredictionPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, Brain, Target } from "lucide-react";
import { AnalyticsEngine } from "@/lib/analytics";
import type { Asset, YieldLog } from "@shared/schema";

interface DashboardData {
  totalYield: string;
  totalEarnings: string;
  healthScore: number;
  assetCount: number;
}

export default function Reports() {
  const { user } = useAuth();

  const { data: assets } = useQuery<Asset[]>({
    queryKey: ["/api/assets"],
    queryFn: async () => {
      const response = await fetch(`/api/assets?userId=${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch assets");
      return response.json();
    },
    enabled: !!user?.id,
  });

  const { data: dashboardData } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard", user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/dashboard/${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch dashboard data");
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Fetch all yield logs for analytics
  const { data: allYieldLogs } = useQuery<YieldLog[]>({
    queryKey: ["/api/yield-logs/all", user?.id],
    queryFn: async () => {
      if (!assets) return [];
      const allLogs: YieldLog[] = [];
      
      for (const asset of assets) {
        const response = await fetch(`/api/assets/${asset.id}/yield-logs`);
        if (response.ok) {
          const logs = await response.json();
          allLogs.push(...logs);
        }
      }
      return allLogs;
    },
    enabled: !!assets && assets.length > 0,
  });

  // Generate analytics data
  const analyticsData = assets && allYieldLogs ? 
    AnalyticsEngine.calculateAnalytics(assets, allYieldLogs) : null;

  // Generate yield predictions
  const yieldPredictions = assets && allYieldLogs ? 
    assets.map(asset => AnalyticsEngine.predictYield(asset, allYieldLogs)) : [];

  // Mock historical data for charts
  const weeklyEarnings = [
    { day: "Mon", amount: 245 },
    { day: "Tue", amount: 312 },
    { day: "Wed", amount: 289 },
    { day: "Thu", amount: 356 },
    { day: "Fri", amount: 423 },
    { day: "Sat", amount: 387 },
    { day: "Sun", amount: 445 },
  ];

  const assetPerformance = [
    { name: "Bessie", yield: 24.5, earnings: 87, trend: "up" },
    { name: "Daisy", yield: 18.2, earnings: 65, trend: "down" },
    { name: "Molly", yield: 20.8, earnings: 74, trend: "up" },
    { name: "North Field", yield: 0, earnings: 0, trend: "growing" },
    { name: "South Field", yield: 0, earnings: 0, trend: "ready" },
  ];

  return (
    <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
      <VillageHeader 
        userName={user?.name || "Chief Farmer"}
        villageName={user?.village_name || "Greenhill Village"}
        assetCount={assets?.length || 0}
      />
      
      <Navigation currentPage="reports" />

      <main className="p-4 pb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medieval font-bold text-medieval-brown">
            <BarChart3 className="inline mr-2" size={20} />
            Village Analytics
          </h2>
          <Badge className="bg-medieval-gold text-white">
            <Calendar size={12} className="mr-1" />
            Today
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs">Analytics</TabsTrigger>
            <TabsTrigger value="predictions" className="text-xs">Predictions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <Card className="border-medieval-gold/30 bg-medieval-gold/10">
                <CardContent className="p-3 text-center">
                  <div className="flex items-center justify-center text-medieval-gold mb-2">
                    <DollarSign size={20} />
                  </div>
                  <div className="text-lg font-bold font-medieval text-medieval-brown">
                    ${dashboardData?.totalEarnings || "0"}
                  </div>
                  <div className="text-xs text-gray-600">Today's Earnings</div>
                </CardContent>
              </Card>
              <Card className="border-forest-green/30 bg-forest-green/10">
                <CardContent className="p-3 text-center">
                  <div className="flex items-center justify-center text-forest-green mb-2">
                    <TrendingUp size={20} />
                  </div>
                  <div className="text-lg font-bold font-medieval text-medieval-brown">
                    {dashboardData?.totalYield || "0"}L
                  </div>
                  <div className="text-xs text-gray-600">Total Yield</div>
                </CardContent>
              </Card>
            </div>

            {/* Weekly Earnings Chart */}
            <Card className="mb-6 border-medieval-chocolate/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-medieval-brown font-medieval">Weekly Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between h-24 space-x-1">
                  {weeklyEarnings.map((day, index) => (
                    <div key={day.day} className="flex flex-col items-center flex-1">
                      <div 
                        className="bg-medieval-gold rounded-t w-full"
                        style={{ height: `${(day.amount / 500) * 100}%` }}
                      />
                      <div className="text-xs text-gray-600 mt-1">{day.day}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Asset Performance */}
            <Card className="border-medieval-chocolate/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-medieval-brown font-medieval">Asset Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assetPerformance.map((asset) => (
                    <div key={asset.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center space-x-2">
                        <div className="text-sm font-medium text-medieval-brown">{asset.name}</div>
                        {asset.trend === "up" && <TrendingUp size={14} className="text-green-500" />}
                        {asset.trend === "down" && <TrendingDown size={14} className="text-red-500" />}
                        {asset.trend === "growing" && <div className="text-xs text-blue-500">Growing</div>}
                        {asset.trend === "ready" && <div className="text-xs text-purple-500">Ready</div>}
                      </div>
                      <div className="text-right">
                        {asset.yield > 0 ? (
                          <>
                            <div className="text-sm font-medium text-gray-900">{asset.yield}L</div>
                            <div className="text-xs text-gray-500">${asset.earnings}</div>
                          </>
                        ) : (
                          <div className="text-xs text-gray-500">Field crop</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Health Overview */}
            <Card className="mt-6 border-medieval-chocolate/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-medieval-brown font-medieval">Health Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold font-medieval text-forest-green">
                    {dashboardData?.healthScore || 0}%
                  </div>
                  <div className="text-sm text-gray-600">
                    Overall village health score
                  </div>
                </div>
                <div className="mt-3 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-forest-green h-2 rounded-full transition-all duration-300"
                    style={{ width: `${dashboardData?.healthScore || 0}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            {analyticsData ? (
              <div className="space-y-4">
                {/* Trend Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-3 text-center">
                      <div className="text-sm font-medium text-blue-800 mb-1">Yield Trend</div>
                      <div className="flex items-center justify-center space-x-1">
                        {analyticsData.yieldTrend > 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-500" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-500" />
                        )}
                        <span className="text-sm font-bold">
                          {analyticsData.yieldTrend > 0 ? '+' : ''}{analyticsData.yieldTrend.toFixed(1)}%
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-3 text-center">
                      <div className="text-sm font-medium text-green-800 mb-1">Earnings Trend</div>
                      <div className="flex items-center justify-center space-x-1">
                        {analyticsData.earningsTrend > 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-500" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-500" />
                        )}
                        <span className="text-sm font-bold">
                          {analyticsData.earningsTrend > 0 ? '+' : ''}{analyticsData.earningsTrend.toFixed(1)}%
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Best Performer */}
                <Card className="border-medieval-gold/30 bg-medieval-gold/10">
                  <CardContent className="p-3">
                    <div className="text-sm font-medium text-medieval-brown mb-2">Best Performer</div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-medieval-brown">
                        {analyticsData.bestPerformingAsset?.name || 'N/A'}
                      </span>
                      <Badge className="bg-medieval-gold text-white text-xs">
                        {analyticsData.bestPerformingAsset?.type || 'N/A'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Efficiency Scores */}
                <Card className="border-medieval-chocolate/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-medieval-brown font-medieval">Efficiency Scores</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analyticsData.assetEfficiency.map((asset) => (
                        <div key={asset.assetId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-2">
                            <div className="text-sm font-medium text-medieval-brown">{asset.assetName}</div>
                            {asset.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-500" />}
                            {asset.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-500" />}
                          </div>
                          <Badge className={`text-xs ${asset.efficiencyScore >= 80 ? 'bg-green-100 text-green-800' : asset.efficiencyScore >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                            {asset.efficiencyScore.toFixed(0)}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-gray-500 text-sm">Loading analytics...</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="predictions" className="space-y-4">
            {yieldPredictions.length > 0 ? (
              <div className="space-y-4">
                {yieldPredictions.map((prediction) => (
                  <Card key={prediction.assetId} className="border-blue-200">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-medieval-brown">{prediction.assetName}</h4>
                        <Badge className={`text-xs ${prediction.confidence >= 80 ? 'bg-green-100 text-green-800' : prediction.confidence >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                          {prediction.confidence}% confident
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <div className="bg-blue-50 p-2 rounded">
                          <div className="text-xs text-blue-600">Next Week</div>
                          <div className="text-sm font-bold text-blue-800">
                            {prediction.nextWeekPrediction.toFixed(1)}
                          </div>
                        </div>
                        <div className="bg-green-50 p-2 rounded">
                          <div className="text-xs text-green-600">Next Month</div>
                          <div className="text-sm font-bold text-green-800">
                            {prediction.nextMonthPrediction.toFixed(1)}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        {prediction.factors.slice(0, 2).map((factor, index) => (
                          <div key={index} className="text-xs text-gray-600 bg-gray-50 p-1 rounded">
                            • {factor}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Brain className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-gray-500 text-sm">Loading predictions...</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
