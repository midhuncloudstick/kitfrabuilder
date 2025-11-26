
import { DashboardMetrics } from "@/components/DashboardMetrics";
import ThrissurMapWithGeotags from "@/components/ThrissurMapWithGeotags";

import { useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Building2, ChevronRight, HardHat, LayoutDashboard, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import LocationPicker from "@/components/LocationPicker";
import ProjectMap from "@/components/ProjectMap";
import { useDispatch } from "react-redux";
// import {tasks} from "@/samples/SampleDatas"
import { setTasks } from "@/redux/slices/TaskSlice";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { useAppSelector } from "@/redux/hooks";
import { toast } from "sonner";
import { GetDashboradView } from "@/redux/slices/dashBoardSlice";
import { AppDispatch } from "@/redux/store";


const RegionalHeadHome = () => {
   const user = useAppSelector((state)=>state.auth.user)
  const permissions = useAppSelector((state)=>state.permission?.permissions)
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const dashboradData = useAppSelector((state)=>state.dashboard?.dashboardView)
  const metrics = [
    {
      title: "Active Projects",
      value: "12",
      icon: Building2,
      description: "Currently in progress",
    },
    {
      title: "Team Members",
      value: "48",
      icon: HardHat,
      description: "Across all projects",
    },
    {
      title: "On Schedule",
      value: "92%",
      icon: Timer,
      description: "Projects on time",
    },
  ];

  const handleLocationSelect = (location: {
    lngLat: [number, number];
    address?: string;
  }) => {
  };
  // useEffect(()=>{
  //   dispatch(setTasks(tasks));  },[])
 const  getDashboardData = async () =>{
  try{
    await dispatch(GetDashboradView()).unwrap();
  }
  catch (error) {
        console.error("Update Task Error:", error);
  
        let errorMessage = "Failed to update task";
        if (typeof error === "object" && error?.error) {
          errorMessage = error.error;
        } else if (typeof error === "string") {
          errorMessage = error;
        }
  
        toast.error(errorMessage);
      }
 }
  useEffect(() => {
    getDashboardData();   
  }, []);

  useEffect(()=>{
    if(user?.role?.access_control!=="Zonal_level"){
      navigate('/dashboard')
    }
  },[user])
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />   
          <main className="flex-1 p-8">
             <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
            Dashboard
              </h1>
              {permissions['Project Management']?.find((permission)=>permission?.permissionid==1)?.permission&&<Button 
                onClick={() => navigate('/projects/create')}
                className="highlight-button"
              >
                + Create Project
              </Button>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">Active Projects</h3>
                      <p className="text-2xl font-bold mt-2">{dashboradData?.TotalActiveProjects}</p>
                      <p className="text-sm text-muted-foreground mt-1">Currently in progress</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                </Card><Card className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">Team Members</h3>
                      <p className="text-2xl font-bold mt-2">{dashboradData?.TotalTeamMembers}</p>
                      <p className="text-sm text-muted-foreground mt-1">Across all projects</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50">
                      <HardHat className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                </Card><Card className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground">On Schedule</h3>
                      <p className="text-2xl font-bold mt-2">{dashboradData?.OnSchedule}</p>
                      <p className="text-sm text-muted-foreground mt-1">Projects on time</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50">
                      <Timer className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                </Card>
            </div>
            <div className="mt-8">
              <h2 className="text-2xl font-semibold mb-4">Project Locations</h2>
              <ThrissurMapWithGeotags />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default RegionalHeadHome;
