import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Link, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { useEffect, useRef, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { Project } from "@/types/project";
import {
  ArchiveX,
  CaptionsOff,
  Check,
  Clock,
  Download,
  ListTodo,
  Loader2,
  PlayCircle,
  Trash2,
  List,
  LayoutGrid,
  SquareDashedKanban,
  FileText
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
// Import Tabs components
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  DeleteProjects,
  getProjects,
  ImportProjects,
  PermenentDeleteProjects,
  updateProjectStatus
} from "@/redux/slices/projectSlice";
import { useIsMobile } from "@/hooks/use-mobile";
import { Separator } from "@/components/ui/separator"; // Assuming you have a Separator component
import AdminLayout from "@/layout/pages/AdminMainLayout";

// --- Type Definitions and Skeletons (Kept consistent) ---
interface Column {
  id: string;
  title: string;
  icon: React.ReactNode;
  projects: Project[];
}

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

const ProjectListSkeleton = () => (
    <div className="rounded-md z-[100] border dark:border-gray-800 animate-pulse p-4 space-y-4">
      {[...Array(5)].map((_, i) => ( 
          <div key={i} className="flex flex-col md:flex-row items-start md:items-center space-y-2 md:space-y-0 md:space-x-4 p-4 rounded-lg bg-gray-100 dark:bg-gray-800/50">
            <div className="h-4 bg-gray-300 rounded w-1/4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/6"></div>
            <div className="h-4 bg-gray-300 rounded w-1/6"></div>
            <div className="h-4 bg-gray-300 rounded w-1/6"></div>
            <div className="h-4 bg-gray-300 rounded w-1/6 ml-auto"></div>
          </div>
        ))}
    </div>
);
const ProjectKanbanSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[...Array(4)].map((_, colIndex) => (
        <div key={colIndex} className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-6 bg-gray-300 rounded w-1/3"></div>
            <div className="ml-auto h-6 bg-gray-300 rounded-full w-1/6"></div>
          </div>
          <div className="space-y-4 h-[calc(100vh-200px)] min-h-[300px] overflow-hidden p-1">
            {[...Array(3)].map((_, cardIndex) => (
              <ProjectCardSkeleton key={cardIndex} />
            ))}
          </div>
        </div>
      ))}
    </div>
);
// ---------------------------------------------


const Projects = () => {
  const isMobile = useIsMobile();
  const projectList = useAppSelector((state) => state?.project?.projects);
  const permissions = useAppSelector((state)=>state.permission?.permissions)
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [importloading, setimportLoading] = useState(false);
  const [formDataSave,setFormDataSave]= useState(null)
  const [selectedKey,setSelectedKey]=useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [apiResponseData, setApiResponseData] = useState(null);
  const [importing, setImporting] = useState(false);
  const [toggleView, setToggleView] = useState<string>("list"); // list or kanban
  const [activeTab, setActiveTab] = useState<string>("All");

  // --- Utility Functions (Keep as is) ---
  const getProjectsData = async () => {
    setLoading(true);
    try {
      await dispatch(getProjects()).unwrap();
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const changeProjectStatus = async ({ projectId, status }) => {
    // ... (Keep existing implementation)
    try {
      const res = await dispatch(updateProjectStatus({ projectId, status })).unwrap();
  
      if (res.success === false) {
        throw new Error(res.error || "Status update failed");
      }
  
      toast.success("Project status updated successfully");
      getProjectsData();
    } catch (error) {
      console.error(`Failed to update status to "${status}"`, error);
  
      toast.error("Status Changing Failed", {
        description: error?.error || "An unexpected error occurred.",
      });
  
      throw error;
    }
  };

  const handleImport = async (formData) => {
    // ... (Keep existing implementation)
    setIsModalOpen(true);
    setModalLoading(true);
    try {
      const response = await dispatch(ImportProjects({ data: formData })).unwrap();
      const keys = Object.entries(response.keys).map(([key, value]) => ({key,value}));
      setApiResponseData(keys);
    } catch (error) {
      console.error("Import Error:", error);
      toast.error("Failed to import projects", {
        description: error || "An unexpected error occurred."
      });
      setIsModalOpen(false);
    } finally {
      setModalLoading(false);
    }
  };

  const handleButtonClick = (e) => {
    e.preventDefault();
    fileInputRef.current?.click();
  };

  const handleViewTasks = (projectId: string) => {
    navigate(`/projects/view/${projectId}`);
  };

  const handleProjectClick = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  const handleDeleteProject = async (projectId: string) => {
    // ... (Keep existing implementation)
    try{
      await dispatch(DeleteProjects(projectId))
        .unwrap()
        .then((res) => {
          toast.success("Project moved to trash successfully");
          getProjectsData();
        });
        }catch(error){
          console.log(error);
          toast.error("Failed to move project to trash");
        }
  };

  const handleDeleteProjectPermenet = async (projectId: string) => {
    // ... (Keep existing implementation)
    try{
      await dispatch(PermenentDeleteProjects(projectId))
        .unwrap()
        .then((res) => {
          toast.success("Project permanently deleted");
          getProjectsData();
        });
      }catch(error){
        console.log("error",error);
        toast.error("Project deletion failed",{description:error.error})
      }
  };

  const onDragEnd = async (result: any) => {
    // ... (Keep existing implementation)
    try {
      if(!permissions["Project Management"]?.find((permission) => permission?.Permissions.name === "can edit project status")?.permission){
        toast.error("Status Updation failed",{
          description:"you have no premission to change project status"
        })
        return
      }
      const { source, destination } = result;
  
      if (!destination) return;
  
      const destStatus = destination.droppableId;
  
      await changeProjectStatus({
        projectId: result.draggableId,
        status: destStatus,
      });
    } catch (error: any) {
      // Error handled inside changeProjectStatus
    }
  };

  const handleCardClick = (projectId: string, event: React.MouseEvent) => {
    // ... (Keep existing implementation)
    if ((event.target as HTMLElement).closest(".action-button")) {
      event.stopPropagation();
      return;
    }
    navigate(`/projects/${projectId}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  
  // --- Modern Color/Icon Scheme for Status ---
  const getStatusVisuals = (status: string) => {
    switch (status) {
      case "OnHold":
      case "On Hold":
        return { 
          bg: "bg-amber-100 dark:bg-amber-900/20", 
          border: "border-amber-500", 
          text: "text-amber-600 dark:text-amber-400", 
          icon: <PlayCircle className="h-4 w-4" /> 
        };
      case "InProgress":
      case "In Progress":
        return { 
          bg: "bg-blue-100 dark:bg-blue-900/20", 
          border: "border-blue-500", 
          text: "text-blue-600 dark:text-blue-400", 
          icon: <ListTodo className="h-4 w-4" /> 
        };
      case "Completed":
        return { 
          bg: "bg-green-100 dark:bg-green-900/20", 
          border: "border-green-500", 
          text: "text-green-600 dark:text-green-400", 
          icon: <Check className="h-4 w-4" /> 
        };
      case "Draft":
        return { 
          bg: "bg-gray-100 dark:bg-gray-700/20", 
          border: "border-gray-500", 
          text: "text-gray-600 dark:text-gray-400", 
          icon: <FileText className="h-4 w-4" /> 
        };
      case "Trash":
        return { 
          bg: "bg-red-50 dark:bg-red-900/10", 
          border: "border-red-400", 
          text: "text-red-500 dark:text-red-400", 
          icon: <Trash2 className="h-4 w-4" /> 
        };
      case "All":
        return { 
          bg: "bg-primary-100 dark:bg-primary-900/20", 
          border: "border-primary", 
          text: "text-primary dark:text-primary-400", 
          icon: <SquareDashedKanban className="h-4 w-4" /> 
        };
      default:
        return { 
          bg: "bg-gray-50 dark:bg-gray-900/10", 
          border: "border-gray-200", 
          text: "text-gray-600 dark:text-gray-300",
          icon: <SquareDashedKanban className="h-4 w-4" />
        };
    }
  };

  const getPriorityColor = (priority: string) => {
    // ... (Keep existing implementation)
    switch (priority) {
      case "High":
        return "bg-red-50 text-red-700 dark:bg-red-900/70 dark:text-red-300";
      case "Medium":
        return "bg-amber-50 text-amber-700 dark:bg-amber-900/70 dark:text-amber-300";
      case "Low":
        return "bg-green-50 text-green-700 dark:bg-green-900/70 dark:text-green-300";
      default:
        return "bg-gray-50 text-gray-700 dark:bg-gray-900/70 dark:text-gray-300";
    }
  };

  // Progress Bar Colors (Keep as is)
  const getProgressStyles = (project) => {
    const progress = parseFloat(project?.projectProgress?.replace('%',''));
    switch (true) {
      case progress < 50:
        return { color: "bg-blue-500", status: "Starting" };
      case progress >= 50 && progress < 100:
        return { color: "bg-amber-500", status: "Mid-way" };
      case progress === 100:
        return { color: "bg-green-500", status: "Completed" };
      default:
        return { color: "bg-gray-400", status: "Pending" };
    }
  };

  const handleProceed = async (selectedKey) => {
    // ... (Keep existing implementation)
    setImporting(true); 
    try {
        const response = await dispatch(ImportProjects({data:formDataSave,param:selectedKey})).unwrap();
        getProjectsData();
         setTimeout(() => {
              setLoading(false);
              toast.success(
                `File imported succesfully`
              );
            }, 2000);
            navigate(`/projects/${response?.projectId}`)
      } catch (error) {
  
        console.error("Import Error:", error);
        toast.error("Failed to import projects",{description:error || "An unexpected error occurred."});
        setLoading(false);
      }
      finally {
        setImporting(false);
      setIsModalOpen(false); 
    }
  };
  // ---------------------------------------------

  // --- State Setup & Categorization ---
  const [columns, setColumns] = useState<Column[]>([]);

  const allStatuses = ["OnHold", "InProgress", "Completed", "Draft", "Trash"];

  const categorizedProjects = allStatuses.reduce((acc, status) => {
    acc[status] = projectList?.[status]
      ?.filter(project => project?.project?.isActive === (status !== "Trash"))
      ?.map(project => project.project) || [];
    return acc;
  }, {} as Record<string, Project[]>);


  // Compute 'All' active projects
  const allActiveProjects = [
    ...categorizedProjects.OnHold,
    ...categorizedProjects.InProgress,
    ...categorizedProjects.Completed,
    ...categorizedProjects.Draft,
  ].sort((a, b) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime());


  useEffect(() => {
    getProjectsData();
  }, [dispatch]);

  // Update columns for Kanban and List view
  useEffect(() => {
    setColumns([
      { id: "InProgress", title: "In Progress", ...getStatusVisuals("InProgress"), projects: categorizedProjects.InProgress },
      { id: "OnHold", title: "On Hold", ...getStatusVisuals("OnHold"), projects: categorizedProjects.OnHold },
      { id: "Completed", title: "Completed", ...getStatusVisuals("Completed"), projects: categorizedProjects.Completed },
      { id: "Draft", title: "Draft", ...getStatusVisuals("Draft"), projects: categorizedProjects.Draft },
    ]);

    if(isMobile){
      setToggleView("kanban")
    }
  }, [projectList, isMobile]);


  // Function to get projects for the current active tab
  const getProjectsForTab = (tab: string): Project[] => {
    if (tab === "All") return allActiveProjects;
    return categorizedProjects[tab] || [];
  };
  
  // --- Compact & Information-Dense List Card Component ---
  interface ProjectListCardProps {
    project: Project;
    onProjectClick: (id: string, e: React.MouseEvent) => void;
    onDeleteProject: (id: string) => void;
    permenentDelete: (id: string) => void;
    isDraggable?: boolean;
    dragProvided?: any;
    isTrash: boolean;
  }

  const ProjectListCard: React.FC<ProjectListCardProps> = ({ 
    project, 
    onProjectClick, 
    onDeleteProject, 
    permenentDelete, 
    isDraggable, 
    dragProvided,
    isTrash 
  }) => {
    const { color, status: progressStatus } = getProgressStyles(project);
    const statusVisuals = getStatusVisuals(project.status);
    const DueDate = project?.expectedCompletion === "0001-01-01T00:00:00Z" 
        ? "N/A" 
        :project.expectedCompletion? format(new Date(project.expectedCompletion), 'dd-MMM-yyyy'):"N/A";

    return (
      <Card
        ref={isDraggable ? dragProvided?.innerRef : null}
        {...(isDraggable ? dragProvided?.draggableProps : {})}
        {...(isDraggable ? dragProvided?.dragHandleProps : {})}
        onClick={(e) => onProjectClick(project?.ID.toString(), e)}
        className={`
          relative p-4 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer 
          dark:bg-gray-900/50 dark:border-gray-800 border-l-4 
          ${statusVisuals.border}
        `}
      >
        <div className="flex flex-col md:grid md:grid-cols-10 gap-2 items-center">
          
          {/* Column 1: Status Badge & ID (Col Span 1) */}
          <div className="md:col-span-1 flex flex-col items-start w-full md:w-auto">
            <span className="text-xs font-mono text-muted-foreground/60">#{project?.ID}</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={`mt-1 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusVisuals.bg} ${statusVisuals.text}`}>
                      {statusVisuals.icon}
                      <span className="hidden sm:inline">{project.status === "OnHold" ? "Hold" : project.status}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Project Status: {project.status}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          
          {/* Column 2: Project Name (Col Span 3) */}
          <div className="md:col-span-3 flex flex-col items-start w-full">
            <h3 className="font-bold text-base line-clamp-2 hover:text-primary transition-colors">
              {project?.name}
            </h3>
          </div>

          {/* Column 3: Priority & Contractor (Col Span 2) */}
          <div className="md:col-span-2 flex flex-col items-start w-full text-sm">
            <p className="text-xs text-muted-foreground">Priority / Contractor</p>
            <div className="flex items-center gap-2 mt-1">
              <span
                  className={`px-3 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(project?.priority)}`}
                >
                  {project?.priority || "N/A"}
              </span>
              <span className="text-sm font-medium text-foreground/80">{project?.contractor?.firstname || "N/A"}</span>
            </div>
          </div>

          {/* Column 4: Progress (Col Span 2) */}
          <div className="md:col-span-2 flex flex-col justify-center w-full">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className={`${color} w-2 h-2 rounded-full`}></div>
                <span className="text-muted-foreground font-medium">
                  {progressStatus}
                </span>
              </div>
              <span className="text-foreground font-semibold">
                {project?.projectProgress}
              </span>
            </div>
            <Progress
              value={parseFloat(project?.projectProgress?.replace('%',''))}
              className="h-2 mt-1"
              color={color}
            />
          </div>

          {/* Column 5: Due Date & District (Col Span 1) */}
          <div className="md:col-span-1 flex flex-col items-end w-full text-sm">
            <p className="text-xs text-muted-foreground">Due Date</p>
            <div className="flex items-center gap-1 text-sm font-semibold text-foreground/80 mt-1">
                <span>{DueDate}</span>
            </div>
            <span className="text-xs text-muted-foreground mt-1">{project?.district || "N/A"}</span>
          </div>

          {/* Column 6: Actions (Col Span 1) */}
          <div className="md:col-span-1 flex justify-end items-center gap-2 w-full">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="action-button h-8 w-8 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewTasks(project?.ID.toString());
                    }}
                  >
                    <ListTodo className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View Tasks</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {isTrash ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="action-button h-8 w-8"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete 
                      <span className="font-bold text-foreground"> {project?.name}</span> and all related data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="action-button" onClick={(e) => e.stopPropagation()}>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                        className="action-button bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => permenentDelete(project?.ID.toString())}
                    >
                        Delete Permanently
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="action-button h-8 w-8 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Move to Trash?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will move <span className="font-bold text-foreground"> {project?.name}</span> to the trash. You can restore it later.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="action-button" onClick={(e) => e.stopPropagation()}>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                        className="action-button"
                        onClick={() => onDeleteProject(project?.ID.toString())}
                    >
                        Move to Trash
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      </Card>
    );
  };
  // ---------------------------------------------


  return (
     <AdminLayout>
        <div className="flex-1 md:py-8 py-4">
          <div className="flex-1 md:relative">

              <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <AlertDialogContent>
    {modalLoading || importing ? (
      <div className="flex flex-col items-center justify-center p-8">
        <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
        <p className="mt-4 text-sm text-gray-500">{modalLoading&&"Processing files..."}{importing&&"Importing ..."}</p>
      </div>
    ) : (
      <>
        <AlertDialogHeader>
          <AlertDialogTitle>Select Project Cost Key</AlertDialogTitle>
          <AlertDialogDescription>
            Please choose the key that represents the project cost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="py-4">
         <Select
            onValueChange={(value) => setSelectedKey(value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a key" />
            </SelectTrigger>
            <SelectContent>
              {apiResponseData?.map((key) => (
                <SelectItem key={key.key} value={key.key}>
                  {`${key.key} : ${key.value}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setIsModalOpen(false)}>Cancel</AlertDialogCancel>
           <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleProceed(selectedKey)}}
              disabled={!selectedKey} 
            >
              Proceed
            </AlertDialogAction>
        </AlertDialogFooter>
      </>
    )}
  </AlertDialogContent>
              </AlertDialog>

          <div className={`absolute py-6 pt-20 md:pt-6 top-0 right-0 bottom-0 left-0 `}>

            {/* --- TOP HEADER BAR: Command Center --- */}
            <div className="sticky top-0 z-10 bg-background pt-0 pb-4"> 
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">
                    Project Command Center
                  </h1>
                  <p className="text-muted-foreground text-sm mt-1">
                    Overview and status management of all projects.
                  </p>
                </div>
                
                {/* Right-side Actions and Toggle */}
                <div className="flex items-center gap-3">
                   {/* View Toggle */}
                  {!isMobile && (
                    <div className="flex rounded-lg border dark:border-gray-800 p-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              onClick={() => setToggleView("list")}
                              variant={toggleView === "list" ? "secondary" : "ghost"}
                              size="sm"
                              className="w-10"
                            >
                              <List className="w-5 h-5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>List View</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              onClick={() => setToggleView("kanban")}
                              variant={toggleView === "kanban" ? "secondary" : "ghost"}
                              size="sm"
                              className="w-10"
                            >
                              <LayoutGrid className="w-5 h-5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Kanban View</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  )}
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">   
                    {permissions["MPP File Management"]?.find((permission)=>permission?.Permissions?.name=="can import mpp files")?.permission &&<TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            className="cursor-pointer"
                            onClick={handleButtonClick}
                          >
                            {!importloading ? (
                              <Download className="w-4 h-4" />
                            ) : (
                              <span className="flex gap-2 items-center"><Loader2 className="animate-spin h-4 w-4"/></span>
                            )}
                            <span className="ml-2 hidden sm:inline">Import</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Import new Project</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>}
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={async (e) => {
                        setimportLoading(true);
                        if (!e.target.files || e.target.files.length === 0) {
                          setimportLoading(false);
                          toast.error("No files selected");
                          return;
                        }
                        const files = Array.from(e.target.files);
                        const formData = new FormData();
                        files.forEach((file) => {
                          formData.append("file", file);
                        });
                        setFormDataSave(formData)
                        try {
                          await handleImport(formData);
                        } catch (error) {
                          console.error("Import Error:", error);
                          toast.error("Failed to import projects");
                        } finally {
                          setimportLoading(false);
                          e.target.value = "";
                        }
                      }}
                      accept="*/*"
                    />

                    {permissions["Project Management"]?.find((permission)=>permission?.Permissions?.name=="can create project")?.permission && (
                      <Button
                        onClick={() => navigate("/projects/create")}
                        className="highlight-button"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        New Project
                      </Button>
                    )}
                  </div>
                  
                 
                </div>
              </div>
              <Separator className="mt-4" />
            </div>

            {/* --- Project Views --- */}
            {loading ? (
              toggleView === "list" ? <ProjectListSkeleton /> : <ProjectKanbanSkeleton />
            ) : (
              <>
                {/* List View with Tabs */}
                {toggleView === "list" && (
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-4">
                    <TabsList className="grid w-full sm:w-fit grid-cols-3 sm:grid-cols-6 mb-4 h-auto bg-gray-100 dark:bg-gray-800">
                      <TabsTrigger value="All" className="text-xs sm:text-sm">All ({allActiveProjects.length})</TabsTrigger>
                      <TabsTrigger value="InProgress" className="text-xs sm:text-sm">In Progress ({categorizedProjects.InProgress.length})</TabsTrigger>
                      <TabsTrigger value="OnHold" className="text-xs sm:text-sm">On Hold ({categorizedProjects.OnHold.length})</TabsTrigger>
                      <TabsTrigger value="Completed" className="text-xs sm:text-sm">Completed ({categorizedProjects.Completed.length})</TabsTrigger>
                      <TabsTrigger value="Draft" className="text-xs sm:text-sm">Draft ({categorizedProjects.Draft.length})</TabsTrigger>
                      <TabsTrigger value="Trash" className="text-xs sm:text-sm">Trash ({categorizedProjects.Trash.length})</TabsTrigger>
                    </TabsList>
                    
                    {/* Render content for each tab */}
                    {["All", "OnHold", "InProgress", "Completed", "Draft", "Trash"].map((status) => (
                      <TabsContent value={status} key={status} className="mt-0">
                        <DragDropContext onDragEnd={onDragEnd}>
                        <div className="space-y-3 pt-2">
                          <Droppable droppableId={status}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.droppableProps}
                                  className="space-y-3 pb-8"
                                >
                                  {getProjectsForTab(status).length > 0 ? (
                                    getProjectsForTab(status).map((project, index) => (
                                      <Draggable 
                                        key={project.ID} 
                                        draggableId={project.ID.toString()} 
                                        index={index}
                                        isDragDisabled={status === "All" || status === "Trash"}
                                      >
                                        {(dragProvided) => (
                                          <ProjectListCard
                                            key={project?.ID}
                                            project={project}
                                            onProjectClick={handleCardClick}
                                            onDeleteProject={handleDeleteProject}
                                            permenentDelete={handleDeleteProjectPermenet}
                                            isDraggable={true}
                                            dragProvided={dragProvided}
                                            isTrash={status === "Trash"}
                                          />
                                        )}
                                      </Draggable>
                                    ))
                                  ) : (
                                    <Card className="p-10 text-center text-muted-foreground dark:bg-gray-900/50">
                                      No projects found in "{status === "All" ? "All Active" : status}" status.
                                    </Card>
                                  )}
                                  {provided.placeholder}
                                </div>
                              )}
                            </Droppable>
                          </div>
                          </DragDropContext>
                      </TabsContent>
                    ))}
                  </Tabs>
                )}

                {/* Kanban View (Refined Styling) */}
                {toggleView === "kanban" && (
                  <div className="mt-4">
                    <DragDropContext onDragEnd={onDragEnd}>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {columns.map((column) => {
                          const isEmpty = column?.projects?.length === 0;
                          const columnVisuals = getStatusVisuals(column.id);

                          return (
                            <div key={column.id} className="space-y-4">
                              {/* Kanban Column Header */}
                              <div className={`flex items-center gap-2 text-lg font-semibold border-b pb-2 ${columnVisuals.text}`}>
                                {columnVisuals.icon}
                                <h4 className="font-medium">{column.title}</h4>
                                <span className={`ml-auto px-3 py-1 rounded-full text-xs font-normal ${columnVisuals.bg} dark:bg-gray-800`}>
                                  {column?.projects?.length}
                                </span>
                              </div>

                              <Droppable droppableId={column?.id}>
                                {(provided) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`group space-y-4 h-[calc(100vh-280px)] min-h-[300px] overflow-y-auto p-2 rounded-lg ${columnVisuals.bg} border-t-2 border-dashed ${columnVisuals.border.replace('border', 'border-t')}`}
                                  >
                                    {isEmpty ? (
                                      <Card className="bg-white/50 dark:bg-gray-950/20 shadow-none border-dashed border-gray-300 dark:border-gray-700">
                                        <CardContent className="p-4 space-y-3">
                                          <div className="flex flex-col gap-4 justify-center items-center h-[172px]">
                                            <CaptionsOff strokeWidth={1} size={40} className="text-gray-400"/>
                                            <span className="text-xs text-gray-500">
                                              No Projects in This Status
                                            </span>
                                            {column?.title !== "Draft" && (
                                              <span className="text-[11px] text-gray-400">
                                                Drag & Drop Here
                                              </span>
                                            )}
                                          </div>
                                        </CardContent>
                                      </Card>
                                    ) : (
                                      column?.projects?.map((project, index) => {
                                        const { color, status: progressStatus } = getProgressStyles(project);

                                        return (
                                        <Draggable
                                          key={project?.ID}
                                          draggableId={project?.ID.toString()}
                                          index={index}
                                        >
                                          {(provided, snapshot) => (
                                            <div
                                              ref={provided.innerRef}
                                              {...provided.draggableProps}
                                              {...provided.dragHandleProps}
                                              style={{
                                                ...provided?.draggableProps.style,
                                                opacity: snapshot?.isDragging ? 0.8 : 1,
                                                marginBottom: '16px',
                                                zIndex: snapshot?.isDragging ? 200 : 100
                                              }}
                                              onClick={(e) => handleCardClick(project?.ID.toString(), e)}
                                              className="cursor-pointer relative group"
                                            >
                                              {/* Project Card Content (Kanban version - kept clean) */}
                                                <Card
                                                    className={`transition-colors duration-200 hover:shadow-xl dark:bg-gray-950/90 border-l-4 ${columnVisuals.border}`}
                                                  >
                                                      <CardContent className="p-4 space-y-3">
                                                      <div className="flex justify-between items-center">
                                                          <h1 className="font-semibold text-xs text-gray-600 dark:text-gray-400">
                                                            #
                                                            {project?.ID}
                                                          </h1>
                                                          <span
                                                            className={`px-3 py-0.5 rounded-full text-[10px] font-medium ${getPriorityColor(project?.priority)}`}
                                                          >
                                                            {project?.priority || "N/A"}
                                                          </span>
                                                        </div>
                                                        <h5 className="font-bold line-clamp-2 text-sm text-foreground">
                                                            {project?.name}
                                                        </h5>
                                                        <div className="flex flex-wrap gap-2 text-[11px]">
                                                          <span className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 px-2 py-1 rounded-full">
                                                            {project?.contractor?.firstname || "N/A"}
                                                          </span>
                                                          <span className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 px-2 py-1 rounded-full">
                                                            {project?.district || "N/A"}
                                                          </span>
                                                        </div>
                                                        <div className="space-y-2 text-sm">
                                                          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                                            <Clock className="h-4 w-4 text-primary"/>
                                                            <span className="text-xs">
                                                              Due: {project?.expectedCompletion == "0001-01-01T00:00:00Z" ? "N/A" : format(new Date(project?.expectedCompletion), 'dd-MMM-yyyy')}
                                                            </span>
                                                            <span className="ml-auto text-xs font-medium">
                                                              {project?.timeAllocated}
                                                            </span>
                                                          </div>
                                                          <div className="flex flex-col gap-1">
                                                            <div className="flex items-center justify-between text-xs">
                                                              <div className="flex items-center gap-2">
                                                                <div className={`${color} w-3 h-3 rounded-full`}></div>
                                                                <span className="text-muted-foreground font-medium">
                                                                  {progressStatus}
                                                                </span>
                                                              </div>
                                                              <span className="text-muted-foreground font-semibold">
                                                                {project?.projectProgress}
                                                              </span>
                                                            </div>
                                                            <Progress
                                                              value={parseFloat(project?.projectProgress?.replace('%',''))}
                                                              className="h-2"
                                                              color={color}
                                                            />
                                                          </div>
                                                        </div>
                                                      </CardContent>
                                                    </Card>
                                            </div>
                                          )}
                                        </Draggable>
                                      );})
                                    )}
                                    {provided.placeholder}
                                  </div>
                                )}
                              </Droppable>
                            </div>
                          );
                        })}
                      </div>
                    </DragDropContext>
                  </div>
                )}
              </>
            )}
          </div>
          </div>
        </div>
      </AdminLayout>
  );
};

export default Projects;