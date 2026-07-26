import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useAsset } from "@/contexts/AssetContext";
import VillageHeader from "@/components/VillageHeader";
import Navigation from "@/components/Navigation";
import AssetDetailModal from "@/components/AssetDetailModal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Dog, Wheat, Truck, User } from "lucide-react";
import type { Asset } from "@shared/schema";

const getAssetIcon = (type: string) => {
  switch (type) {
    case "cow":
      return <Dog className="w-5 h-5" />;
    case "field":
      return <Wheat className="w-5 h-5" />;
    case "tractor":
      return <Truck className="w-5 h-5" />;
    case "worker":
      return <User className="w-5 h-5" />;
    default:
      return <div className="w-5 h-5 rounded-full bg-gray-300" />;
  }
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

export default function Assets() {
  const { user } = useAuth();
  const { setSelectedAsset, setIsModalOpen } = useAsset();

  const { data: assets, isLoading } = useQuery<Asset[]>({
    queryKey: ["/api/assets"],
    queryFn: async () => {
      const response = await fetch(`/api/assets?userId=${user?.id}`);
      if (!response.ok) throw new Error("Failed to fetch assets");
      return response.json();
    },
    enabled: !!user?.id,
  });

  const handleAssetClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-medieval-brown font-medieval">Loading assets...</div>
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
      
      <Navigation currentPage="assets" />

      <main className="p-4 pb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medieval font-bold text-medieval-brown">
            All Assets
          </h2>
          <Button className="bg-medieval-gold hover:bg-medieval-gold/90 text-white">
            <Plus size={16} className="mr-2" />
            Add Asset
          </Button>
        </div>

        {assets && assets.length > 0 ? (
          <div className="space-y-3">
            {assets.map((asset) => (
              <Card 
                key={asset.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow border-medieval-chocolate/20"
                onClick={() => handleAssetClick(asset)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-medieval-brown">
                        {getAssetIcon(asset.type)}
                      </div>
                      <div>
                        <h3 className="font-medieval font-bold text-medieval-brown">
                          {asset.name}
                        </h3>
                        <p className="text-sm text-gray-600">{asset.subtype}</p>
                        {asset.location && (
                          <p className="text-xs text-gray-500 mt-1">
                            📍 {asset.location}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge className={getStatusColor(asset.status)}>
                      {asset.status.replace("_", " ")}
                    </Badge>
                  </div>
                  
                  {asset.metadata && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        {asset.type === "cow" && asset.metadata.health_score && (
                          <span>Health: {asset.metadata.health_score}%</span>
                        )}
                        {asset.type === "field" && asset.metadata.growth_percentage && (
                          <span>Growth: {asset.metadata.growth_percentage}%</span>
                        )}
                        <span>
                          Updated: {new Date(asset.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-4">🏛️</div>
            <p className="font-medieval text-lg">No assets in your village</p>
            <p className="text-sm mt-2 mb-4">Start building your rural empire!</p>
            <Button className="bg-medieval-gold hover:bg-medieval-gold/90 text-white">
              <Plus size={16} className="mr-2" />
              Add Your First Asset
            </Button>
          </div>
        )}
      </main>

      <AssetDetailModal />
    </div>
  );
}
