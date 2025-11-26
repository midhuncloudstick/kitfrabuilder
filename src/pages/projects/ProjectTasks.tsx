import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import { TasksTable } from "@/components/TasksTable";
import { useState } from "react";

const ProjectTasks = () => {
  const [darkMode, setDarkMode] = useState(false);

  // Sample tasks data - in a real app, this would come from your backend
  const tasks = [
    {
      id: "1",
      name: "Design System Implementation",
      status: "in_progress",
      priority: "high",
      description: "Implement the new design system across all pages",
      assignees: ["John Doe"],
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      timeType: "days",
      timeValue: "7",
    },
    {
      id: "2",
      name: "API Integration",
      status: "not_started",
      priority: "medium",
      description: "Integrate the new API endpoints",
      assignees: ["Jane Smith"],
      startDate: new Date(),
      endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      timeType: "days",
      timeValue: "5",
    },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-[#FBFDFF] dark:bg-[#042F6B] flex w-full flex-col">
        <Header  />
        <div className="flex flex-1">
          <AppSidebar />
          <div className="flex-1 p-8">
            <ProjectBreadcrumb />
            <div className="mb-8">
              <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                Project Tasks
              </h1>
            </div>
            <TasksTable tasks={tasks} />
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ProjectTasks;