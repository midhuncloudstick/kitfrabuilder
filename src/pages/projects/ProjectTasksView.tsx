
import { useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import Header from "@/components/Header";
import { KanbanBoard } from "@/components/KanbanBoard";
import { useAppSelector } from "@/redux/hooks";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { CreateTasks, getTasks } from "@/redux/slices/TaskSlice";
import { toast } from "sonner";
import { log } from "node:console";
import { Task } from "@/samples/SampleDatas";

const ProjectTasksView = () => {
  const { id} = useParams<{ id: string }>();
  const [projectdetails ,setPojectDetails] =useState({TaskView:[]});
 
  const [darkMode, setDarkMode] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const current_Page = useAppSelector(state => state.tasks.page);
  const total_Pages = useAppSelector(state => state.tasks.total_pages);
  const pagelimit = 10;
  
  const ProjectId: number =  parseInt(id)// Fallback to project ID 1 for demo
  
  const dispatch = useDispatch<AppDispatch>();
  const TaskView = useAppSelector((state) => state?.tasks.tasks);
  ////console.log("TaskView", TaskView);
  
  const getTaskView = async (limits: number, pages: number) => {
    try {
      const response = await dispatch(getTasks({ projectid: ProjectId, limit: limits, page: pages })).unwrap();
      ////console.log("getTaskView called with params:", { limits, pages });
      ////console.log('Fetched tasks:', response);
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };
  
  useEffect(() => {
    if (ProjectId) {
      getTaskView(pagelimit, current_Page);
    }
  }, [ProjectId,current_Page]);
  





  // useEffect(() => {
  //   if (ProjectId) {
  //     getTaskView(10,1);
  //   }
  // }, []);

  // const tasks = [
  //   {
  //     id: "1",
  //     name: "Foundation Work",
  //     status: "in_progress",
  //     priority: "high",
  //     description: "Complete the foundation work for the main building",
  //     assignees: ["John Doe", "Mike Smith"],
  //     startDate: new Date("2024-03-01"),
  //     endDate: new Date("2024-03-15"),
  //     timeType: "days",
  //     timeValue: "15",
  //     taskType: "main",
  //     parent: "",
  //     taskCost: "50000",
  //     milestone: "Foundation",
  //     progress: 65,
  //     thumbnail: "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
  //   },
  //   {
  //     id: "2",
  //     name: "Electrical Wiring",
  //     status: "not_started",
  //     priority: "medium",
  //     description: "Install electrical wiring throughout the building",
  //     assignees: ["Sarah Johnson"],
  //     startDate: new Date("2024-03-16"),
  //     endDate: new Date("2024-03-30"),
  //     timeType: "days",
  //     timeValue: "14",
  //     taskType: "main",
  //     parent: "",
  //     taskCost: "30000",
  //     milestone: "Electrical",
  //     progress: 0,
  //     thumbnail: "https://images.unsplash.com/photo-1565608438257-fac3c27beb36?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
  //   },
  //   {
  //     id: "3",
  //     name: "Plumbing Installation",
  //     status: "completed",
  //     priority: "high",
  //     description: "Complete plumbing work for all floors",
  //     assignees: ["Robert Wilson"],
  //     startDate: new Date("2024-03-20"),
  //     endDate: new Date("2024-04-05"),
  //     timeType: "days",
  //     timeValue: "16",
  //     taskType: "main",
  //     parent: "",
  //     taskCost: "25000",
  //     milestone: "Plumbing",
  //     progress: 100,
  //     thumbnail: "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
  //   }
  // ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />
          <main className="flex-1 p-8">
            {/* <ProjectBreadcrumb /> */}
            <div className="mb-6 b">
              <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                Project Tasks
              </h1>
            </div>
            <div className="p-8 m-4 bg-card rounded-md">
            <KanbanBoard 
              projectid={ProjectId} 
            
             
            />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default ProjectTasksView;
