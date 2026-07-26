import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Minus, Target, AlertCircle } from "lucide-react";
import type { AnalyticsData, AssetEfficiency, MonthlyProjection } from "@/lib/analytics";

interface AnalyticsChartProps {
  analytics: AnalyticsData;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'];

export default function AnalyticsChart({ analytics }: AnalyticsChartProps) {
  const getTrendIcon = (trend: number) => {
    if (trend > 5) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (trend < -5) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getTrendColor = (trend: number) => {
    if (trend > 5) return "text-green-600";
    if (trend < -5) return "text-red-600";
    return "text-gray-600";
  };

  const getEfficiencyColor = (score: number) => {
    if (score >= 85) return "bg-green-100 text-green-800";
    if (score >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getEfficiencyTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="w-3 h-3 text-green-500" />;
    if (trend === 'down') return <TrendingDown className="w-3 h-3 text-red-500" />;
    return <Minus className="w-3 h-3 text-gray-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Yield</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-medieval-brown">{analytics.totalYield.toFixed(1)}</span>
              <div className="flex items-center space-x-1">
                {getTrendIcon(analytics.yieldTrend)}
                <span className={`text-xs font-medium ${getTrendColor(analytics.yieldTrend)}`}>
                  {analytics.yieldTrend > 0 ? '+' : ''}{analytics.yieldTrend.toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-medieval-brown">${analytics.totalEarnings.toFixed(0)}</span>
              <div className="flex items-center space-x-1">
                {getTrendIcon(analytics.earningsTrend)}
                <span className={`text-xs font-medium ${getTrendColor(analytics.earningsTrend)}`}>
                  {analytics.earningsTrend > 0 ? '+' : ''}{analytics.earningsTrend.toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Average Yield</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-medieval-brown">{analytics.averageYield.toFixed(1)}</span>
              <Target className="w-5 h-5 text-medieval-gold" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Best Performer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-medieval-brown truncate">
                {analytics.bestPerformingAsset?.name || 'N/A'}
              </span>
              <Badge className="bg-medieval-gold text-medieval-brown">
                {analytics.bestPerformingAsset?.type || 'N/A'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projections Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medieval text-medieval-brown">Monthly Projections</CardTitle>
          <CardDescription>Predicted yield and earnings for the next 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.monthlyProjections}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="month" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#f7f3e9',
                  border: '1px solid #d4af37',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="projectedYield" 
                stroke="#d4af37" 
                strokeWidth={2}
                name="Projected Yield"
              />
              <Line 
                type="monotone" 
                dataKey="projectedEarnings" 
                stroke="#8b4513" 
                strokeWidth={2}
                name="Projected Earnings"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Asset Efficiency */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medieval text-medieval-brown">Asset Efficiency</CardTitle>
          <CardDescription>Performance analysis of your village assets</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.assetEfficiency.map((asset) => (
              <div key={asset.assetId} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div>
                    <h4 className="font-medium text-medieval-brown">{asset.assetName}</h4>
                    <p className="text-sm text-gray-600">
                      {asset.yieldPerDay.toFixed(1)} yield/day • ${asset.earningsPerDay.toFixed(1)}/day
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getEfficiencyTrendIcon(asset.trend)}
                  <Badge className={getEfficiencyColor(asset.efficiencyScore)}>
                    {asset.efficiencyScore.toFixed(0)}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Seasonal Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medieval text-medieval-brown">Seasonal Performance</CardTitle>
          <CardDescription>Historical performance by season</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics.seasonalTrends}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="season" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#f7f3e9',
                  border: '1px solid #d4af37',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="averageYield" fill="#d4af37" name="Average Yield" />
              <Bar dataKey="averageEarnings" fill="#8b4513" name="Average Earnings" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Confidence Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medieval text-medieval-brown">Prediction Confidence</CardTitle>
          <CardDescription>How confident we are in our monthly projections</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {analytics.monthlyProjections.map((projection, index) => (
              <div key={projection.month} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="font-medium text-medieval-brown">{projection.month}</span>
                <div className="flex items-center space-x-2">
                  {projection.confidence < 70 && <AlertCircle className="w-4 h-4 text-orange-500" />}
                  <Badge variant={projection.confidence >= 80 ? 'default' : 'secondary'}>
                    {projection.confidence}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}