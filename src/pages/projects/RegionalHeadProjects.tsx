
import { Button } from "@/components/ui/button";
import { Table } from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { useState } from "react";
import { Accordion } from "@/components/ui/accordion";
import { DragDropContext } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { Project } from "@/types/project";
import { ProjectTableHeader } from "@/components/projects/ProjectTableHeader";
import { ProjectStatusSection } from "@/components/projects/ProjectStatusSection";

// Mock data with due dates
const initialProjects: Project[] = [
  {
    id: "1",
    name: "KSITIL Office Complex",
    status: "In Progress",
    priority: "High",
    timeAllocation: "12 months",
    progress: 75,
    contractor: "ABC Constructions",
    district: "Kannur",
    dueDate: "2024-04-20"
  },
  {
    id: "2",
    name: "IT Park Phase II",
    status: "Not Started",
    priority: "Medium",
    timeAllocation: "18 months",
    progress: 0,
    contractor: "XYZ Builders",
    district: "Thrissur",
    dueDate: "2024-03-15"
  },
  {
    id: "3",
    name: "Smart City Project",
    status: "Completed",
    priority: "High",
    timeAllocation: "24 months",
    progress: 100,
    contractor: "DEF Construction",
    district: "Trivandrum",
    dueDate: "2024-05-30"
  }
];

const RegionalHeadProjects = () => {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [projects, setProjects] = useState(initialProjects);

  const categorizedProjects = {
    "Not Started": projects.filter(p => p.status === "Not Started"),
    "In Progress": projects.filter(p => p.status === "In Progress"),
    "Completed": projects.filter(p => p.status === "Completed")
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Not Started":
        return "bg-yellow-100 dark:bg-yellow-900/20";
      case "In Progress":
        return "bg-green-100 dark:bg-green-900/20";
      case "Completed":
        return "bg-red-100 dark:bg-red-900/20";
      default:
        return "";
    }
  };

  const handleViewTasks = (projectId: string) => {
    navigate(`/projects/view/${projectId}`);
  };

  const handleProjectClick = (projectId: string) => {
    navigate(`/regional-head/projects/${projectId}`);
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects(projects.filter(project => project.id !== projectId));
    toast.success("Project deleted successfully");
  };

  const onDragEnd = (result: any) => {
    const { source, destination } = result;
    
    if (!destination) return;

    const sourceStatus = source.droppableId;
    const destStatus = destination.droppableId;

    const newProjects = [...projects];
    const [movedProject] = newProjects.splice(
      newProjects.findIndex(p => p.id === result.draggableId),
      1
    );

    movedProject.status = destStatus as "Not Started" | "In Progress" | "Completed";

    newProjects.splice(
      newProjects.findIndex(p => p.status === destStatus) + destination.index,
      0,
      movedProject
    );

    setProjects(newProjects);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-[#FBFDFF] dark:bg-[#042F6B]">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />
          <main className="flex-1 p-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold">Regional Head Projects</h1>
                <p className="text-muted-foreground">View and manage projects in your region</p>
              </div>
              <Button 
                onClick={() => navigate('/projects/create')}
                className="bg-primary text-primary-foreground"
              >
                Create Project
              </Button>
            </div>
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="rounded-md border">
                <Table>
                  <ProjectTableHeader />
                </Table>
                <Accordion type="multiple" defaultValue={["Not Started", "In Progress", "Completed"]} className="w-full">
                  {Object.entries(categorizedProjects).map(([status, statusProjects]) => (
                    <ProjectStatusSection
                      key={status}
                      status={status}
                      projects={statusProjects}
                      onProjectClick={handleProjectClick}
                      onViewTasks={handleViewTasks}
                      onDeleteProject={handleDeleteProject}
                      getStatusColor={getStatusColor}
                    />
                  ))}
                </Accordion>
              </div>
            </DragDropContext>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default RegionalHeadProjects;
