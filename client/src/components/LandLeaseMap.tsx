import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Acres, 
  DollarSign, 
  Droplets, 
  Info, 
  Eye,
  Filter,
  Search,
  TreePine
} from "lucide-react";
import type { LandParcel } from "@shared/schema";

interface LandLeaseMapProps {
  className?: string;
}

export default function LandLeaseMap({ className }: LandLeaseMapProps) {
  const [selectedParcel, setSelectedParcel] = useState<LandParcel | null>(null);
  const [filter, setFilter] = useState<"all" | "available" | "leased" | "unavailable">("all");

  const { data: landParcels, isLoading } = useQuery<LandParcel[]>({
    queryKey: ["/api/land-parcels"],
    queryFn: async () => {
      const response = await fetch("/api/land-parcels");
      if (!response.ok) throw new Error("Failed to fetch land parcels");
      return response.json();
    },
  });

  const filteredParcels = landParcels?.filter(parcel => 
    filter === "all" || parcel.status === filter
  ) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800";
      case "leased": return "bg-blue-100 text-blue-800";
      case "unavailable": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available": return "🟢";
      case "leased": return "🔵";
      case "unavailable": return "🔴";
      default: return "⚪";
    }
  };

  const getSoilTypeColor = (soilType: string) => {
    switch (soilType) {
      case "Clay Loam": return "bg-amber-100 text-amber-800";
      case "Sandy Loam": return "bg-yellow-100 text-yellow-800";
      case "Silty Clay": return "bg-orange-100 text-orange-800";
      case "Loamy Sand": return "bg-stone-100 text-stone-800";
      case "Clay": return "bg-red-100 text-red-800";
      case "Sandy Clay Loam": return "bg-lime-100 text-lime-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-2 border-medieval-gold border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-gray-500">Loading land parcels...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medieval text-medieval-brown flex items-center">
            <MapPin className="w-5 h-5 mr-2" />
            Land Lease Map
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {filteredParcels.length} parcels
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs defaultValue="map" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="map" className="text-xs">Map View</TabsTrigger>
            <TabsTrigger value="list" className="text-xs">List View</TabsTrigger>
            <TabsTrigger value="filters" className="text-xs">Filters</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-3">
            {/* Interactive Map Area */}
            <div className="relative bg-green-50 rounded-lg p-4 min-h-[250px] border-2 border-green-100">
              <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-xs text-gray-600">
                🗺️ Interactive Map
              </div>
              
              {/* Map Grid */}
              <div className="grid grid-cols-3 gap-2 h-full">
                {filteredParcels.slice(0, 9).map((parcel) => (
                  <div
                    key={parcel.id}
                    className={`
                      relative p-2 rounded-lg cursor-pointer transition-all
                      ${selectedParcel?.id === parcel.id 
                        ? 'ring-2 ring-medieval-gold bg-medieval-gold/10' 
                        : 'bg-white/80 hover:bg-white hover:shadow-md'
                      }
                    `}
                    onClick={() => setSelectedParcel(parcel)}
                  >
                    <div className="text-xs font-medium text-gray-800 mb-1 truncate">
                      {parcel.name}
                    </div>
                    <div className="text-xs text-gray-600 mb-1">
                      {parcel.size_acres} acres
                    </div>
                    <div className="text-xs">
                      <span className="mr-1">{getStatusIcon(parcel.status)}</span>
                      <span className="capitalize">{parcel.status}</span>
                    </div>
                    <div className="text-xs text-green-600 font-medium">
                      ${parcel.lease_price_per_acre}/acre
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Parcel Details */}
            {selectedParcel && (
              <Card className="border-medieval-gold bg-medieval-gold/5">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medieval text-medieval-brown">
                      {selectedParcel.name}
                    </CardTitle>
                    <Badge className={getStatusColor(selectedParcel.status)}>
                      {selectedParcel.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-2 rounded">
                      <div className="text-xs text-gray-600 mb-1">Size</div>
                      <div className="text-sm font-medium">{selectedParcel.size_acres} acres</div>
                    </div>
                    <div className="bg-white p-2 rounded">
                      <div className="text-xs text-gray-600 mb-1">Price</div>
                      <div className="text-sm font-medium">${selectedParcel.lease_price_per_acre}/acre</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-2 rounded">
                      <div className="text-xs text-gray-600 mb-1">Soil Type</div>
                      <Badge className={getSoilTypeColor(selectedParcel.soil_type)} variant="secondary">
                        {selectedParcel.soil_type}
                      </Badge>
                    </div>
                    <div className="bg-white p-2 rounded">
                      <div className="text-xs text-gray-600 mb-1">Water Access</div>
                      <div className="text-sm">
                        {selectedParcel.water_access ? (
                          <span className="text-blue-600">✓ Available</span>
                        ) : (
                          <span className="text-gray-500">✗ Not available</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-2 rounded">
                    <div className="text-xs text-gray-600 mb-1">Owner</div>
                    <div className="text-sm font-medium">{selectedParcel.owner_name}</div>
                  </div>

                  <div className="bg-white p-2 rounded">
                    <div className="text-xs text-gray-600 mb-1">Description</div>
                    <div className="text-sm">{selectedParcel.description}</div>
                  </div>

                  <div className="bg-white p-2 rounded">
                    <div className="text-xs text-gray-600 mb-1">Lease Duration</div>
                    <div className="text-sm">{selectedParcel.lease_duration_months} months</div>
                  </div>

                  {selectedParcel.status === "available" && (
                    <Button className="w-full bg-medieval-gold hover:bg-medieval-gold/90 text-white">
                      Contact Owner
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="list" className="space-y-3">
            {filteredParcels.map((parcel) => (
              <Card key={parcel.id} className="border-gray-200">
                <CardContent className="p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-medieval-brown">{parcel.name}</h4>
                      <p className="text-sm text-gray-600">{parcel.owner_name}</p>
                    </div>
                    <Badge className={getStatusColor(parcel.status)}>
                      {parcel.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className="text-center">
                      <div className="text-xs text-gray-600">Size</div>
                      <div className="text-sm font-medium">{parcel.size_acres} acres</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-600">Price</div>
                      <div className="text-sm font-medium">${parcel.lease_price_per_acre}/acre</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-600">Duration</div>
                      <div className="text-sm font-medium">{parcel.lease_duration_months}mo</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge className={getSoilTypeColor(parcel.soil_type)} variant="secondary">
                        {parcel.soil_type}
                      </Badge>
                      {parcel.water_access && (
                        <Droplets className="w-4 h-4 text-blue-500" />
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedParcel(parcel)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="filters" className="space-y-3">
            <div className="bg-gray-50 p-3 rounded-lg">
              <h4 className="font-medium text-medieval-brown mb-3">Filter Options</h4>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Availability Status
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["all", "available", "leased", "unavailable"].map((status) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={filter === status ? "default" : "outline"}
                        onClick={() => setFilter(status as any)}
                        className="capitalize"
                      >
                        {status === "all" ? "All" : status}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Available Parcels
                    </label>
                    <div className="text-2xl font-bold text-green-600">
                      {landParcels?.filter(p => p.status === "available").length || 0}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Total Acreage
                    </label>
                    <div className="text-2xl font-bold text-medieval-brown">
                      {landParcels?.reduce((sum, p) => sum + parseFloat(p.size_acres), 0).toFixed(1) || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}