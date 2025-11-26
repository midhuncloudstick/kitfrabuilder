import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ProjectDetailsTable } from "@/components/ProjectDetailsTable";
import { MilestonesTable } from "@/components/MilestonesTable";
import { TasksTable } from "@/components/TasksTable";
import { TaskNotes } from "@/components/TaskNotes";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import Header from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ChevronRight, Edit2, LoaderCircle, Search, Trash2, X } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { StaffTable } from "@/components/StaffsTable";
import UpdateSection from "@/components/Updates";
import { Task, Tickets } from "@/samples/SampleDatas";
import { TicketListTable } from "@/components/TicketListTable";
import { TicketList } from "@/components/TicketList";
import { Pagination } from "@/components/Pagination";
import { Input } from "@/components/ui/input";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  CreateProjectUpdate,
  DeleteProjects,
  getProjecthistory,
  getProjectsByid,
  getProjectUpdate
} from "@/redux/slices/projectSlice";
import { number } from "zod";
import { GetMilestonOfProjectid } from "@/redux/slices/milestoneSlice";
import { useAppSelector } from "@/redux/hooks";
import { Project } from "@/types/project";
import { getTasks } from "@/redux/slices/TaskSlice";
import { getTickets } from "@/redux/slices/TicketSlice";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const defaultProject = {
  name: "Commercial Complex Development",
  description: "State-of-the-art commercial complex development project",
  status: "On Hold",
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
  timestamp: new Date().toISOString()
};
interface History {
  id: string;
  Taskname: string;
  created_at: string;
  author: {
    name: string;
    avatar?: string;
  };
}
interface projectHistory {
  message: any[];
  success: boolean;
  id?: string;
  Taskname?: string;
  created_at?: string;
  // author?: {
  //   name: string;
  //   avatar?: string;
  // };
}

const now = new Date();

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  

  const dispatch = useDispatch<AppDispatch>();
 const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
  const milstonelist = useAppSelector((state) => state.mileston.milestones);
  const projectData = useAppSelector((state) => state?.project?.ProjectDetial);
  const ticketList = useAppSelector((state) => state?.ticket?.Tickets);
  const currentPage = useAppSelector((state) => state.ticket.page);
  const totalPages = useAppSelector((state) => state.ticket.total_pages);
  const limit = useAppSelector((state) => state.ticket.limit);
    const permissions = useAppSelector((state) => state.permission?.permissions);
      const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);
   const canListTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list tasks"
  )?.permission;
  const pagelimit = 5;
    const loading = useAppSelector((state) => state.project?.loading);
  const navigate = useNavigate();

  const [project, setProject] = useState<Project>(null);

  const [milestones, setMilestones] = useState<any[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("updates");
  const [isUpdateAddOpen,setIsUpdateAddOpen]= useState(false)
  const [iscancel,setIscancel]= useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
      const [confirmProjectName, setConfirmProjectName] = useState("");

  
  const canAddUpdates = permissions["Project Update and History Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create project update"
  )?.permission;

    const canEditTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can update task"
  )?.permission;

  const canDeleteTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can delete task"
  )?.permission;

    const canCreateTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create task"
  )?.permission;

    const canChangeStatusTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can change task status"
  )?.permission;

  const canListicket = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can list support tickets")?.permission

  // const [currentPage, setCurrentPage] = useState(1);

  // const [tasks, setTasks] = useState<Task[]>(tasksview);

  const tasks = useAppSelector((state) => state.tasks.tasks);

  const projectNames: { [key: string]: string } = {
    "1": "KSITIL Office Complex",
    "2": "IT Park Phase II",
    "3": "Smart City Project",
    "4": "Cochin shipyard Complex"
  };
  const projectName = projectNames[id || ""] || "Unknown Project";

  const [historyDetail, setHistoryDetail] = useState<projectHistory[]>([]);

  const [projecthistory, setProjecthistory] = useState<projectHistory[]>([]);
  const projectHistory = useAppSelector(
    (state) => state.project.projectshistory
  );

    const getHistoryData = async () => {
        try{
          const response = await dispatch(getProjecthistory({ projectid: Number(id) })).unwrap();
        }  catch (error: any) {
        console.error("errorhbdjh",error);
        // Check for "Access denied" in different possible error structures
        if (
          error?.error?.includes("Access denied") ||
          error?.response?.data?.error?.includes("Access denied") ||
          (typeof error === 'string' && error.includes("Access denied"))
        ) {
          
          setHasAccessDeniedError(true);
        }
      }}
  

  useEffect(() => {
    if (id) {
      getHistoryData()
    }
  }, [id,projectData,ticketList]);

  // useEffect(() => {
  //   if (id) {
  //     dispatch(
  //       getProjecthistory({
  //         projectid: Number(id),
  //       })
  //     );
  //   }
  // }, [id]);

  // const ProjectTickets = Tickets.filter(
  //   (ticket) => ticket.projectName == projectName
  // );

  // const filteredticket = ProjectTickets.filter((staff) =>
  //   Object.values(staff).some((value) =>
  //     value.toString().toLowerCase().includes(searchQuery.toLowerCase())
  //   )
  // );

  // const paginatedTickets = useMemo(() => {
  //   return filteredticket.slice(
  //     (currentPage - 1) * itemsPerPage,
  //     currentPage * itemsPerPage
  //   );
  // }, [filteredticket, currentPage, itemsPerPage]);

  const getmilestone = () => {
    try {
      dispatch(GetMilestonOfProjectid({ projectid: id }));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const getTicketData = async (page?: number) => {
    try {
      const response = await dispatch(
        getTickets({
          projectid: Number(id),
          limit: pagelimit,
          page: page,
          search: searchQuery
        })
      ).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.error || error));
    }
  };

  const getprojectdetial = async () => {

    try {
      await dispatch(getProjectsByid(id)).unwrap();
    } catch (error) {
      if(error.status==404){
        toast.error(error?.data?.error || "Project not found");
        navigate('/projects');
        return;
      }else{
       //console.log("error",error);
        
      }

    }
  };

  useEffect(() => {
    getprojectdetial();
  }, [id]);


    const handleDeleteProject = async (projectId: string) => {
      await dispatch(DeleteProjects(projectId))
        .unwrap()
        .then((res) => {
          toast.success("Project deleted successfully");
           navigate('/projects');
        });
    };

  const handleDelete = () => {
      if (confirmProjectName === project.name) {
        handleDeleteProject(project?.ID.toString());
        setShowDeleteDialog(false);
        setConfirmProjectName("");
      } else {
        toast.error("Project name doesn't match");
      }
    };

  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
      getTicketData(1);
    }, 400); // 400ms debounce

    return () => {
      controller.abort(); // cancels previous request
      clearTimeout(delayDebounce);
    };
  }, [id, searchQuery]);

  useEffect(() => {
    setProject(projectData);
  }, [projectData]);

  const handleAddMilestone = () => {
    toast.success("Feature coming soon!");
  };

  const handleRemoveMilestone = (id: number) => {
    setMilestones(milestones.filter((m) => m.id !== id));
    toast.success("Milestone removed successfully");
  };

  // Show loading only for a brief moment while state is being initialized
  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading project details...</div>
      </div>
    );
  }

  const handleTicketSelect = (ticketId: string) => {
    setSelectedTickets((prev) =>
      prev.includes(ticketId)
        ? prev.filter((id) => id !== ticketId)
        : [...prev, ticketId]
    );
  };
  // const handleSelectAll = () => {
  //   setSelectedTickets((prev) =>
  //     prev.length === ProjectTickets.length
  //       ? []
  //       : ProjectTickets.map((t) => t.id)
  //   );
  // };

  return (
    <SidebarProvider>
    <div className="min-h-screen flex w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex w-full flex-col">
        <Header/>
        <div className="flex-1 md:p-8 p-4">
            {/* BreadCrumbs */}

            <div className="flex items-center space-x-2 mb-4 text-sm">
              <div className="flex items-center">
                <Link
                  to="/projects"
                  className="text-gray-600 hover:text-primary"
                >
                  Projects
                </Link>

                <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />

               <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to={`/projects/${id}`} className="text-primary font-medium capitalize">
                  {projectData.name.length > 20
                    ? `${projectData.name.substring(0, 20)}...`
                    : projectData.name}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p >{projectData.name}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
              </div>
            </div>
            <div className="flex flex-col space-y-8">
              <div className="flex flex-col md:flex-row">
                <div className="w-full">
                  <div className="flex items-baseline gap-2">
<h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                    {`${projectData?.name}`}
                  </h1>
                  
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you sure you want to delete this project?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This Project can be restore from trash. Please type "{project.name}" to
                          confirm.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="py-4">
                        <Input
                          placeholder="Enter project name"
                          value={confirmProjectName}
                          onChange={(e) => setConfirmProjectName(e.target.value)}
                        />
                      </div>
                      <AlertDialogFooter>
                        <AlertDialogCancel
                          onClick={() => {
                            setShowDeleteDialog(false);
                            setConfirmProjectName("");
                          }}
                        >
                          Cancel
                        </AlertDialogCancel>
                        <Button
                          variant="destructive"
                          onClick={handleDelete}
                          disabled={confirmProjectName !== project.name}
                        >
                          {loading ? (
                            <div className="flex items-center gap-2">
                              <span>Deleting</span>
                              <span className="animate-spin">
                                <LoaderCircle />
                              </span>
                            </div>
                          ) : (
                            <span>Delete Project</span>
                          )}
                        </Button>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  </div>
                  
                  <p className="text-muted-foreground">
                    View and manage project information
                  </p>
                </div>

                <div className="flex justify-end w-full 2xl:pr-10 items-center">
                  {/* <div className=" or-spacer-vertical right">
                    <div className="mask"></div>
                  </div> */}
                  {/* First Box */}
                  <div className="p-4 w-[170px] text-center">
                    <span className="text-sm font-semibold">
                      Total Fund Allocated
                    </span>
                    <p className="text-xs font-medium text-muted-foreground">
                      <span>&#8377;</span>
                      {projectData?.totalFundAllocation || 0}
                    </p>
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-9 border-l border-[#c9caca]"></div>

                  {/* Second Box */}
                  <div className="p-4 w-[170px] text-center">
                    <span className="text-sm font-semibold">Total Spend</span>
                    <p className="text-xs font-medium text-muted-foreground">
                      <span>&#8377;</span>
                      {projectData?.totalSpend || 0}
                    </p>
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-9 border-l border-[#c9caca]"></div>
                  {/* Third Box */}
                  <div className="p-4 w-[170px] text-center">
                    <span className="text-sm font-semibold">
                      Fund Remaining
                    </span>
                    <p className="text-xs font-medium text-muted-foreground">
                      <span>&#8377;</span>
                      {projectData?.fundRemaining || 0}
                    </p>
                  </div>
                  {/* <div className=" or-spacer-vertical right">
                    <div className="mask"></div>
                  </div> */}
                </div>
              </div>

              <div className="grid grid-cols-12 !mt-1 gap-8">
                <div className="col-span-12 lg:col-span-8">
                  <div className="space-y-8">
                    <Card className="p-6" id="project-information">
                      <ProjectDetailsTable setShowDeleteDialog={setShowDeleteDialog} project={project} />
                    </Card>

                    <Card className="p-6" id="project-milestones">
                      <MilestonesTable
                        projectid={id}
                        onAddMilestone={handleAddMilestone}
                        onRemoveMilestone={handleRemoveMilestone}
                      />
                    </Card>
                    <Card className="p-6" id="staff-table">
                      <StaffTable projectid={id} />
                    </Card>

                    {/* <Card className="p-6" id="project-tasks">
                      <TasksTable projectid={id} />
                    </Card> */}

                    {canListicket&&<Card className="p-6" id="project-issues">
                      <div className=" md:p-6 rounded-lg shadow-sm space-y-6">
                        <div className="flex flex-col md:flex-row items-center justify-between">
                          <h2 className="text-3xl font-bold bg-gradient-background bg-clip-text text-transparent">
                            Tickets(Issues)
                          </h2>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                            <Input
                              className="pl-9 w-[300px]"
                              placeholder="Search Tickets..."
                              onChange={(e) => setSearchQuery(e.target.value)}
                            />
                          </div>
                        </div>

                        <TicketList
                          tickets={ticketList}
                          project={projectData}
                          selectedTickets={selectedTickets}
                          onTicketSelect={handleTicketSelect}
                          // onSelectAll={handleSelectAll}
                        />

                        <Pagination
                          currentPage={currentPage}
                          itemsPerPage={pagelimit}
                          totalPages={totalPages}
                          onPageChange={getTicketData}
                        />
                      </div>
                    </Card>}
                  </div>
                </div>

                <div className="col-span-12 lg:col-span-4 ">
                  <div className="sticky top-20">
                    <Card className="p-3" id="project-files">
                      <div className="flex justify-between my-2">
                        <h2 className="text-xl font-semibold mb-4">
                          Project Updates
                        </h2>
                        {canAddUpdates&&(activeTab === "updates" && (!isUpdateAddOpen?<Button onClick={()=>setIsUpdateAddOpen(true)} className="!py-1 h-8">Add Update</Button>:<Button variant="destructive" onClick={()=>{setIscancel(true)
                          setIsUpdateAddOpen(false)
                        }} className="!py-1 h-8">Cancel</Button>))}
                      </div>

                      <Tabs
                        defaultValue="updates"
                        onValueChange={(value) => setActiveTab(value)}
                      >
                        <TabsList className="w-full">
                          <TabsTrigger value="updates" className="flex-1">
                            Updates
                          </TabsTrigger>
                          <TabsTrigger value="history" className="flex-1">
                            History
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent
                          value="updates"
                          className="mt-4 mb-4 h-full overflow-auto"
                        >
                          <UpdateSection open={isUpdateAddOpen} setOpen={setIsUpdateAddOpen} cancel={iscancel} setCancel={setIscancel}  />
                        </TabsContent>
                        <TabsContent value="history" className="mt-4">
                          <div className="text-sm text-muted-foreground max-h-[500px] overflow-auto hide-scrollbar hover-scrollbar">
                            {projectHistory ? (
                              <div className="space-y-4">
                                {Array.isArray(projectHistory) &&
                                projectHistory.length > 0 ? (
                                  projectHistory.map((projecthistory) => (
                                    <div
                                      key={projecthistory.id}
                                      className="p-4 rounded-lg glass-card space-y-2"
                                    >
                                      <div className="flex items-start gap-3">
                                        <Avatar className="h-8 w-8">
                                          <AvatarImage
                                            src={
                                              projecthistory.user.profile_image ? `${apiBaseUrl}/files/${projecthistory.user.profile_image}`: undefined
                                            }
                                            alt={
                                              projecthistory.user?.username ??
                                              "User"
                                            }
                                          />
                                          <AvatarFallback>
                                            {projecthistory.user?.firstname?.[0]?.toUpperCase() ??
                                              "U"}
                                          </AvatarFallback>
                                        </Avatar>

                                        <div className="flex-1 space-y-1">
                                          <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-gray-800 dark:text-white">
                                              {projecthistory.user?.username ??
                                                "Unknown User"}
                                            </p>

                                            <div className="flex items-center text-xs gap-2">
  {projecthistory?.created_at && !isNaN(new Date(projecthistory.created_at).getTime()) ? (
    <time className="text-sm text-muted-foreground">
      {format(new Date(projecthistory.created_at), "MMM d, yyyy 'at' hh:mm a")}
    </time>
  ) : (
    <span className="text-sm text-red-500">
      Invalid Date
    </span>
  )}
</div>
                                          </div>

                                          <p className="text-sm text-muted-foreground">
                                            <span className="font-bold">
                                              {projecthistory?.type ??
                                                "Unknown"}
                                            </span>
                                          </p>

                                          {projecthistory?.description && (
                                            <p className="text-sm text-gray-700 dark:text-gray-100/50">
                                              {projecthistory.description}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                 <div>
                          <div>
                            <div className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center gap-2 py-4">
                                {hasAccessDeniedError ? (
                                  <span className="text-red-400 !font-medium text-base">
                                    You don't have permission to view this list
                                  </span>
                                ) : (
                                  <p className="text-muted-foreground font-medium">
                                     No history available.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                                )}
                              </div>
                            ) : (
                              "history will be displayed here"
                            )}
                          </div>
                        </TabsContent>
                      </Tabs>
                      {/* <TaskNotes taskId={id || ""} /> */}
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ProjectDetails;
