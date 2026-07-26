import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Sprout, TriangleAlert, Leaf, Cog, UserCheck } from "lucide-react";
import HealthStatusIndicator from "./HealthStatusIndicator";
import type { Asset } from "@shared/schema";

interface AssetTileProps {
  asset: Asset;
  onClick: () => void;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "healthy":
      return <Heart className="w-3 h-3 mr-1" />;
    case "growing":
      return <Sprout className="w-3 h-3 mr-1" />;
    case "check_required":
      return <TriangleAlert className="w-3 h-3 mr-1" />;
    case "mature":
      return <Leaf className="w-3 h-3 mr-1" />;
    case "active":
      return <Cog className="w-3 h-3 mr-1" />;
    case "working":
      return <UserCheck className="w-3 h-3 mr-1" />;
    default:
      return null;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "healthy":
      return "bg-forest-green text-white";
    case "growing":
      return "bg-medieval-gold text-white";
    case "check_required":
      return "bg-yellow-500 text-white";
    case "mature":
      return "bg-forest-green text-white";
    case "active":
      return "bg-blue-500 text-white";
    case "working":
      return "bg-green-500 text-white";
    default:
      return "bg-gray-500 text-white";
  }
};

const formatStatusText = (status: string) => {
  switch (status) {
    case "check_required":
      return "Check";
    case "growing":
      return "Growing";
    case "mature":
      return "Mature";
    case "active":
      return "Active";
    case "working":
      return "Working";
    case "healthy":
      return "Healthy";
    default:
      return status;
  }
};

export default function AssetTile({ asset, onClick }: AssetTileProps) {
  return (
    <Card 
      className="cursor-pointer hover:shadow-xl transition-all duration-300 active:scale-95 border-medieval-chocolate/20 overflow-hidden"
      onClick={onClick}
    >
      <div className="relative">
        <img 
          src={asset.image_url || "/placeholder-asset.jpg"} 
          alt={asset.name}
          className="w-full h-24 object-cover"
        />
        <div className="absolute top-2 right-2">
          <HealthStatusIndicator 
            status={asset.status} 
            healthScore={asset.type === 'cow' ? asset.metadata?.health_score : undefined}
            showText={false}
          />
        </div>
      </div>
      
      <CardContent className="p-3">
        <h3 className="font-medieval font-bold text-medieval-brown mb-1">
          {asset.name}
        </h3>
        <p className="text-sm text-gray-600 mb-2">{asset.subtype}</p>
        
        <div className="flex items-center justify-between text-xs">
          {asset.type === "cow" && (
            <>
              <span className="text-forest-green font-medium">
                <i className="fas fa-tint mr-1"></i>
                Today's milk
              </span>
              <span className="text-medieval-gold font-medium">
                <i className="fas fa-coins mr-1"></i>
                Earnings
              </span>
            </>
          )}
          {asset.type === "field" && (
            <>
              <span className="text-forest-green font-medium">
                <i className="fas fa-chart-line mr-1"></i>
                {asset.metadata?.growth_percentage || 0}% Growth
              </span>
              <span className="text-medieval-gold font-medium">
                <i className="fas fa-calendar mr-1"></i>
                {asset.metadata?.days_to_harvest || 0} days
              </span>
            </>
          )}
          {asset.type === "tractor" && (
            <>
              <span className="text-blue-500 font-medium">
                <i className="fas fa-gas-pump mr-1"></i>
                Fuel level
              </span>
              <span className="text-medieval-gold font-medium">
                <i className="fas fa-clock mr-1"></i>
                Hours today
              </span>
            </>
          )}
          {asset.type === "worker" && (
            <>
              <span className="text-green-500 font-medium">
                <i className="fas fa-tasks mr-1"></i>
                Tasks
              </span>
              <span className="text-medieval-gold font-medium">
                <i className="fas fa-dollar-sign mr-1"></i>
                Daily rate
              </span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
