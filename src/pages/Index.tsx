import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DashboardMetrics } from "@/components/DashboardMetrics";
import ProjectMap from "@/components/ProjectMap";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";

const Index = () => {
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-[#FBFDFF] dark:bg-[#042F6B]">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />
          <main className="flex-1 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                  Construction Dashboard
                </h1>
                <p className="text-muted-foreground">
                  Monitor and manage your construction projects
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  className="highlight-button px-6 py-2 rounded-full"
                  onClick={() => navigate('/projects/create')}
                >
                  <Plus className="w-5 h-5" />
                  Create Project
                </Button>
                <SidebarTrigger />
              </div>
            </div>
            
            <div className="space-y-8">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <DashboardMetrics />
              </div>
              <div className="glass-card rounded-xl p-6">
                <h2 className="text-2xl font-semibold mb-4 text-[#042F6B] dark:text-[#86A2FD]">
                  Project Locations
                </h2>
                <div className="rounded-lg overflow-hidden">
                  <ProjectMap />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Index;