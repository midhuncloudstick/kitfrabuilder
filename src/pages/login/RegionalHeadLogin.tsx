
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Lock } from "lucide-react";
import logo from "@/assets/LOGOwithName.png"

export default function RegionalHeadLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "regional@ksitil.org",
    password: "regional123",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Login successful!");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logo}
            alt="KITFRA Logo"
            className="h-20 w-auto"
          />
          <h2 className="text-2xl font-bold text-foreground">
            Welcome to KSITIL Project Management - Regional Head
          </h2>
          <p className="text-muted-foreground text-center">
            Please sign in to continue to your dashboard
          </p>
        </div>

        <div className="glass-card p-6 rounded-lg space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="regional@ksitil.org"
                  className="pl-10"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/login/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="regional123"
                  className="pl-10"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <Button                   onClick={() => navigate(`/Regional-Dashboard`)}
 type="submit" className="w-full highlight-button">
              Sign In
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} KSITIL. All rights reserved.
        </p>
      </div>
    </div>
  );
}
