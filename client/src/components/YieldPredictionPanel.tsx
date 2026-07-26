import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Target } from "lucide-react";
import type { YieldPrediction } from "@/lib/analytics";

interface YieldPredictionPanelProps {
  predictions: YieldPrediction[];
}

export default function YieldPredictionPanel({ predictions }: YieldPredictionPanelProps) {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-green-600";
    if (confidence >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 80) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (confidence >= 60) return <Target className="w-4 h-4 text-yellow-500" />;
    return <AlertTriangle className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-xl font-medieval text-medieval-brown mb-2">Yield Predictions</h2>
        <p className="text-sm text-gray-600">AI-powered forecasts for your village assets</p>
      </div>

      {predictions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Target className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500">No predictions available</p>
            <p className="text-xs text-gray-400 mt-1">Need more data to generate forecasts</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {predictions.map((prediction) => (
            <Card key={prediction.assetId} className="border-l-4 border-l-medieval-gold">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medieval text-medieval-brown">
                    {prediction.assetName}
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    {getConfidenceIcon(prediction.confidence)}
                    <span className={`text-sm font-medium ${getConfidenceColor(prediction.confidence)}`}>
                      {prediction.confidence}% confident
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Predictions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-blue-900">Next Week</span>
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold text-blue-800">
                      {prediction.nextWeekPrediction.toFixed(1)}
                    </p>
                    <p className="text-xs text-blue-600">Expected yield</p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-green-900">Next Month</span>
                      <Target className="w-4 h-4 text-green-600" />
                    </div>
                    <p className="text-2xl font-bold text-green-800">
                      {prediction.nextMonthPrediction.toFixed(1)}
                    </p>
                    <p className="text-xs text-green-600">Expected yield</p>
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Prediction Confidence</span>
                    <span className="text-sm text-gray-600">{prediction.confidence}%</span>
                  </div>
                  <Progress value={prediction.confidence} className="h-2" />
                </div>

                {/* Factors */}
                <div className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">Key Factors:</span>
                  <div className="flex flex-wrap gap-2">
                    {prediction.factors.map((factor, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {factor}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-amber-50 p-3 rounded-lg">
                  <h4 className="text-sm font-medium text-amber-900 mb-2">Recommendations:</h4>
                  <ul className="text-xs text-amber-800 space-y-1">
                    {prediction.confidence < 70 && (
                      <li>• Collect more data for better predictions</li>
                    )}
                    {prediction.factors.includes('Low health score affecting yield') && (
                      <li>• Consider veterinary consultation to improve health</li>
                    )}
                    {prediction.factors.includes('Declining yield trend') && (
                      <li>• Review feeding or maintenance schedule</li>
                    )}
                    {prediction.factors.includes('Favorable season') && (
                      <li>• Take advantage of optimal growing conditions</li>
                    )}
                    {prediction.factors.includes('Challenging season') && (
                      <li>• Implement protective measures for harsh conditions</li>
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}