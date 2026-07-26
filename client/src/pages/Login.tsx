import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Castle, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    village_name: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          toast({
            title: "Login Failed",
            description: error,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Welcome back!",
            description: "Successfully logged in to your village.",
          });
        }
      } else {
        const { error } = await signUp(formData.email, formData.password, formData.name, formData.village_name);
        if (error) {
          toast({
            title: "Registration Failed",
            description: error,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Welcome to OwnTribe!",
            description: "Your village has been created successfully.",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const { error } = await signIn("demo@owntribe.com", "demo123");
      if (error) {
        toast({
          title: "Demo Login Failed",
          description: error,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to login with demo account.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-parchment via-yellow-50 to-amber-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-medieval-gold rounded-full mb-4">
            <Castle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold font-medieval text-medieval-brown mb-2">
            OwnTribe
          </h1>
          <p className="text-medieval-chocolate">
            Build and manage your rural empire
          </p>
        </div>

        {/* Main Form */}
        <Card className="border-medieval-chocolate/20 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-medieval-brown to-medieval-chocolate text-white rounded-t-lg">
            <CardTitle className="text-center font-medieval">
              {isLogin ? "Welcome Back, Chief!" : "Create Your Village"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Your Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="village_name">Village Name</Label>
                    <Input
                      id="village_name"
                      type="text"
                      value={formData.village_name}
                      onChange={(e) => setFormData({ ...formData, village_name: e.target.value })}
                      placeholder="Name your village"
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-medieval-gold hover:bg-medieval-gold/90 text-white font-medieval"
                disabled={loading}
              >
                {loading ? "Please wait..." : isLogin ? "Enter Village" : "Create Village"}
              </Button>
            </form>

            {/* Demo Login */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleDemoLogin}
                className="w-full border-medieval-gold text-medieval-gold hover:bg-medieval-gold/10"
                disabled={loading}
              >
                Try Demo Village
              </Button>
            </div>

            {/* Toggle Form */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-medieval-gold hover:text-medieval-chocolate underline font-medium"
              >
                {isLogin ? "Need to create a village?" : "Already have a village?"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
