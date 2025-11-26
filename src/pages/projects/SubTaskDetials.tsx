import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format, isValid } from "date-fns";
import {
  Calendar as CalendarIcon,
  CheckCircle,
  ChevronRight,
  Download,
  Eye,
  Image,
  IndianRupee,
  Loader2,
  Trash2,
  Upload,
  UserMinus,
  UserPlus,
  XCircle
} from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { TimesheetTable } from "@/components/TimesheetTable";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskNotes } from "@/components/TaskNotes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SubTaskKanbanBoard } from "@/components/SubTaskKanbanTable";
import UpdateSection from "@/components/Updates";
// import { sampleMilestones } from "@/samples/SampleDatas";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { SubTask, subtaskHistory } from "@/types/subtask";
import UpdateSubTask from "@/components/UpdateSubTask";
import Milestones from "./Milestones";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  deletedSubTaskFile,
  getDownloadUrl,
  getSubTaskById,
  getSubTaskFile,
  HistoryOfsubTaskUpdate,
  UpdateAllsubTask,
  UpdateSubTaskFileStatus
} from "@/redux/slices/subTaskSlice";
import { getAsignees, getProjectsByid } from "@/redux/slices/projectSlice";
import { deletedTaskFile } from "@/redux/slices/TaskSlice";
import { GetMilestonOfProjectid } from "@/redux/slices/milestoneSlice";
import axios from "axios";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface History {
  id: string;
  Taskname: string;
  createdAt: string;
  author: {
    name: string;
    avatar?: string;
  };
}

type FileWithPreview = File & {
  preview?: string;
};

interface SubtaskUpdate {
  ID: number | any;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: null;
  user_id: number;
  project_id: number;
  title: string;
  description: string;
  voice_messages: [];
  location: string;
  longitude: number;
  latitude: number;
  timestamp: string;
  files: [];
}
export default function SubTaskDetails() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
   const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
  const { id, taskId, subtaskId,milestoneId } = useParams();
  const [darkMode, setDarkMode] = useState(false);
  const subTasks = useAppSelector((state) => state.subtasks.subtasks);
  const selectedTask = useAppSelector((state)=>state.tasks.selectedTask)
  const [subtasks, setSubTasks] = useState<SubTask[]>(subTasks);
  const setMilestones = useAppSelector((state) => state.mileston.milestones);
  ////console.log("setMilestones", setMilestones);

  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [assigneeSelectValue, setAssigneeSelectValue] = useState<string>("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const subtaskFilesList = useAppSelector(
    (state) => state.subtasks.subTaskFiles
  );
  const [backendFiles, setBackendFiles] = useState([]);
  const [deletedFiles, setDeletedFiles] = useState([]);
  const [downloadurl, setDownloadurl] = useState("");
  const subTaskdetailList = useAppSelector(
    (state) => state.subtasks?.selectedsubTask
  );
  ////console.log("subTaskdetailList", subTaskdetailList);
  const [selectedAssignees, setSelectedAssignees] = useState<
    { id: number; username: string }[]
  >([]);
  ////console.log("selectedAssignees", selectedAssignees);
 const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [subtasklist, setSubTaskList] = useState<SubTask | null>(null);
  const projectData = useAppSelector((state) => state?.project?.ProjectDetial);
  const [dwgData, setDwgData] = useState<any | null>(null);
      const [isConverting, setIsConverting] = useState(false);
      const [zoomLevel, setZoomLevel] = useState<number>(1);
    const [iframeLoaded, setIframeLoaded] = useState(false);
    const [localLoading, setLoacalLoading] = useState(false);
          const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);

  ////console.log("deleted", deletedFiles);
 useEffect(() => {
      setIframeLoaded(false);
    }, [backendFiles]);
  const permissions = useAppSelector((state) => state.permission?.permissions);

  const canApprove = permissions["Subtask Files Management"]?.find(
    (permission) => permission?.Permissions?.name === "can approve subtask file"
  )?.permission;

   const canAddUpdates = permissions["Subtask Update and History Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create subtask update"
  )?.permission;

  

  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
    const [activeTab, setActiveTab] = useState("updates");
  const [isUpdateAddOpen,setIsUpdateAddOpen]= useState(false)
  const [iscancel,setIscancel]= useState(false)

   const canAddStaff = permissions["Project Staff Management"]?.find(
    (permission) => permission?.Permissions?.name === "can update project staff"
  )?.permission;
  const canRemoveStaff = permissions["Project Staff Management"]?.find(
    (permission) => permission?.Permissions?.name === "can delete project staff"
  )?.permission;
  const canEditSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can update subtask"
  )?.permission;


      const canCreateFile = permissions["Subtask Files Management"]?.find((permission) => permission?.Permissions.name === "can create subtask file")?.permission
  const canEdit = permissions["Subtask Files Management"]?.find((permission) => permission?.Permissions.name === "can edit user")?.permission
  const canApproveFile = permissions["Subtask Files Management"]?.find((permission) => permission?.Permissions.name === "can approve subtask file")?.permission
  const canDeleteFile = permissions["Subtask Files Management"]?.find((permission) => permission?.Permissions.name === "can delete subtask file")?.permission
      const canView = permissions["Subtask Files Management"]?.find((permission) => permission?.Permissions.name === "can view subtask file")?.permission
      const canDownload = permissions["Subtask Files Management"]?.find((permission) => permission?.Permissions.name === "can download subtask file")?.permission

      const canCreateTimesheet = permissions["Timesheet Management"]?.find((permission) => permission?.Permissions.name === "ccan create timesheet")?.permission
  const canDeleteTimesheet = permissions["Timesheet Management"]?.find((permission) => permission?.Permissions.name === "can delete timesheet")?.permission
  const canListTimesheet = permissions["Timesheet Management"]?.find((permission) => permission?.Permissions.name === "can list timesheets")?.permission

    const canListSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list subtasks"
  )?.permission;


  ////console.log("from params", taskId);
  ////console.log("from sample", subTasks[3]?.ID);

  const getAsigneesData = async () => {
    try {
      const contractorId = projectData?.contractorID;
      if (contractorId) {
        await dispatch(getAsignees(contractorId.toString())).unwrap();
      }
    } catch (error) {
      ////console.log("Error fetching asignees:", error);
    }
  };

  const getMilestoneData = async () => {
    try {
      await dispatch(GetMilestonOfProjectid({ projectid: id })).unwrap();
    } catch (error) {
      ////console.log("Error fetching milestones:", error);
    }
  };

  let sampleData = null;

  if (Array.isArray(subTasks)) {
    sampleData = subTasks.find((task) => Number(task.ID) === Number(taskId));

    ////console.log("sample", sampleData);
  } else {
    ////console.log("subTasks is not an array", subTasks);
  }

  // const [selectedAssignees, setSelectedAssignees] = useState<string[]>(
  //   sampleData?.assignees
  // );

  // In a real app, you would fetch task details from an API
  const form = useForm({
    defaultValues: subtasklist || {
      subtask_cost: "",
      subtask_name: "",
      title: "",
      subtask_description: "",
      latitude: "",
      longitude: "",
      end_date: new Date().toLocaleDateString(),
      subtask_status: "InProgress",
      start_date: new Date().toLocaleDateString(),
      subtask_priority: "Low",
      milestone_id: 0
    }, 
    mode: "onChange",
  });
  const { reset } = form;
  const startDate = form.watch("start_date");
 const subtaskData = form.getValues()

  useEffect(() => {
    ////console.log("subtask          kkkkid", subtaskId);

    if (subTaskdetailList) {
      reset({
        subtask_cost: subTaskdetailList?.subtask_cost || "",
        subtask_name: subTaskdetailList?.subtask_name || "",
        title: subTaskdetailList?.title || "",
        subtask_description: subTaskdetailList?.subtask_description || "",
        latitude: subTaskdetailList?.latitude || "",
        longitude: subTaskdetailList?.longitude || "",
        end_date: subTaskdetailList?.end_date
          ? new Date(subTaskdetailList?.end_date).toISOString()
          : new Date().toISOString(),
        subtask_status: subTaskdetailList?.subtask_status || "NotStarted",
        start_date: subTaskdetailList?.start_date
          ? new Date(subTaskdetailList?.start_date).toISOString()
          : new Date().toISOString(),
        subtask_priority: subTaskdetailList?.subtask_priority || "Medium",
        milestone_id: subTaskdetailList?.milestone_id
      });
    }
  }, [subTaskdetailList, reset]);

  useEffect(() => {
    if (subTaskdetailList) {
      setSubTaskList(subTaskdetailList);
    }
  }, [subTaskdetailList]);

  const getTaskList = () => {
    if (!subtaskId || !taskId) {
      console.error("Project ID or Task ID is missing");
      return;
    }
    try{
 dispatch(
      getSubTaskById({ subtaskid: Number(subtaskId), taskid: Number(taskId) })
    ).unwrap()
    }catch(error){
     //console.log("subErr",error);
      
      if(error.status==404){
        toast.error(error?.data?.error || "Subtask not found");
        navigate(`/projects/${id}/milestone/${milestoneId}/tasks/${taskId}`);
        return;
      }else if(error.status==403){
        navigate("/projects");
        toast.error(error?.data?.error || "Access denied");
                setHasAccessDeniedError(true);
                return;

      }else{
       //console.log("error",error);
        
      }
    }
   
     
  };

  const handleDownload = (fileName, fileUrl) => {
  toast.info(`Downloading ${fileName}`);
  
  // Create a temporary anchor element
  const link = document.createElement('a');
  link.href = fileUrl;
  
  // Set the download attribute with the desired filename
  link.download = fileName || 'download';
  
  // Append to the body (required for Firefox)
  document.body.appendChild(link);
  
  // Trigger the click event
  link.click();
  
  // Clean up
  document.body.removeChild(link);
};

  const getSubTaskFiles = () => {
    if (!subtaskId) {
      console.error("subtask ID or Task ID is missing");
      return;
    }

    dispatch(getSubTaskFile({ taskid: subtaskId }))
      .unwrap()
      .then(() => {
        ////console.log("subtask file fetched successfully");
      })
      .catch((error) => {
        console.error("Failed to fetch subtask file:", error);
      });
  };

  const handlegetUrl = async (filepath) => {
    ////console.log("reached download");
    ////console.log(filepath);
    try {
      const response = await dispatch(
        getDownloadUrl({ filepath: filepath, taskId: subtaskId })
      ).unwrap();
      ////console.log("response2", response);
      setDownloadurl(response?.file_url);
    } catch (error) {
      ////console.log("error", error);
    }
  };

  useEffect(() => {
    getTaskList();
  }, [dispatch, taskId,subtaskId]);

  // const [history, setHistory] = useState<History[]>([])
  const [subtaskhistory, setSubTaskHistory] = useState<subtaskHistory[]>([]);
  const SubTaskHistory = useAppSelector(
    (state) => state.subtasks.subTaskHistory
  );

  const getSubTaskUpdateHistory = async () =>{
    try {
       if (subtaskId && taskId) {
    await  dispatch(
        HistoryOfsubTaskUpdate({
          subtaskid: Number(subtaskId)
        })
      ).unwrap();
    }
    }catch (error: any) {
        console.error("errorhbdjh",error);
        // Check for "Access denied" in different possible error structures
        if (
          error?.error?.includes("Access denied") ||
          error?.response?.data?.error?.includes("Access denied") ||
          (typeof error === 'string' && error.includes("Access denied"))
        ) {
          
          setHasAccessDeniedError(true);
        }
      }
  }

  useEffect(() => {
    getSubTaskFiles();
   getSubTaskUpdateHistory()
  }, [subtaskId,subtasklist]);
  //   {
  //     id: "1",
  //     Taskname: "SubTask Name",
  //     createdAt: "2024-04-21 04:30 PM",
  //     author: {
  //       name: "John Doe",
  //       avatar: "/placeholder.svg"
  //     }
  //   },
  //   {
  //     id: "2",
  //     Taskname: "SubTask Name",
  //     createdAt: "2024-06-03 02:45 PM",
  //     author: {
  //       name: "Jane Smith",
  //       avatar: "/placeholder.svg"
  //     }
  //   }
  // ]);

  // Calculate progress based on status
  const getProgressValue = (status: string) => {
    switch (status) {
      case "todo":
        return 0;
      case "in_progress":
        return 50;
      case "completed":
        return 100;
      default:
        return 0;
    }
  };
  const savedTask = useAppSelector((state) => state.tasks?.saveTasks?.tasks);

  // const savedTask = useAppSelector((state) => state.project?.savedTask?.tasks[0]);
  const AsigneesList = useAppSelector((state) => state.project.assignees);
  ////console.log("AsigneesList", AsigneesList);

  const savedAsigneesList = savedTask?.assignees_ids?.map((asignee) => {
    const foundAsignee = AsigneesList?.find((a) => a.ID === asignee);
    return foundAsignee
      ? { id: foundAsignee.ID, username: foundAsignee.username }
      : null;
  });

  ////console.log("selectedAssignees", selectedAssignees);
  const progressValue = getProgressValue(form.watch("subtask_status"));

  const handleAssigneeAdd = (value: string) => {
    const newAssignee = JSON.parse(value);
    if (!selectedAssignees.some((assignee) => assignee.id === newAssignee.id)) {
      setSelectedAssignees((prev) => [...prev, newAssignee]);
      toast.success("Assignee added successfully");
    } else {
      toast.error("Assignee is already added");
    }
  };

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedAssignees((prev) =>
      prev.filter((assignee) => assignee.id !== assigneeId)
    );
    toast.success("Assignee removed successfully");
  };

  // const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   if (event.target.files) {
  //     setFiles((prev) => [...prev, ...Array.from(event.target.files || [])]);
  //     toast.success("Files uploaded successfully");
  //   }
  // };

  // const handleThumbnailChange = (
  //   event: React.ChangeEvent<HTMLInputElement>
  // ) => {
  //   if (event.target.files && event.target.files[0]) {
  //     setThumbnail(event.target.files[0]);
  //     toast.success("Thumbnail updated successfully");
  //   }
  // };

  // const handleFileDelete = (index: number) => {
  //   setFiles((prev) => prev.filter((_, i) => i !== index));
  //   toast.success("File deleted successfully");
  // };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploadFiles((prev) => [...prev, ...files]);

    const selectedFiles = files.map((file) =>
      Object.assign(file, {
        preview: URL.createObjectURL(file)
      })
    );

    setFiles((prev: FileWithPreview[]) => [...prev, ...selectedFiles]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileDelete = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);

    const updatedUploadFiles = uploadFiles.filter((_, i) => i !== index);
    setUploadFiles(updatedUploadFiles);

    // Clear input if no files left
    if (updatedFiles.length === 0 && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  const handleBackendFileDelete = (file, index: number) => {
    const updatedFiles = backendFiles.filter((_, i) => i !== index);
    setBackendFiles(updatedFiles);

    setDeletedFiles((pre) => [...pre, Number(file?.id)]);

    // Clear input if no files left
    if (updatedFiles.length === 0 && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleBackendFileDownload = (url) => {
    const getFileNameFromUrl = (url: string): string => {
      return url.split("/").pop() || "downloaded-file";
    };

    const filename = getFileNameFromUrl(url);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename; // Suggests the filename, may be ignored if CORS headers don't permit it
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    toast.success("File download started");
  };
  const handleFileDownload = (file: File) => {
    // In a real app, you would handle file download from your backend
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("File downloaded successfully");
  };

  // const handleAssigneeAdd = (value: string) => {
  //   if (!selectedAssignees.includes(value)) {
  //     setSelectedAssignees((prev) => [...prev, value]);
  //     toast.success("Assignee added successfully");
  //   }
  // };

  // const handleAssigneeRemove = (assignee: string) => {
  //   setSelectedAssignees((prev) => prev.filter((a) => a !== assignee));
  //   toast.success("Assignee removed successfully");
  // };

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newsubTask, setNewSubTask] = useState<Partial<SubTask>>({
    subtask_status: "NotStarted",
    subtask_priority: "Medium",
    milestone_id: 0,
    subtask_cost: "",
    assignees: [],
    end_date: "",
    start_date: "",
    assignees_ids: [],
    files: []
  });
  const onSubmit = async () => {
     if (!isEditing) return;
  
  // Trigger validation
  const isValid = await form.trigger();
  if (!isValid) {
    toast.error("Please fix the errors in the form");
    return;
  }
    setLoacalLoading(true)
    const isValidDate = (date: any) => date && !isNaN(new Date(date).getTime());

    const formData = new FormData();

    const newSubTaskData = {
      subtask_name: form.getValues("subtask_name"),
      subtask_description: form.getValues("subtask_description"),
      subtask_status: form.getValues("subtask_status"),
      subtask_priority: form.getValues("subtask_priority"),
      subtask_cost: form.getValues("subtask_cost"),
      end_date: isValidDate(form.getValues("end_date"))
        ? new Date(form.getValues("end_date")).toISOString()
        : "",
      start_date: isValidDate(form.getValues("start_date"))
        ? new Date(form.getValues("start_date")).toISOString()
        : "",
      milestone_id: form.getValues("milestone_id"),
      assignees_ids: selectedAssignees?.map((asignee) => {
        ////console.log("asignee", asignee);

        return Number(asignee?.id);
      })
    };

    formData.append("data", JSON.stringify(newSubTaskData));

    // if (newsubTask.subtask_thumbnail) {
    //   formData.append("subtask_thumbnail", newsubTask.subtask_thumbnail);
    // }

    // if (Array.isArray(newsubTask.files) && newsubTask.files.length > 0) {
    //   newsubTask.files.forEach((file: File) => {
    //     formData.append("files", file);
    //   });
    // }

    if (uploadFiles?.length > 0) {
      uploadFiles?.forEach((file) => {
        formData.append("files", file);
      });
    }

    if (deletedFiles?.length > 0) {
      deletedFiles.forEach(async (file) => {
        await dispatch(
          deletedSubTaskFile({ taskId: subtaskId, fileId: file.toString() })
        );
      });
    }

    try {
      ////console.log("iidddss", Number(taskId), Number(subtaskId));

      await dispatch(
        UpdateAllsubTask({
          subtaskid: subtaskId,
          taskid: taskId,
          data: formData
        })
      )
        .unwrap()
        .then(() => {
          toast.success("Subtask updated successfully");
          getTaskList();
          getSubTaskFiles();
          setFiles([]);
          setUploadFiles([]);
          setIsEditing(false);

          setIsDialogOpen(false);
          setTimeout(()=>{
                setLoacalLoading(false)

          },2000)
        });
    } catch (error) {
      console.error("Update Task Error:", error);
      setLoacalLoading(false)
      setIsEditing(false); // Exit edit mode
      form.reset(subTaskdetailList); // Revert form to initial values
      
      let errorMessage = "Failed to update task";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast.error(errorMessage);
    }

    // Reset form state
    setNewSubTask({
      subtask_status: "NotStarted",
      subtask_cost: "",
      subtask_priority: "Low",
      subtask_name: "",
      subtask_description: "",
      start_date: new Date().toISOString(),
      end_date: new Date().toISOString(),
      assignee_ids: [],
      milestone_id: null,
      subtask_thumbnail: null,
      files: []
    });

    setIsDialogOpen(false);
  };

  const getProjectDetails = async() => {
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
    getTaskList();
  }, [dispatch, taskId]);
  useEffect(() => {
    getAsigneesData();
  }, [projectData]);

  useEffect(() => {
    getProjectDetails();
    getMilestoneData();
  }, [dispatch, id]);

  useEffect(() => {
    const validAssignees = Array.isArray(subTaskdetailList?.Assignees)
      ? subTaskdetailList?.Assignees?.map((assignee) => ({
          id: assignee.ID,
          username: assignee?.username
        }))
      : [];

    setSelectedAssignees(validAssignees);
  }, [subTaskdetailList]);

  useEffect(() => {
    setBackendFiles(subtaskFilesList);
  }, [subtaskFilesList]);

    const formatToDateInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function formatDate(input) {
  const [month, day, year] = input.split('/');
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
} 

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          {/* Updated Breadcrumb Section */}
          <div className="flex mt-4 ml-4 items-center space-x-2 mb-4 text-sm">
            <div className="flex items-center">
              <Link to={`/projects`} className="text-gray-600 hover:text-primary">
                Projects
              </Link>
              <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />
               {subtasklist?.project_name && (
        <>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to={`/projects/${id}`} className="text-gray-600 hover:text-primary">
                  {subtasklist.project_name.length > 20
                    ? `${subtasklist.project_name.substring(0, 20)}...`
                    : subtasklist.project_name}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>{subtasklist.project_name}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />
        </>
      )}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto px-1 py-0 text-gray-600 hover:text-primary"
                  >
                    ...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-2">
                  <div className="flex flex-col space-y-1">
                   
                    <Link to={`/projects/${id}/milestone/${milestoneId}/tasks/${subtasklist?.task_id}`} className="block px-2 py-1 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                      {subtasklist?.task_name || "Task"}
                    </Link>
                    {subtasklist?.parent_order?.map((parent, index) => (
                      <Link key={index} to={`/projects/${id}/milestone/${milestoneId}/tasks/${subtasklist?.task_id}/subtasks/${parent?.id}`} className="block px-2 py-1 rounded-md text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                        {parent?.name}
                      </Link>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />
              <span className="text-primary font-medium">{subtasklist?.subtask_name || "Subtask Details"}</span>
            </div>
          </div>
          {/* End Updated Breadcrumb Section */}
          <div className="flex-1 md:p-8">
            <ProjectBreadcrumb />
            <div className="mb-8 mx-2">
              <h1 className="text-3xl font-bold bg-gradient-background bg-clip-text text-transparent mb-4">
                SubTask Details
              </h1>
              <div className="flex items-center gap-4 w-[350px] md:w-full">
                <Progress
                  value={Math.round(
                    parseFloat(subtasklist?.subtaskProgress?.replace("%", ""))
                  )}
                  className="flex-1"
                />
                <span className="text-sm font-medium">
                  {`${parseFloat(
                    subtasklist?.subtaskProgress?.replace("%", "")
                  ).toFixed(2)}`}
                  % Complete
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <Card className="p-6">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-3"
                    >
                     {canEditSubTask&& <div className="flex justify-end gap-x-4">
                        {!isEditing ? (
                          <Button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setIsEditing(true);
                            }}
                          >
                            Edit Subtask
                          </Button>
                        ) : (
                          <>
                            <Button type="submit">{localLoading?<span className="flex items-center gap-1">Saving <span className="animate-spin"><Loader2/></span></span>:<span>Save Changes</span>}</Button>
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => {
                                setIsEditing(false);
                                form.reset(subTaskdetailList); // Revert to initial values on cancel
                              }}
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>}
                      <div className="!py-0 !mt-0">
                        <div className="grid !py-0 !my-0 gap-6">
                          <FormField
  control={form.control}
  name="subtask_name"
  rules={{ required: "Subtask name is required" }} // Add validation rule
  render={({ field }) => (
    <FormItem>
      <FormLabel>Subtask Name <span className="text-red-600 ml-1">*</span></FormLabel>
      <FormControl>
        <Input
          {...field}
          className={cn(
            !isEditing && "cursor-not-allowed",
            form.formState.errors.subtask_name ? "border-red-500" : ""
          )}
          readOnly={!isEditing}
        />
      </FormControl>
      <FormMessage /> {/* This will show the error message */}
    </FormItem>
  )}
/>

                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="subtask_status"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Status</FormLabel>
                                  <Select
                                    onValueChange={(value) =>
                                      isEditing && field.onChange(value)
                                    }
                                    value={field.value} // Use only field.value
                                  >
                                    <FormControl>
                                      <SelectTrigger disabled={!isEditing}>
                                        <SelectValue placeholder="Select status" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="NotStarted">
                                        Not Started
                                      </SelectItem>
                                      <SelectItem value="InProgress">
                                        In Progress
                                      </SelectItem>
                                      <SelectItem value="Completed">
                                        Completed
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />

                            <FormField
  control={form.control}
  name="subtask_priority"
  rules={{ required: "Priority is required" }} // Add validation rule
  render={({ field }) => (
    <FormItem>
      <FormLabel>Priority <span className="text-red-600 ml-1">*</span></FormLabel>
      <Select
        onValueChange={(value) => isEditing && field.onChange(value)}
        value={field.value}
        defaultValue={field.value}
      >
        <FormControl>
          <SelectTrigger 
            disabled={!isEditing}
            className={form.formState.errors.subtask_priority ? "border-red-500" : ""}
          >
            <SelectValue placeholder="Select priority" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="low">Low</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="high">High</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage /> {/* This will show the error message */}
    </FormItem>
  )}
/>
                          </div>

                          <FormField
                            control={form.control}
                            name="subtask_description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <Textarea
                                    {...field}
                                    className={`${
                                      !isEditing && "cursor-not-allowed"
                                    }`}
                                    readOnly={!isEditing}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          {/* <FormField
                            control={form.control}
                            name="milestone_id"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Milestone</FormLabel>
                                <FormControl>
                                  <Select
                                    value={String(field.value)} // Convert number to string
                                    onValueChange={(val) =>
                                      field.onChange(Number(val))
                                    } // Convert back to number
                                  >
                                    <SelectTrigger disabled={!isEditing}>
                                      <SelectValue placeholder="Select a milestone" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {setMilestones.map((milestone) => (
                                        <SelectItem
                                          key={milestone?.ID}
                                          value={milestone?.ID?.toString()}
                                        >
                                          {milestone.title}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                              </FormItem>
                            )}
                          /> */}

                          <div className="grid grid-cols-2 gap-4">
  {/* Start Date */}
  <FormField
  control={form.control}
  name="start_date"
  rules={{ 
    required: "Start date is required",
    validate: (value) => {
      if (!value) return "Start date is required";
      const date = new Date(value);
      if (isNaN(date.getTime())) return "Invalid date";
      
      // Validate against task dates if available
      if (selectedTask?.startDate) {
        const taskStart = new Date(selectedTask.startDate);
        if (date < taskStart) return "Start date cannot be before task start";
      }
      if (selectedTask?.endDate) {
        const taskEnd = new Date(selectedTask.endDate);
        if (date > taskEnd) return "Start date cannot be after task end";
      }
      return true;
    }
  }}
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        Start Date<span className="text-red-600 ml-1">*</span>
      </FormLabel>
      {isEditing &&   <p className="text-xs text-gray-400">
          {(subtaskData?.start_date && subtaskData?.end_date)
            ? `* select a date between ${formatDate(new Date(subtaskData?.start_date).toLocaleDateString())} and ${formatDate(new Date(subtaskData?.end_date).toLocaleDateString())}`
            : subtaskData?.start_date
            ? `* select a date after ${formatDate(new Date(subtaskData?.start_date).toLocaleDateString())}`
            : '* select task Start Date and End Date First'}
        </p>}
      <FormControl>
        <Input
          type="date"
          disabled={!selectedTask?.startDate}
          value={
            field.value
              ? formatToDateInput(field.value)
              : ""
          }
          onChange={(e) => {
            const selectedDate = e.target.value
              ? new Date(e.target.value).toISOString()
              : "";
            field.onChange(selectedDate);
          }}
          min={
            selectedTask?.startDate
              ? formatToDateInput(selectedTask?.startDate)
              : undefined
          }
          max={
            selectedTask?.endDate
              ? formatToDateInput(selectedTask?.endDate)
              : undefined
          }
          className={form.formState.errors.start_date ? "border-red-500" : ""}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>

  {/* End Date */}
  <FormField
  control={form.control}
  name="end_date"
  rules={{ 
    required: "End date is required",
    validate: (value) => {
      if (!value) return "End date is required";
      const date = new Date(value);
      if (isNaN(date.getTime())) return "Invalid date";
      
      // Validate against task dates if available
      if (selectedTask?.endDate) {
        const taskEnd = new Date(selectedTask.endDate);
        if (date > taskEnd) return "End date cannot be after task end";
      }
      
      // Validate against start date
      const startDateValue = form.getValues("start_date");
      if (startDateValue) {
        const startDate = new Date(startDateValue);
        if (date < startDate) return "End date cannot be before start date";
      }
      return true;
    }
  }}
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        End Date<span className="text-red-600 ml-1">*</span>
      </FormLabel>
      {isEditing &&   <p className="text-xs text-gray-400">
          {(subtaskData?.start_date && selectedTask?.endDate)
            ? `* select a date between ${formatDate(new Date(subtaskData?.start_date).toLocaleDateString())} and ${formatDate(new Date(selectedTask?.endDate).toLocaleDateString())}`
            : subtaskData?.start_date
            ? `* select a date after ${formatDate(new Date(subtaskData?.start_date).toLocaleDateString())}`
            : '* select a Start Date First'}
        </p>}
      <FormControl>
        <Input
          type="date"
          disabled={!selectedTask?.startDate}
          value={
            field.value
              ? formatToDateInput(field.value)
              : ""
          }
          onChange={(e) => {
            const selectedDate = e.target.value
              ? new Date(e.target.value).toISOString()
              : "";
            field.onChange(selectedDate);
          }}
          min={
            form.getValues().start_date
              ? formatToDateInput(form.getValues().start_date)
              : undefined
          }
          max={
            selectedTask?.endDate
              ? formatToDateInput(selectedTask?.endDate)
              : undefined
          }
          className={form.formState.errors.end_date ? "border-red-500" : ""}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
</div>


                          <FormField
                            control={form.control}
                            name="subtask_cost"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Subtask Cost</FormLabel>
                                <FormControl>
                                  <div className="relative">
<Input
  {...field}
  placeholder="Enter Task Cost"
  readOnly={!isEditing}
  className={cn(
    !isEditing &&
    "cursor-not-allowed"
  )}
  type="number" // Suggests a numeric keyboard on mobile devices
  onChange={(e) => {
    const value = e.target.value;
    // Replace any character that is NOT a digit with an empty string
    const filteredValue = value.replace(/[^0-9]/g, '');
    field.onChange(filteredValue); // Update the field's value with only numbers
  }}
  onKeyPress={(event) => {
    // Prevent non-numeric keys from being entered
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  }}
/>
                                    <div className="absolute right-0 dark:right-1 dark:bottom-1 bottom-0 border border-gray-200 dark:border-none dark:h-[85%] rounded-r-md w-[10%] h-full flex items-center justify-center bg-white dark:bg-background">
                                      <IndianRupee size={14} />
                                    </div>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          {/* <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="timeType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Time Allocation Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select time type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="days">Days</SelectItem>
                                    <SelectItem value="hours">Hours</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="timeValue"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Time Value</FormLabel>
                                {form.watch("timeType") === "days" ? (
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select days" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {[1, 2, 3, 4, 5, 6, 7, 14, 21, 30].map((days) => (
                                        <SelectItem key={days} value={days.toString()}>
                                          {days} {days === 1 ? "day" : "days"}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <Input
                                    type="number"
                                    placeholder="Enter hours"
                                    {...field}
                                    min="1"
                                    max="24"
                                  />
                                )}
                              </FormItem>
                            )}
                          />
                        </div> */}

                          <div className="space-y-4">
                            {/* <div>
                            <FormLabel>Subtask Thumbnail</FormLabel>
                            <div className="mt-2 flex items-center gap-4">
                              {thumbnail && (
                                <img
                                  src={`${apiBaseUrl}/files/${downloadurl}`}
                                  alt="Task thumbnail"
                                  className="w-20 h-20 object-cover rounded-lg"
                                />
                              )}
                              <div className="flex-1">
                                <Input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleThumbnailChange}
                                  className="cursor-pointer"
                                />
                              </div>
                            </div>
                          </div> */}

                            <div>
                              {files?.length > 0 ||
                                (backendFiles?.length > 0 && (
                                  <FormLabel>Task Files</FormLabel>
                                ))}
                              {isEditing && canCreateFile && (
                                <div className="mt-2">
                                  <Input
                                    type="file"
                                    multiple
                                    onChange={handleFileUpload}
                                    className="cursor-pointer"
                                  />
                                </div>
                              )}

                              {
                               <div className="mt-4 space-y-2 max-h-[400px] overflow-y-auto">
  {backendFiles?.map((file: any, index) => {
   

    const handleZoomIn = () => {
      setZoomLevel(prev => Math.min(prev + 0.1, 3));
    };

    const handleZoomOut = () => {
      setZoomLevel(prev => Math.max(prev - 0.1, 0.5));
    };

    const handleResetZoom = () => {
      setZoomLevel(1);
    };

    const convertDwg = async (fileUrl: string) => {
      const { data } = await axios.post("https://kitfra.cloudstick.io:9443/convert", {
        file: fileUrl
      });
      return data;
    };

    return (
      <div
        key={index}
        className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg"
      >
        <div className="flex-1 overflow-hidden">
          <span className="block truncate text-sm text-gray-800 dark:text-gray-100">
            {file.file_name.length > 60
              ? `${file.file_name.slice(0, 60)}...`
              : file.file_name}
          </span>
        </div>
        <div className="flex gap-2">
          {!isEditing && canApproveFile&& (
            <TooltipProvider>
             {!(file.is_approved == "Approved"||file.is_approved == "Denied")?canApprove && <div className="flex items-center mx-14">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                                  onClick={async() => {
                                    try {
                                      await dispatch(UpdateSubTaskFileStatus({taskId:subtaskId.toString(),fileId:file.ID.toString(),status:"Approved"})).unwrap();
                                      getTaskList()
                                      getSubTaskFiles();
                                    } catch (error) {
                                      ////console.log("Error approving file:", error);
                                      
                                    }
                                  } }
                                >
                                  <CheckCircle className="w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Approve files</p>
                              </TooltipContent>
                            </Tooltip>
            
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-600 hover:text-red-700  w-7 h-7 hover:bg-red-50"
                                  onClick={async() => {
                                    try {
                                      await dispatch(UpdateSubTaskFileStatus({taskId:taskId.toString(),fileId:file.ID.toString(),status:"Denied"})).unwrap();
                                    } catch (error) {
                                      ////console.log("Error approving file:", error);
                                      
                                    }
                                  } }
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Cancel Request</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>:<div className={` flex items-center mx-14 justify-center text-sm ${file.is_approved == "Approved"?"text-green-600":"text-red-600"}`}>{file?.is_approved}</div>}
              </TooltipProvider>)}
          {!isEditing && canDownload&& (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={async () => {
                setDownloadurl(file?.file_path);
                handleDownload(file.file_name,file.file_path);
                // handleBackendFileDownload(downloadurl);
              }}
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
          {canView&&<Dialog>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={async() => {
                  setDwgData(null);
                  setDownloadurl(file?.file_path)
                  setIframeLoaded(false);
                  if( file.file_name?.endsWith(".dwg") ){
setIsConverting(true);
                            try {
                              const data = await convertDwg(file.file_path);
                              setDwgData(data);
                            } catch (err) {
                              console.error("Failed to convert DWG:", err);
                            } finally {
                              setIsConverting(false);
                            }
                  }
                  

                }
                  
                }
              >
                <Eye className="h-4 w-4" />
              </Button>
            </DialogTrigger>
           <DialogContent className="max-w-2xl w-full">
  <DialogHeader>
    <DialogTitle>
      {file.file_name.length > 50
        ? `${file.file_name.slice(0, 50)}...`
        : file.file_name}
    </DialogTitle>
  </DialogHeader>
  <div className="mt-4">
    {file?.file_type?.startsWith("image/") ? (
      <div className="flex justify-center">
        <img
          src={`${apiBaseUrl}/files/${downloadurl}`}
          alt={file.file_name}
          className="max-w-full object-contain"
        />
      </div>
    ) : file?.file_type?.startsWith("video/") && file.file_path ? (
      <div className="relative w-full aspect-video bg-black flex items-center justify-center">
        {isVideoLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}
        
        {videoError ? (
          <div className="text-center text-white p-4">
            <p>Failed to load video</p>
            <a
              href={`${apiBaseUrl}/files/${file.file_path}`}
              download
              className="text-blue-400 underline mt-2 inline-block"
            >
              Download Video Instead
            </a>
          </div>
        ) : (
          <video
            controls
            className={`w-full h-full ${isVideoLoading ? 'opacity-0' : 'opacity-100'}`}
            src={`${apiBaseUrl}/files/${file.file_path}`}
            onLoadedData={() => setIsVideoLoading(false)}
            onError={() => {
              setIsVideoLoading(false);
              setVideoError(true);
            }}
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        )}
      </div>
    ) : file.file_name?.endsWith(".dwg") ? (
      <div className="text-center text-gray-700">
        {isConverting && <p>Converting DWG file...</p>}
        {dwgData ? (
          <div className="relative h-full">
            <div className="absolute top-2 right-2 flex gap-2 bg-white/80 p-1 rounded-md shadow-sm z-10">
              <button 
                onClick={handleZoomOut}
                className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                disabled={zoomLevel <= 0.5}
              >
                -
              </button>
              <button 
                onClick={handleResetZoom}
                className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button 
                onClick={handleZoomIn}
                className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                disabled={zoomLevel >= 3}
              >
                +
              </button>
            </div>
            <div className="overflow-auto max-h-[80vh]">
              <img
                src={`https://kitfra.cloudstick.io:9443${dwgData?.png_url}`}
                alt="DWG Preview"
                style={{ transform: `scale(${zoomLevel})` }}
                className="origin-top-left transition-transform duration-200"
              />
            </div>
          </div>
        ) :  !isConverting&&(
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-black p-4">
            <p>Failed to load File</p>
            <a
              href={`${apiBaseUrl}/files/${file.file_path}`}
              download
              className="text-blue-400 underline mt-2 inline-block"
            >
              Download File Instead
            </a>
          </div>
          </div>
        )}
      </div>
    ) : [".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".pdf", ".csv", ".odt", ".epub", ".txt"].some(ext => 
      file.file_name?.toLowerCase().endsWith(ext)
    ) ? (
      <div className="relative w-full h-[80vh]">
        {!iframeLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
              <p>Loading document preview...</p>
            </div>
          </div>
        )}
        <iframe
          src={`https://docs.google.com/gview?url=${encodeURIComponent(
            downloadurl
          )}&embedded=true`}
          className={`w-full h-full border ${iframeLoaded ? 'block' : 'hidden'}`}
          title="Document Preview"
          onLoad={() => setIframeLoaded(true)}
        />
      </div>
    ) : (
      <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded h-40 flex items-center justify-center">
        <p>Preview not available for this file type</p>
      </div>
    )}
  </div>
</DialogContent>
          </Dialog>}
          {canDeleteFile&&(
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleBackendFileDelete(file, index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    );
  })}
</div>
                              }
                              {files?.length > 0 && (
                                <div className="mt-4 space-y-2">
                                  {files?.map((file, index) => (
                                    <div
                                      key={index}
                                      className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg"
                                    >
                                      <span className="truncate flex-1">
                                        {file.name.length > 50
                                          ? `${file.name.slice(0, 50)}...`
                                          : file.name}
                                      </span>
                                      <div className="flex gap-2">
                                        {/* <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleFileDownload(file)}
                                      >
                                        <Download className="h-4 w-4" />
                                      </Button> */}
                                        <Dialog>
 {canView&& <DialogTrigger asChild>
    <Button
      type="button"
      variant="ghost"
      size="icon"
    >
      <Eye className="h-4 w-4" />
    </Button>
  </DialogTrigger>}
  <DialogContent className="2xl:h-auto h-[80vh]">
    <DialogHeader>
      <DialogTitle>
        {file.name.length > 30
          ? `${file.name.slice(0, 30)}...`
          : file.name}
      </DialogTitle>
    </DialogHeader>
    <div className="mt-4">
      {file?.type?.startsWith("image/") && (
        <img
          src={URL.createObjectURL(file)}
          alt={file.name}
          className="max-w-full h-full max-h-[60vh] 2xl:max-h-[80vh] object-contain mx-auto"
        />
      )}

      {file?.type?.startsWith("video/") && (
        <video
          controls
          src={URL.createObjectURL(file)}
          className="max-w-full h-full max-h-[60vh] 2xl:max-h-[80vh] object-contain mx-auto"
        />
      )}

      {file?.name?.match(/\.(pdf)$/i) && (
        <iframe
          src={URL.createObjectURL(file)}
          title={file.name}
          className="w-full h-[60vh] 2xl:h-[80vh]"
        />
      )}

      {file?.name?.match(/\.(doc|docx|xls|xlsx|ppt|pptx|odt|epub|csv|txt)$/i) && (
        <iframe
          title={file.name}
          src={`https://docs.google.com/gview?url=${encodeURIComponent(
            URL.createObjectURL(file)
          )}&embedded=true`}
          className="w-full h-[60vh] 2xl:h-[80vh]"
        />
      )}

      {!(
        file?.type?.startsWith("image/") ||
        file?.type?.startsWith("video/") ||
        file?.name?.match(/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|odt|epub|csv|txt)$/i)
      ) && (
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded">
          <p>Preview not available for this file type</p>
        </div>
      )}
    </div>
  </DialogContent>
</Dialog>

                                       {canDeleteFile&& <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          onClick={() =>
                                            handleFileDelete(index)
                                          }
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <FormLabel>Assignees</FormLabel>
                            {isEditing && canAddStaff &&(
                              <Select onValueChange={handleAssigneeAdd}>
                                <SelectTrigger className="">
                                  <SelectValue placeholder="Add assignee" />
                                </SelectTrigger>
                                <SelectContent>
                                  {AsigneesList?.map((agency, index) => (
                                    <SelectItem
                                      key={index}
                                      value={JSON.stringify({
                                        id: agency?.ID,
                                        username: agency?.username
                                      })}
                                    >
                                      {agency?.username}
                                    </SelectItem>
                                  ))}
                                   {AsigneesList.length===0&&(<div>
                                    <span className="text-sm text-muted-foreground pl-6">
                                      No assignees available
                                    </span>
                                  </div>)}
                                </SelectContent>
                              </Select>
                            )}

                           {selectedAssignees.length !== 0 ? <div className="flex flex-wrap gap-2 mt-2">
                              {selectedAssignees.map((assignee) => (
                                <div
                                  key={assignee.username}
                                  className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                                >
                                  <span className="text-sm">
                                    {assignee.username}
                                  </span>
                                  {isEditing && canRemoveStaff && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-5 w-5"
                                      onClick={() =>
                                        handleAssigneeRemove(assignee.id)
                                      }
                                    >
                                      <UserMinus className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>:<div><span className="text-sm text-muted-foreground">
                                  No assignees added
                                </span></div>}
                          </div>
                          {/* <div>
                          <FormLabel>Assignees</FormLabel>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {selectedAssignees.map((assignee) => (
                              <div
                                key={assignee}
                                className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                              >
                                <span className="text-sm">{assignee}</span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-5 w-5"
                                  onClick={() => handleAssigneeRemove(assignee)}
                                >
                                  <UserMinus className="h-3 w-3" />
                                </Button>
                              </div>
                            )}
                            <Select onValueChange={handleAssigneeAdd}>
                              <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Add assignee" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user1">User 1</SelectItem>
                                <SelectItem value="user2">User 2</SelectItem>
                                <SelectItem value="user3">User 3</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div> */}
                        </div>

                        {/* <div className="mt-6 flex justify-end">
                        <Button type="submit">Save Changes</Button>
                      </div> */}
                      </div>
                    </form>
                  </Form>
                </Card>

                {canListTimesheet&&<div className="mt-8">
                  <Card className="p-6">
                    <h2 className="text-xl font-semibold mb-4">Timesheet</h2>
                    <TimesheetTable substakId={subtaskId} getFun={getTaskList} />
                  </Card>
                </div>}

                {canListSubTask&&<Card className="p-6 my-6">
                  <h1 className="text-lg font-semibold">Sub Tasks</h1>
                  <SubTaskKanbanBoard
                    taskid={Number(taskId)}
                    projectid={Number(id)}
                    milestoneId={Number(milestoneId)}
                    subtask={subtasklist}
                  />
                </Card>}
              </div>

              <div className="col-span-1">
                <Card className="p-6">
                  <div className="flex justify-between my-2">
 <h2 className="text-xl font-semibold mb-4">
                    Subtask Updates
                  </h2>
                 
 {canAddUpdates&&activeTab === "updates" && (!isUpdateAddOpen?<Button onClick={()=>setIsUpdateAddOpen(true)} className="!py-1 h-8">Add Update</Button>:<Button variant="destructive" onClick={()=>{setIscancel(true)
                          setIsUpdateAddOpen(false)
                        }} className="!py-1 h-8">Cancel</Button>)}
                
                 
                  </div>
                 

                  <Tabs defaultValue="notes">
                    <TabsList className="w-full">
                      <TabsTrigger value="notes" className="flex-1">
                        Updates
                      </TabsTrigger>
                      <TabsTrigger value="history" className="flex-1">
                        History
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="notes" className="mt-4">
                      {/* <TaskNotes taskId={taskId || ""} /> */}
                      <UpdateSubTask open={isUpdateAddOpen} setOpen={setIsUpdateAddOpen} cancel={iscancel} setCancel={setIscancel} />
                    </TabsContent>
                    <TabsContent value="history" className="mt-4">
                      <div className="text-sm text-muted-foreground max-h-[500px] overflow-auto hide-scrollbar hover-scrollbar">
                        {SubTaskHistory ? (
                          <div className="space-y-4">
                            {Array.isArray(SubTaskHistory) &&
                            SubTaskHistory.length > 0 ? (
                              SubTaskHistory.map((subtaskhistory) => (
                                <div
                                  key={subtaskhistory.id}
                                  className="p-4 rounded-lg glass-card space-y-2"
                                >
                                  <div className="flex items-start gap-3">
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage
                                        src={
                                        subtaskhistory.user.profile_image ?  (`${apiBaseUrl}/files/${subtaskhistory.user.profile_image}`):(undefined)
                                        }
                                        alt={
                                          subtaskhistory.user?.username ??
                                          "User"
                                        }
                                      />
                                      <AvatarFallback>
                                        {subtaskhistory.user?.firstname?.[0]?.toUpperCase() ??
                                          "U"}
                                      </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-1">
                                      <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-gray-800">
                                          {subtaskhistory.user?.username ??
                                            "Unknown User"}
                                        </p>

                                        <div className="flex items-center text-xs gap-2">
                                          {subtaskhistory?.createdAt &&
                                          !isNaN(
                                            new Date(
                                              subtaskhistory.createdAt
                                            ).getTime()
                                          ) ? (
                                            <>
                                              <time className="text-sm text-muted-foreground">
                                                {format(
                                                  new Date(
                                                    subtaskhistory.createdAt
                                                  ),
                                                  "MMM d,PPPP"
                                                )}
                                              </time>
                                              {` ${new Date(
                                                subtaskhistory.createdAt
                                              ).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit"
                                              })}`}
                                            </>
                                          ) : (
                                            <span className="text-sm text-red-500"></span>
                                          )}
                                        </div>
                                      </div>

                                      <p className="text-sm text-muted-foreground">
                                        <span className="font-bold">
                                          {subtaskhistory?.type ?? "Unknown"}
                                        </span>
                                      </p>

                                      {subtaskhistory?.description && (
                                        <p className="text-sm text-gray-700 dark:text-gray-100/50">
                                          {subtaskhistory.description}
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
                                  <p className="text-red-400 font-medium">
                                    You don't have permission to view this list
                                  </p>
                                ) : (
                                  <p className="text-muted-foreground font-medium">
                                     No Subtask history available.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-muted-foreground text-center my-4 font-medium">
                                     No Subtask history available.
                                  </p>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}