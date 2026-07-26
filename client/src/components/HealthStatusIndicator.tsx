import { Badge } from "@/components/ui/badge";
import { Heart, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface HealthStatusIndicatorProps {
  status: string;
  healthScore?: number;
  className?: string;
  showText?: boolean;
}

export default function HealthStatusIndicator({ 
  status, 
  healthScore, 
  className,
  showText = true 
}: HealthStatusIndicatorProps) {
  const getStatusConfig = () => {
    if (healthScore !== undefined) {
      if (healthScore >= 90) {
        return {
          icon: <CheckCircle className="w-3 h-3" />,
          color: "bg-green-100 text-green-800 border-green-200",
          text: "Excellent",
          pulse: false
        };
      } else if (healthScore >= 80) {
        return {
          icon: <Heart className="w-3 h-3" />,
          color: "bg-blue-100 text-blue-800 border-blue-200",
          text: "Good",
          pulse: false
        };
      } else if (healthScore >= 70) {
        return {
          icon: <AlertTriangle className="w-3 h-3" />,
          color: "bg-orange-100 text-orange-800 border-orange-200",
          text: "Needs Attention",
          pulse: true
        };
      } else {
        return {
          icon: <AlertTriangle className="w-3 h-3" />,
          color: "bg-red-100 text-red-800 border-red-200",
          text: "Critical",
          pulse: true
        };
      }
    }

    switch (status) {
      case "healthy":
        return {
          icon: <CheckCircle className="w-3 h-3" />,
          color: "bg-green-100 text-green-800 border-green-200",
          text: "Healthy",
          pulse: false
        };
      case "check_required":
        return {
          icon: <AlertTriangle className="w-3 h-3" />,
          color: "bg-red-100 text-red-800 border-red-200",
          text: "Check Required",
          pulse: true
        };
      case "growing":
        return {
          icon: <Clock className="w-3 h-3" />,
          color: "bg-blue-100 text-blue-800 border-blue-200",
          text: "Growing",
          pulse: false
        };
      case "mature":
        return {
          icon: <CheckCircle className="w-3 h-3" />,
          color: "bg-green-100 text-green-800 border-green-200",
          text: "Ready",
          pulse: false
        };
      default:
        return {
          icon: <Heart className="w-3 h-3" />,
          color: "bg-gray-100 text-gray-800 border-gray-200",
          text: "Unknown",
          pulse: false
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge 
      className={cn(
        "flex items-center space-x-1 font-medium",
        config.color,
        config.pulse && "animate-pulse",
        className
      )}
    >
      {config.icon}
      {showText && <span className="text-xs">{config.text}</span>}
      {healthScore !== undefined && showText && (
        <span className="text-xs ml-1">({healthScore}%)</span>
      )}
    </Badge>
  );
}