import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AssetProvider } from "@/contexts/AssetContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { WeatherProvider } from "@/contexts/WeatherContext";
import Home from "@/pages/Home";
import Assets from "@/pages/Assets";
import Tribe from "@/pages/Tribe";
import Reports from "@/pages/Reports";
import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";
import Weather from "@/pages/Weather";

function AuthenticatedApp() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-parchment to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏰</div>
          <div className="text-medieval-brown font-medieval text-lg">Loading your village...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <NotificationProvider>
      <WeatherProvider>
        <AssetProvider>
          <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-amber-100">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/assets" component={Assets} />
              <Route path="/tribe" component={Tribe} />
              <Route path="/reports" component={Reports} />
              <Route path="/weather" component={Weather} />
              <Route component={NotFound} />
            </Switch>
          </div>
        </AssetProvider>
      </WeatherProvider>
    </NotificationProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AuthenticatedApp />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
