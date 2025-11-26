
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Database, User, Lock, Mail, Key, Server } from "lucide-react";

const CreateDatabase = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    databaseName: "",
    databaseUsername: "",
    databaseHost: "",
    databasePort: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#f8faff] to-[#e6eefe]">
      {/* Wave SVG background */}
      <div className="absolute inset-0 z-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="absolute top-0 left-0 w-full">
          <path fill="#e1eaff" fillOpacity="0.5" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="absolute bottom-0 left-0 w-full transform rotate-180">
          <path fill="#e1eaff" fillOpacity="0.5" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
        </svg>
      </div>

      <div className="w-full max-w-2xl p-8 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg relative z-10">
        <h1 className="text-3xl font-semibold text-center text-[#042F6B] mb-2">Create Database</h1>
        <p className="text-center text-muted-foreground mb-8">
          Enter your details to set up a new PostgreSQL database
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="firstName"
                placeholder="First Name"
                className="pl-10"
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="lastName"
                placeholder="Last Name"
                className="pl-10"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Input
              name="email"
              type="email"
              placeholder="Email Address"
              className="pl-10 w-full"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="password"
                type="password"
                placeholder="Password"
                className="pl-10"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="confirmPassword"
                type="password"
                placeholder="Confirm Password"
                className="pl-10"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="relative">
            <Database className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Input
              name="databaseName"
              placeholder="Database Name"
              className="pl-10 w-full"
              value={formData.databaseName}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="databaseUsername"
                placeholder="Database Username"
                className="pl-10"
                value={formData.databaseUsername}
                onChange={handleChange}
              />
            </div>
            <div className="relative">
              <Server className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input
                name="databaseHost"
                placeholder="Database Host"
                className="pl-10"
                value={formData.databaseHost}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="relative">
            <Key className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Input
              name="databasePort"
              placeholder="Database Port"
              className="pl-10"
              value={formData.databasePort}
              onChange={handleChange}
            />
          </div>

          <Button
            type="submit"
            className="w-full highlight-button py-6"
          >
            Create Database
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CreateDatabase;
