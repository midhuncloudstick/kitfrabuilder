
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { DashboardMetrics } from "@/components/DashboardMetrics";
import ThrissurMapWithGeotags from "@/components/ThrissurMapWithGeotags";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const RegionalDashboard = () => {
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-[#FBFDFF] dark:bg-[#042F6B] flex w-full flex-col">
        <Header  />
        <div className="flex flex-1">
          <AppSidebar />
          <div className="flex-1 p-8">
            <div className="mb-8 flex justify-between items-center">
              <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                Regional Head Dashboard
              </h1>
              <Button 
                onClick={() => navigate('/projects/create')}
                className="highlight-button"
              >
                <Plus className="w-4 h-4" />
                Create Project
              </Button>
            </div>
            <DashboardMetrics />
            <div className="mt-8">
              <h2 className="text-2xl font-semibold mb-4">Project Locations - Central kerala</h2>
              <ThrissurMapWithGeotags />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default RegionalDashboard;
