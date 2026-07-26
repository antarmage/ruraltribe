import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { MapPin, List, Users, BarChart3, Cloud } from "lucide-react";

interface NavigationProps {
  currentPage: string;
}

export default function Navigation({ currentPage }: NavigationProps) {
  const [location] = useLocation();

  const navItems = [
    { id: "map", label: "Map", icon: MapPin, href: "/" },
    { id: "assets", label: "Assets", icon: List, href: "/assets" },
    { id: "tribe", label: "Tribe", icon: Users, href: "/tribe" },
    { id: "reports", label: "Reports", icon: BarChart3, href: "/reports" },
    { id: "weather", label: "Weather", icon: Cloud, href: "/weather" },
  ];

  return (
    <nav className="bg-gradient-to-r from-parchment to-yellow-50 border-b border-medieval-chocolate/20 px-4 py-2">
      <div className="flex space-x-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <Link key={item.id} href={item.href}>
              <button
                className={cn(
                  "flex-1 px-3 py-2 rounded-lg text-sm font-medium font-medieval transition-colors",
                  isActive
                    ? "bg-medieval-gold text-white shadow-sm"
                    : "bg-white text-medieval-brown hover:bg-medieval-gold/10"
                )}
              >
                <Icon className="w-4 h-4 mr-1 inline" />
                {item.label}
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
