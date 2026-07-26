import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Castle, User, LogOut } from "lucide-react";
import NotificationPanel from "./NotificationPanel";

interface VillageHeaderProps {
  userName: string;
  villageName: string;
  assetCount: number;
}

export default function VillageHeader({ userName, villageName, assetCount }: VillageHeaderProps) {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="bg-gradient-to-r from-medieval-brown to-medieval-chocolate text-white p-4 shadow-lg relative">
      <div className="absolute inset-0 bg-wood-texture opacity-20"></div>
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Castle className="text-medieval-gold text-xl" />
            <h1 className="text-xl font-medieval font-bold">OwnTribe</h1>
          </div>
          <div className="flex items-center space-x-2">
            <NotificationPanel />
            <div className="w-8 h-8 bg-medieval-gold rounded-full flex items-center justify-center">
              <User className="text-medieval-brown text-sm" />
            </div>
            <span className="text-sm font-medium">{userName}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-white hover:text-medieval-gold hover:bg-white/10"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="mt-2 text-sm opacity-90">
          <span>{villageName}</span> • <span>{assetCount}</span> Assets
        </div>
      </div>
    </header>
  );
}
