import { useQuery } from "@tanstack/react-query";
import { useAsset } from "@/contexts/AssetContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Heart, SwatchBook, Coins, Edit, Plus, X } from "lucide-react";
import HealthStatusIndicator from "./HealthStatusIndicator";
import type { YieldLog, ActivityLog } from "@shared/schema";

const getAssetStats = (asset: any) => {
  if (asset.type === "cow") {
    return [
      { label: "Milk Yield", value: "24.5 L", icon: <SwatchBook className="w-4 h-4 text-blue-500" /> },
      { label: "Health", value: `${asset.metadata?.health_score || 95}%`, icon: <Heart className="w-4 h-4 text-green-500" /> },
      { label: "Earnings", value: "$87", icon: <Coins className="w-4 h-4 text-yellow-500" /> },
    ];
  } else if (asset.type === "field") {
    return [
      { label: "Growth", value: `${asset.metadata?.growth_percentage || 0}%`, icon: <i className="fas fa-chart-line text-green-500" /> },
      { label: "Area", value: `${asset.metadata?.area || 0} acres`, icon: <i className="fas fa-ruler-combined text-blue-500" /> },
      { label: "Harvest", value: `${asset.metadata?.days_to_harvest || 0} days`, icon: <i className="fas fa-calendar text-yellow-500" /> },
    ];
  }
  return [];
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "healthy":
      return "bg-green-100 text-green-800";
    case "check_required":
      return "bg-yellow-100 text-yellow-800";
    case "growing":
      return "bg-blue-100 text-blue-800";
    case "mature":
      return "bg-purple-100 text-purple-800";
    case "active":
      return "bg-green-100 text-green-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function AssetDetailModal() {
  const { selectedAsset, setSelectedAsset, isModalOpen, setIsModalOpen } = useAsset();

  const { data: yieldLogs } = useQuery<YieldLog[]>({
    queryKey: ["/api/assets", selectedAsset?.id, "yield-logs"],
    queryFn: async () => {
      const response = await fetch(`/api/assets/${selectedAsset?.id}/yield-logs`);
      if (!response.ok) throw new Error("Failed to fetch yield logs");
      return response.json();
    },
    enabled: !!selectedAsset?.id,
  });

  const { data: activityLogs } = useQuery<ActivityLog[]>({
    queryKey: ["/api/assets", selectedAsset?.id, "activity-logs"],
    queryFn: async () => {
      const response = await fetch(`/api/assets/${selectedAsset?.id}/activity-logs`);
      if (!response.ok) throw new Error("Failed to fetch activity logs");
      return response.json();
    },
    enabled: !!selectedAsset?.id,
  });

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedAsset(null);
  };

  if (!selectedAsset) return null;

  const stats = getAssetStats(selectedAsset);

  return (
    <Sheet open={isModalOpen} onOpenChange={setIsModalOpen}>
      <SheetContent side="bottom" className="h-[80vh] overflow-y-auto rounded-t-2xl">
        <SheetHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-medieval text-medieval-brown">
              Asset Details
            </SheetTitle>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="py-4 space-y-4">
          {/* Asset Image */}
          <div className="relative">
            <img 
              src={selectedAsset.image_url || "/placeholder-asset.jpg"} 
              alt={selectedAsset.name}
              className="w-full h-48 object-cover rounded-lg"
            />
            <div className="absolute top-3 right-3">
              <HealthStatusIndicator 
                status={selectedAsset.status} 
                healthScore={selectedAsset.type === 'cow' ? selectedAsset.metadata?.health_score : undefined}
              />
            </div>
          </div>

          {/* Asset Info */}
          <div className="bg-gradient-to-r from-parchment to-yellow-50 p-4 rounded-lg">
            <h3 className="font-medieval font-bold text-lg text-medieval-brown mb-2">
              {selectedAsset.name}
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">Type:</span>
                <span className="font-medium ml-2">{selectedAsset.subtype}</span>
              </div>
              <div>
                <span className="text-gray-600">Location:</span>
                <span className="font-medium ml-2">{selectedAsset.location || "N/A"}</span>
              </div>
              {selectedAsset.type === "cow" && selectedAsset.metadata?.age && (
                <div>
                  <span className="text-gray-600">Age:</span>
                  <span className="font-medium ml-2">{selectedAsset.metadata.age} years</span>
                </div>
              )}
              {selectedAsset.type === "cow" && selectedAsset.metadata?.weight && (
                <div>
                  <span className="text-gray-600">Weight:</span>
                  <span className="font-medium ml-2">{selectedAsset.metadata.weight} kg</span>
                </div>
              )}
            </div>
          </div>

          {/* Today's Stats */}
          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat, index) => (
              <div key={index} className="bg-gray-50 p-3 rounded-lg text-center">
                <div className="flex justify-center mb-1">{stat.icon}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
                <div className="font-bold text-gray-800">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div>
            <h4 className="font-medieval font-bold text-medieval-brown mb-3">
              Recent Activity
            </h4>
            {activityLogs && activityLogs.length > 0 ? (
              <div className="space-y-2">
                {activityLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{log.description}</div>
                      <div className="text-xs text-gray-600">
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <p className="text-sm">No recent activity</p>
              </div>
            )}
          </div>

          {/* Yield Logs */}
          {yieldLogs && yieldLogs.length > 0 && (
            <div>
              <h4 className="font-medieval font-bold text-medieval-brown mb-3">
                Recent Yield
              </h4>
              <div className="space-y-2">
                {yieldLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium">{log.amount} {log.unit}</div>
                      <div className="text-xs text-gray-600">{log.type}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-green-600">${log.earnings}</div>
                      <div className="text-xs text-gray-600">
                        {new Date(log.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 border-t">
            <Button className="flex-1 bg-medieval-gold hover:bg-medieval-gold/90 text-white">
              <Edit className="w-4 h-4 mr-2" />
              Edit Details
            </Button>
            <Button className="flex-1 bg-forest-green hover:bg-forest-green/90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Log
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
