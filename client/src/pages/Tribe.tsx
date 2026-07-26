import { useAuth } from "@/contexts/AuthContext";
import VillageHeader from "@/components/VillageHeader";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Crown, Shield, Sword } from "lucide-react";

export default function Tribe() {
  const { user } = useAuth();

  // Mock tribe members data
  const tribeMembers = [
    {
      id: 1,
      name: "Chief Farmer",
      role: "Village Leader",
      status: "online",
      contributions: 150,
      avatar: "👑",
    },
    {
      id: 2,
      name: "John Miller",
      role: "Farm Hand",
      status: "working",
      contributions: 120,
      avatar: "🧑‍🌾",
    },
    {
      id: 3,
      name: "Sarah Thompson",
      role: "Livestock Keeper",
      status: "offline",
      contributions: 98,
      avatar: "👩‍🌾",
    },
    {
      id: 4,
      name: "Mike Johnson",
      role: "Equipment Operator",
      status: "online",
      contributions: 87,
      avatar: "🔧",
    },
  ];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Village Leader":
        return <Crown className="w-4 h-4 text-medieval-gold" />;
      case "Farm Hand":
        return <Shield className="w-4 h-4 text-medieval-brown" />;
      case "Livestock Keeper":
        return <Users className="w-4 h-4 text-forest-green" />;
      case "Equipment Operator":
        return <Sword className="w-4 h-4 text-medieval-chocolate" />;
      default:
        return <Users className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-100 text-green-800";
      case "working":
        return "bg-blue-100 text-blue-800";
      case "offline":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
      <VillageHeader 
        userName={user?.name || "Chief Farmer"}
        villageName={user?.village_name || "Greenhill Village"}
        assetCount={0}
      />
      
      <Navigation currentPage="tribe" />

      <main className="p-4 pb-20">
        {/* Village Stats */}
        <div className="bg-gradient-to-r from-medieval-brown to-medieval-chocolate text-white p-4 rounded-lg mb-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm opacity-90">Village Strength</div>
              <div className="text-xl font-bold font-medieval">{tribeMembers.length} Members</div>
            </div>
            <div>
              <div className="text-sm opacity-90">Total Contributions</div>
              <div className="text-xl font-bold font-medieval">
                {tribeMembers.reduce((sum, member) => sum + member.contributions, 0)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medieval font-bold text-medieval-brown">
            <Users className="inline mr-2" size={20} />
            Tribe Members
          </h2>
          <Button className="bg-medieval-gold hover:bg-medieval-gold/90 text-white text-sm">
            Invite Member
          </Button>
        </div>

        <div className="space-y-3">
          {tribeMembers.map((member) => (
            <Card key={member.id} className="border-medieval-chocolate/20 hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{member.avatar}</div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medieval font-bold text-medieval-brown">
                          {member.name}
                        </h3>
                        {getRoleIcon(member.role)}
                      </div>
                      <p className="text-sm text-gray-600">{member.role}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className={getStatusColor(member.status)}>
                          {member.status}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {member.contributions} contributions
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-medieval-gold">
                      Rank #{tribeMembers.indexOf(member) + 1}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tribe Achievements */}
        <div className="mt-6">
          <h3 className="text-lg font-medieval font-bold text-medieval-brown mb-3">
            Village Achievements
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-medieval-gold/30 bg-medieval-gold/10">
              <CardContent className="p-3 text-center">
                <div className="text-2xl mb-2">🏆</div>
                <div className="text-sm font-medieval font-bold text-medieval-brown">
                  Master Farmers
                </div>
                <div className="text-xs text-gray-600">100+ Assets</div>
              </CardContent>
            </Card>
            <Card className="border-forest-green/30 bg-forest-green/10">
              <CardContent className="p-3 text-center">
                <div className="text-2xl mb-2">🌱</div>
                <div className="text-sm font-medieval font-bold text-medieval-brown">
                  Green Thumbs
                </div>
                <div className="text-xs text-gray-600">95% Health</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
