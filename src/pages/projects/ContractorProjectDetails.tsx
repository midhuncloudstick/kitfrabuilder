import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ContractorProjectDetailsTable } from "@/components/ContractorProjectDetailsTable";
import { ContractorMilestonesTable } from "@/components/ContractorMilestonesTable";
import { TasksTable } from "@/components/TasksTable";
import { TaskNotes } from "@/components/TaskNotes";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import Header from "@/components/Header";

const defaultProject = {
  name: "Commercial Complex Development",
  description: "State-of-the-art commercial complex development project",
  status: "In Progress",
  priority: "High",
  startDate: new Date("2024-01-01"),
  endDate: new Date("2024-12-31"),
  contractor: "ABC Construction Ltd",
  regionalHead: "John Smith",
  location: "Koratty",
  country: "India",
  state: "Kerala",
  latitude: 10.2324,
  longitude: 76.3721,
  address: "NH 544, Near KINFRA Park",
  city: "Koratty",
  district: "Thrissur",
  postalCode: "680308",
  timeAllocated: 12,
  timestamp: new Date().toISOString(), // Added timestamp
};

const ContractorProjectDetails = () => {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  
  const [tasks, setTasks] = useState<any[]>([
    {
      id: "1",
      name: "Foundation Work",
      status: "in_progress",
      priority: "High",
      description: "Complete the foundation work for the main building",
      assignees: ["John Doe", "Mike Smith"],
      startDate: new Date("2024-03-01"),
      endDate: new Date("2024-03-15"),
      timeType: "days",
      timeValue: "15",
      thumbnail: "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "2",
      name: "Electrical Wiring",
      status: "not_started",
      priority: "Medium",
      description: "Install electrical wiring throughout the building",
      assignees: ["Sarah Johnson"],
      startDate: new Date("2024-03-16"),
      endDate: new Date("2024-03-30"),
      timeType: "days",
      timeValue: "14",
      thumbnail: "https://images.unsplash.com/photo-1565608438257-fac3c27beb36?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "3",
      name: "Plumbing Installation",
      status: "not_started",
      priority: "High",
      description: "Complete plumbing work for all floors",
      assignees: ["Robert Wilson"],
      startDate: new Date("2024-03-20"),
      endDate: new Date("2024-04-05"),
      timeType: "days",
      timeValue: "16",
      thumbnail: "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "4",
      name: "HVAC System Setup",
      status: "completed",
      priority: "High",
      description: "Install and test HVAC systems",
      assignees: ["Emily Brown", "David Clark"],
      startDate: new Date("2024-02-15"),
      endDate: new Date("2024-03-01"),
      timeType: "days",
      timeValue: "14",
      thumbnail: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "5",
      name: "Interior Painting",
      status: "not_started",
      priority: "Low",
      description: "Paint all interior walls",
      assignees: ["Lisa Anderson"],
      startDate: new Date("2024-04-01"),
      endDate: new Date("2024-04-15"),
      timeType: "days",
      timeValue: "14",
      thumbnail: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "6",
      name: "Window Installation",
      status: "in_progress",
      priority: "Medium",
      description: "Install windows in all floors",
      assignees: ["Tom Harris"],
      startDate: new Date("2024-03-10"),
      endDate: new Date("2024-03-25"),
      timeType: "days",
      timeValue: "15",
      thumbnail: "https://images.unsplash.com/photo-1603921326210-6edd2d60ca68?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "7",
      name: "Flooring Work",
      status: "not_started",
      priority: "Medium",
      description: "Install flooring in all areas",
      assignees: ["James Wilson", "Mary Davis"],
      startDate: new Date("2024-04-05"),
      endDate: new Date("2024-04-20"),
      timeType: "days",
      timeValue: "15",
      thumbnail: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "8",
      name: "Roof Installation",
      status: "completed",
      priority: "High",
      description: "Complete roof installation",
      assignees: ["Peter Thompson"],
      startDate: new Date("2024-02-01"),
      endDate: new Date("2024-02-15"),
      timeType: "days",
      timeValue: "14",
      thumbnail: "https://images.unsplash.com/photo-1632759145351-1d592919f522?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "9",
      name: "Landscape Design",
      status: "not_started",
      priority: "Low",
      description: "Design and implement landscaping",
      assignees: ["Karen White"],
      startDate: new Date("2024-04-15"),
      endDate: new Date("2024-04-30"),
      timeType: "days",
      timeValue: "15",
      thumbnail: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    },
    {
      id: "10",
      name: "Security System Installation",
      status: "in_progress",
      priority: "High",
      description: "Install security cameras and access control",
      assignees: ["Chris Martin", "Anna Lee"],
      startDate: new Date("2024-03-15"),
      endDate: new Date("2024-03-30"),
      timeType: "days",
      timeValue: "15",
      thumbnail: "https://images.unsplash.com/photo-1557317605-7457c8c07145?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    }
  ]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    // Load project data from localStorage or use default
    const projectData = localStorage.getItem("projectData");
    const milestonesData = localStorage.getItem("milestonesData");

    if (projectData) {
      setProject(JSON.parse(projectData));
    } else {
      // If no data in localStorage, use default project
      setProject(defaultProject);
      // Save default project to localStorage
      localStorage.setItem("projectData", JSON.stringify(defaultProject));
    }

    if (milestonesData) {
      setMilestones(JSON.parse(milestonesData).milestones);
    }
  }, [id]);

  const handleAddMilestone = () => {
    toast.success("Feature coming soon!");
  };

  const handleRemoveMilestone = (id: string) => {
    setMilestones(milestones.filter(m => m.id !== id));
    toast.success("Milestone removed successfully");
  };

  // Show loading only for a brief moment while state is being initialized
  if (!project) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-lg">Loading project details...</div>
    </div>;
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-[#FBFDFF] dark:bg-[#042F6B]">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />
          <main className="flex-1 p-8">
            <div className="flex flex-col space-y-8">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                  Contractor Project Details
                </h1>
                <p className="text-muted-foreground">
                  View and manage contractor project information
                </p>
              </div>

              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-8">
                  <div className="space-y-8">
                    <Card className="p-6">
                      <h2 className="text-xl font-semibold mb-4">Project Information</h2>
                      <ContractorProjectDetailsTable project={project} />
                    </Card>

                    <Card className="p-6">
                      <ContractorMilestonesTable
                        milestones={milestones}
                        onAddMilestone={handleAddMilestone}
                        onRemoveMilestone={handleRemoveMilestone}
                      />
                    </Card>

                    <Card className="p-6">
                      <TasksTable tasks={tasks} />
                    </Card>
                  </div>
                </div>

                <div className="col-span-12 lg:col-span-4">
                  <div className="sticky top-8 space-y-6">
                    <Card className="p-6">
                      <h2 className="text-xl font-semibold mb-4">Project Notes</h2>
                      <TaskNotes taskId={id || ""} />
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ContractorProjectDetails;
