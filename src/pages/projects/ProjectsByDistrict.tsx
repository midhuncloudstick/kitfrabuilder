import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Table, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Link, useNavigate, useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { useEffect, useRef, useState } from "react";
import { Accordion } from "@/components/ui/accordion";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { Project } from "@/types/project";
import { ProjectTableHeader } from "@/components/projects/ProjectTableHeader";
import { ProjectStatusSection } from "@/components/projects/ProjectStatusSection";
import {
  ArchiveX,
  CaptionsOff,
  Check,
  ChevronRight,
  Clock,
  Download,
  ListTodo,
  Loader2,
  PlayCircle,
  Trash,
  Trash2,
  X
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  DeleteProjects,
  getProjects,
  getProjectsDistrict,
  ImportProjects,
  updateProjectStatus
} from "@/redux/slices/projectSlice";
import { UpdateGroup } from "@/redux/slices/gallerySlice";
import { useIsMobile } from "@/hooks/use-mobile";

interface Column {
  id: string;
  title: string;
  icon: React.ReactNode;
  projects: Project[];
}

// Skeleton component for a single project card
const ProjectCardSkeleton = () => (
  <Card className="bg-gray-100 dark:bg-opacity-10 animate-pulse">
    <CardContent className="p-4 space-y-3">
      <div className="flex justify-between">
        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
        <div className="h-4 bg-gray-300 rounded w-1/6"></div>
      </div>
      <div className="h-6 bg-gray-300 rounded w-3/4"></div>
      <div className="flex flex-wrap gap-2 text-[11px]">
        <div className="h-5 bg-gray-300 rounded-full w-1/3"></div>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 bg-gray-300 rounded-full"></div>
          <div className="h-4 bg-gray-300 rounded w-1/3"></div>
          <div className="ml-auto h-4 bg-gray-300 rounded w-1/5"></div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 bg-gray-300 rounded-full"></div>
            <div className="h-3 bg-gray-300 rounded w-1/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/6"></div>
          </div>
          <div className="h-2 bg-gray-300 rounded w-full"></div>
        </div>
      </div>
    </CardContent>
  </Card>
);

// Skeleton component for the list view
const ProjectListSkeleton = () => (
  <div className="rounded-md z-[100] border animate-pulse">
    <Table>
      <ProjectTableHeader />
    </Table>
    <div className="p-4 space-y-4">
      {[...Array(5)].map((_, i) => ( // Show 5 skeleton rows
        <div key={i} className="flex items-center space-x-4 p-2 rounded-md bg-gray-50 dark:bg-gray-800">
          <div className="h-6 w-6 bg-gray-300 rounded-full"></div>
          <div className="h-6 bg-gray-300 rounded w-1/4"></div>
          <div className="h-6 bg-gray-300 rounded w-1/6"></div>
          <div className="h-6 bg-gray-300 rounded w-1/6"></div>
          <div className="h-6 bg-gray-300 rounded w-1/6 ml-auto"></div>
        </div>
      ))}
    </div>
  </div>
);

// Skeleton component for the Kanban view
const ProjectKanbanSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
    {[...Array(4)].map((_, colIndex) => ( // 4 columns for Kanban
      <div key={colIndex} className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="h-6 bg-gray-300 rounded w-1/3"></div>
          <div className="ml-auto h-6 bg-gray-300 rounded-full w-1/6"></div>
        </div>
        <div className="space-y-4 h-[calc(100vh-200px)] min-h-[300px] overflow-hidden p-1">
          {[...Array(3)].map((_, cardIndex) => ( // 3 cards per column
            <ProjectCardSkeleton key={cardIndex} />
          ))}
        </div>
      </div>
    ))}
  </div>
);


const ProjectsDistrict = () => {
  const isMobile = useIsMobile();
  
    const {district}=useParams<{ district: string }>();
  const projectList = useAppSelector((state) => state?.project?.projectsBydistrict);
  const permissions = useAppSelector((state)=>state.permission?.permissions)
  const [loading, setLoading] = useState(false); // Initialize loading to true
    const [importloading, setimportLoading] = useState(false); // Initialize loading to true

  const [isFileGalleryOpen, setIsFileGalleryOpen] = useState(false);
  const [allProjectFiles, setAllProjectFiles] = useState<UpdateGroup[]>([]);
  
  ////console.log("projectList", projectList);

  const dispatch = useDispatch<AppDispatch>();

  const getProjectsData = async () => {
    setLoading(true); // Set loading to true when fetching starts
    try {
      await dispatch(getProjectsDistrict(district)).unwrap();
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false); // Set loading to false when fetching ends (success or error)
    }
  };

  const changeProjectStatus = async ({ projectId, status }) => {
    try {
      const res = await dispatch(updateProjectStatus({ projectId, status })).unwrap();
  
      // Check for failure based on backend response
      if (res.success === false) {
        throw new Error(res.error || "Status update failed");
      }
  
      toast.success("Project status updated successfully");
      getProjectsData();
    } catch (error) {
      console.error(`Failed to update status to "${status}"`, error);
  
      // Optional: if you want to show the error toast here instead of in onDragEnd
      toast.error("Status Changing Failed", {
        description: error?.error || "An unexpected error occurred.",
      });
  
      // Re-throw if you want upstream handlers (like onDragEnd) to catch it too
      throw error;
    }
  };

  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [darkMode, setDarkMode] = useState(false);
  const [projects, setProjects] = useState([]); // This `projects` state seems unused if `projectList` from redux is the source of truth.
  const [toggleView, setToggleView] = useState<string>("list");
  const [columns, setColumns] = useState<Column[]>([
    {
      id: "OnHold",
      title: "OnHold",
      icon: <PlayCircle className="h-5 w-5 text-blue-500" />,
      projects: projectList?.OnHold?.map((project) => project?.project) || []
    },
    {
      id: "InProgress",
      title: "InProgress",
      icon: <ListTodo className="h-5 w-5 text-gray-500" />,
      projects:
        projectList?.InProgress?.map((project) => project?.project) || []
    },
    {
      id: "Completed",
      title: "Completed",
      icon: <Check className="h-5 w-5 text-green-500" />,
      projects: projectList?.Completed?.map((project) => project?.project) || []
    },
    {
      id: "Draft",
      title: "Draft",
      icon: <Check className="h-5 w-5 text-green-500" />,
      projects: projectList?.Draft?.map((project) => {
        ////console.log("draft project",project);
        
        return(project?.project)}) || []
    }
  ]);

  const access =permissions['Project Management']?.find((permission)=>permission?.permissionid==4)?.permission

  const handleImport = async(formData:FormData,files) => {
    try {
      await dispatch(ImportProjects(formData)).unwrap();
      getProjectsData();
       setTimeout(() => {
            setLoading(false);
            toast.success(
              `${
                files?.length > 1 ? "files" : "file"
              } imported succesfully`
            );
          }, 2000);
    } catch (error) {

      console.error("Import Error:", error);
      toast.error("Failed to import projects",{description:error || "An unexpected error occurred."});
      setLoading(false);
    }
  }
   const handleButtonClick = (e) => {
    e.preventDefault();
    fileInputRef.current?.click(); // Opens file dialog
  };

  useEffect(() => {
  setColumns([
    {
      id: "OnHold",
      title: "OnHold",
      icon: <PlayCircle className="h-5 w-5 text-blue-500" />,
      projects: projectList?.OnHold
        ?.filter(project => project?.project?.isActive)
        ?.map(project => project.project) || []
    },
    {
      id: "InProgress",
      title: "InProgress",
      icon: <ListTodo className="h-5 w-5 text-gray-500" />,
      projects: projectList?.InProgress
        ?.filter(project => project?.project?.isActive)
        ?.map(project => project.project) || []
    },
    {
      id: "Completed",
      title: "Completed",
      icon: <Check className="h-5 w-5 text-green-500" />,
      projects: projectList?.Completed
        ?.filter(project => project?.project?.isActive)
        ?.map(project => project.project) || []
    },
    {
      id: "Draft",
      title: "Draft",
      icon: <Check className="h-5 w-5 text-green-500" />,
      projects: projectList?.Draft
        ?.filter(project => project?.project?.isActive)
        ?.map(project => project.project) || []
    }
  ]);
}, [toggleView, projectList, dispatch]);
const categorizedProjects = {
  OnHold: projectList?.OnHold
    ?.filter(project => project?.project?.isActive)
    ?.map(project => project.project) || [],
    
  InProgress: projectList?.InProgress
    ?.filter(project => project?.project?.isActive)
    ?.map(project => project.project) || [],
    
  Completed: projectList?.Completed
    ?.filter(project => project?.project?.isActive)
    ?.map(project => project.project) || [],
    
  Draft: projectList?.Draft
    ?.filter(project => project?.project?.isActive)
    ?.map(project => project.project) || [],
    
  Trash: projectList?.Trash
    ?.filter(project => !project?.project?.isActive)
    ?.map(project => project.project) || []
};

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OnHold":
        return "bg-red-100 dark:bg-red-900/20";
      case "InProgress":
        return "bg-orange-100 dark:bg-orange-900/20";
      case "On Hold":
        return "bg-red-100 dark:bg-red-900/20";
      case "In Progress":
        return "bg-orange-100 dark:bg-orange-900/20";
      case "Completed":
        return "bg-green-100 dark:bg-green-900/20";
      case "Draft":
        return "bg-blue-100 dark:bg-blue-900/20";
      case "Trash":
        return "bg-gray-100 dark:bg-gray-900/10";
      default:
        return "";
    }
  };

  const handleViewTasks = (projectId: string) => {
    navigate(`/projects/view/${projectId}`);
  };

  const handleProjectClick = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  const handleDeleteProject = async (projectId: string) => {
    await dispatch(DeleteProjects(projectId))
      .unwrap()
      .then((res) => {
        toast.success("Project deleted successfully");
        getProjectsData();
      });
  };

  const onDragEnd = async (result: any) => {
    try {
      if(!permissions["Project Management"]?.find((permission) => permission?.Permissions.name === "can edit project status")?.permission){
        toast.error("Status Updation failed",{
          description:"you have no premission to change project status"
        })
        return
      }
      const { source, destination } = result;
  
      if (!destination) return;
  
      const sourceStatus = source.droppableId;
      const destStatus = destination.droppableId;
  
      await changeProjectStatus({
        projectId: result.draggableId,
        status: destStatus,
      });
    } catch (error: any) {
      
    }
  };
  const getColumnTasks = (columnId: string) => {
    return projects.filter((project) => {
      if (columnId === "OnHold") {
        return project.status === "OnHold";
      }
      return project.status === columnId;
    });
  };
  const handleCardClick = (projectId: string, event: React.MouseEvent) => {
    // Prevent navigation when clicking the delete button
    if ((event.target as HTMLElement).closest(".delete-button")) {
      event.stopPropagation();
      return;
    }
    navigate(`/projects/${projectId}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const getRandomBackgroundColor = (status: string) => {
    switch (status) {
      case "OnHold":
        return "bg-red-500/30";
      case "InProgress":
        return "bg-orange-500/30";
      case "Completed":
        return "bg-green-500/30";
      case "Draft":
        return "bg-blue-500/30";
      default:
        return "bg-gray-500/30";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-300/70 text-red-700/70 dark:bg-red-900/70 dark:text-red-300/70";
      case "Medium":
        return "bg-yellow-300/70 text-yellow-700/70 dark:bg-yellow-900/70 dark:text-yellow-300/70";
      case "Low":
        return "bg-green-300/70 text-green-700/70 dark:bg-green-900/70 dark:text-green-300/70";
      default:
        return "bg-gray-300/70 text-gray-700/70 dark:bg-gray-900/70 dark:text-gray-300/70";
    }
  };

  const bgColor = (project) => {
    switch (true) {
      case parseFloat(project?.projectProgress?.replace('%','')) < 50:
        return "bg-[#4B961F]/70";
      case parseFloat(project?.projectProgress?.replace('%','')) > 50 && parseFloat(project?.projectProgress?.replace('%','')) <= 70:
        return "bg-[#C6A703]/70";
        case parseFloat(project?.projectProgress?.replace('%','')) === 100:
          return "bg-[#4B961F]/70";
      case parseFloat(project?.projectProgress?.replace('%','')) > 70:
        return "bg-[#CB4E38]/70";
      default:
        return "bg-gray-200"; // Default case
    }
  };

  const progressStatus = (project) => {
    switch (true) {
      case parseFloat(project?.projectProgress?.replace('%','')) < 50:
        return "On Schedule";
      case parseFloat(project?.projectProgress?.replace('%','')) > 50 && parseFloat(project?.projectProgress?.replace('%','')) <= 70:
        return "At Risk";
      case parseFloat(project?.projectProgress?.replace('%','')) === 100:
          return "Completed";
  
      case parseFloat(project?.projectProgress?.replace('%','')) > 70:
        return "Behind Schedule";
      default:
        return "In Progress"; // Default case
    }
  };

  useEffect(() => {
    getProjectsData();
  }, [dispatch]);

  useEffect(()=>{
    if(isMobile){
      setToggleView("kanban")
    }
  },[isMobile])

  return (
     <SidebarProvider>
    <div className="min-h-screen flex w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex w-full flex-col">
        <Header/>
        <div className="flex-1 md:p-8 p-4">
          <div className="flex-1 p-8 md:relative">

            {/* <div className="flex items-center space-x-2 mb-4 text-sm">
            <div className="flex items-center">
              

              <span className="text-primary font-medium">Projects</span>
            </div>
          </div> */}
          <div className={`absolute p-6  pt-20 md:pt-6
           
            top-0 right-0 bottom-0 left-0 `}>

            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                  {district} District Projects
                </h1>
                <p className="text-muted-foreground">
                  Viewing Projects in {district} district.
                </p>
              </div>
              
            </div>
            {loading ? (
              toggleView === "list" ? <ProjectListSkeleton /> : <ProjectKanbanSkeleton />
            ) : (
              <>
                {toggleView == "list" && (
                  <DragDropContext onDragEnd={onDragEnd}>
                    <div className="rounded-md z-[100] border">
                      <Table>
                        <ProjectTableHeader />
                      </Table>
                      <Accordion
                        type="multiple"
                        // Removed the defaultValue prop to make all accordions closed by default
                        className="w-full"
                      >
                        {Object.entries(categorizedProjects).map(
                          ([status, statusProjects]) => {
                            ////console.log("status", status);
                            ////console.log("statusProjects", statusProjects);

                            return (
                              <ProjectStatusSection
                                key={status}
                                status={status}
                                projects={statusProjects}
                                onProjectClick={handleProjectClick}
                                onViewTasks={handleViewTasks}
                                onDeleteProject={handleDeleteProject}
                                getStatusColor={getStatusColor}
                              />
                            );
                          }
                        )}
                      </Accordion>
                    </div>
                  </DragDropContext>
                )}
              </>
            )}
          </div>
          </div>
        </div>
      </div>
    </div> {/* This closing div was missing */}
    </SidebarProvider>
  );
};

export default ProjectsDistrict;