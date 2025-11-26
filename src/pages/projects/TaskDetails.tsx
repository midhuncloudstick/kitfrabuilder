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
import { format, set, isValid } from "date-fns";
import {
  Calendar as CalendarIcon,
  CheckCircle,
  ChevronRight,
  Download,
  Eye,
  Image,
  IndianRupee,
  Loader2,
  Milestone,
  Search,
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
import {
  CreateTaskUpdates,
  deletedTaskFile,
  getDownloadUrl,
  getFundList,
  getListTaskById,
  getTaskFile,
  getTasks,
  HistoryOfTaskUpdate,
  UpdateAllTask,
  UpdateTaskFileStatus
} from "@/redux/slices/TaskSlice";
import { useAppSelector } from "@/redux/hooks";
import axios from "axios";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { stat } from "fs";
import UpdateTask from "@/components/UpdateTask";
import { Task } from "@/samples/SampleDatas";
import { c } from "node_modules/framer-motion/dist/types.d-6pKw1mTI";
import { getSubTasks } from "@/redux/slices/subTaskSlice";
import { taskHistory } from "@/types/tasks";
import { getAsignees } from "@/redux/slices/projectSlice";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// interface History {
//   id: string;
//   Taskname: string;
//   createdAt: string;
//   author: {
//     name: string;
//     avatar?: string;
//   };
// }
interface taskUpdate {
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
type FileWithPreview = File & {
  preview?: string;
};

export default function TaskDetails() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
  //const subTasks = useAppSelector((state) => state.subtasks.subtasks)
  const [darkMode, setDarkMode] = useState(false);
  // const [selectedAssignees, setSelectedAssignees] = useState<string[]>([""]);
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [assigneeSelectValue, setAssigneeSelectValue] = useState<string>("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  ////console.log("type", new Date("2024-03-12"));
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [uploadImage, setUploadImage] = useState<File[]>([]);
  const [voiceMessage, setVoicemessage] = useState<File | null>(null);
  const [address, setAddress] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  //  const savedTask = useAppSelector((state) => state.project?.savedTask?.tasks[0]);
  const taskUpdate = useAppSelector((state) => state.tasks.taskupdates);
  ////console.log("taskUpdatessss", taskUpdate);
  const [updates, setUpdates] = useState<taskUpdate[]>([]);
  const upadateList = useAppSelector((state) => state.tasks?.taskupdates);
  const tasktHistory = useAppSelector((state) => state.tasks.taskhistory);
  ////console.log("taskHistory", tasktHistory);
  const taskFileList = useAppSelector((state) => state.tasks.taskFiles);
  const [isEditing, setIsEditing] = useState(false);
  const TaskdetailList = useAppSelector((state) => state.tasks?.selectedTask);
  ////console.log("task", TaskdetailList);
  const projectData = useAppSelector((state) => state?.project?.ProjectDetial);
  const [dwgData, setDwgData] = useState<any | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [localLoading, setLocalLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("updates");
  const [isUpdateAddOpen, setIsUpdateAddOpen] = useState(false)
  const [iscancel, setIscancel] = useState(false)


  const [tasklist, setTaskList] = useState<Task | null>(null);
  //subtasks

  const current_Page = useAppSelector((state) => state.tasks?.page);
  const total_Pages = useAppSelector((state) => state.tasks?.total_pages);
  const pagelimit = 10;
        const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);
  
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const canAddStaff = permissions["Project Staff Management"]?.find(
    (permission) => permission?.Permissions?.name === "can update project staff"
  )?.permission;
  const canRemoveStaff = permissions["Project Staff Management"]?.find(
    (permission) => permission?.Permissions?.name === "can delete project staff"
  )?.permission;
  const canApprove = permissions["Task Files Management"]?.find(
    (permission) => permission?.Permissions?.name === "can approve task file"
  )?.permission;

    const canAddUpdates = permissions["Task Update and History Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create task update"
  )?.permission;

   const canListSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list subtasks"
  )?.permission;

  const canEditTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can update task"
  )?.permission;

 const canViewTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can view task"
  )?.permission;

    const canCreateFile = permissions["Task Files Management"]?.find((permission) => permission?.Permissions.name === "can create task file")?.permission
  const canEdit = permissions["Task Files Management"]?.find((permission) => permission?.Permissions.name === "can edit user")?.permission
  const canApproveFile = permissions["Task Files Management"]?.find((permission) => permission?.Permissions.name === "can approve task file")?.permission
  const canDeleteFile = permissions["Task Files Management"]?.find((permission) => permission?.Permissions.name === "can delete task file")?.permission
      const canView = permissions["Task Files Management"]?.find((permission) => permission?.Permissions.name === "can view task file")?.permission
      const canDownload = permissions["Task Files Management"]?.find((permission) => permission?.Permissions.name === "can download task file")?.permission

  useEffect(()=>{
    if(!canViewTask){
      navigate("/")
    }
  },[canViewTask])

  const { id, taskId,milestoneId} = useParams<{ id: string; taskId: string;milestoneId:string}>();
  // const taskid = taskId && !isNaN(Number(taskId)) ? parseInt(taskId) : null;
  ////console.log("taskId", taskId);

  const getTaskFiles = () => {
    if (!taskId) {
      console.error("subtask ID or Task ID is missing");
      return;
    }

    dispatch(getTaskFile({ taskid: taskId }))
      .unwrap()
      .then(() => {
        ////console.log("subtask file fetched successfully");
      })
      .catch((error) => {
        console.error("Failed to fetch subtask file:", error);
      });
  };

  const getSubTaskView = async (
    limits?: number,
    pages?: number,
    search?: number
  ) => {
    try {
      // if (taskId === null) {
      //   throw new Error("Invalid task ID");
      // }
      const response = await dispatch(
        getSubTasks({
          taskid: Number(taskId)
        })
      ).unwrap();
      ////console.log("getTaskView called with params:", { limits, pages, search });
      ////console.log("Fetched tasks:", response);
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };

  const getFunds = async () =>{
    try {
      const response = await dispatch(getFundList(id)).unwrap()
      
    }  catch (error: any) {
      console.error("Error fetching tasks:", error);
    }
  }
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

  useEffect(() => {
    getTaskFiles();
    if (taskId) {
      getSubTaskView();
    }
  }, [taskId, current_Page, Search]);

  const form = useForm({
    defaultValues: tasklist || {
      taskCost: "",
      name: "",
      title: "",
      description: "",
      latitude: "",
      longitude: "",
      endDate: new Date().toLocaleDateString(),
      status: "InProgress",
      startDate: new Date().toLocaleDateString(),
      priority: "low"
    },
    mode: "onChange",
  });

  const { reset } = form;

  useEffect(() => {
    if (TaskdetailList) {
      reset({
        taskCost: TaskdetailList.taskCost || "",
        name: TaskdetailList.name || "",
        title: TaskdetailList.title || "",
        description: TaskdetailList.description || "",
        latitude: TaskdetailList.latitude || "",
        longitude: TaskdetailList.longitude || "",
        endDate: TaskdetailList.endDate
          ? new Date(TaskdetailList.endDate).toISOString()
          : new Date().toISOString(),
        status: TaskdetailList.status || "NotStarted",
        startDate: TaskdetailList.startDate
          ? new Date(TaskdetailList.startDate).toISOString()
          : new Date().toISOString(),
        priority: TaskdetailList.priority || "medium"
      });
    }
  }, [TaskdetailList, reset]);

  useEffect(() => {
    if (TaskdetailList) {
      setTaskList(TaskdetailList);
    }
  }, [TaskdetailList]);

  const getTaskList = () => {
    if (!taskId || !milestoneId) {
      console.error("Milestone ID or Task ID is missing");
      return;
    }
    
    dispatch(getListTaskById({ milestoneId: Number(milestoneId), taskid: Number(taskId) }))
      .unwrap()
      .then(() => {
        ////console.log("Task list fetched successfully");
      })
      .catch((error) => {
       if(error.status==404){
         toast.error(error?.data?.error || "Task not found");
         navigate(`/projects/${id}/milestone/${milestoneId}`);
         return;
        }else if(error.status==403){
          navigate("/projects");
          toast.error(error?.data?.error || "Access denied");
                 setHasAccessDeniedError(true);
                 return; 
        }
      });
  };

  const getAsigneesData = async () => {
    const contractorId = projectData?.contractorID;
    if (contractorId) {
      await dispatch(getAsignees(contractorId.toString())).unwrap();
    }
  };

  useEffect(() => {
    getTaskList();
  }, [milestoneId]);
  useEffect(() => {
    getAsigneesData();
  }, [projectData]);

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

  const [selectedAssignees, setSelectedAssignees] = useState<
    { id: number; username: string }[]
  >([]);
  ////console.log("selectedAssignees", selectedAssignees);

  const [taskhistory, setTaskHistory] = useState<taskHistory[]>([]);
  const TaskHistory = useAppSelector((state) => state.tasks.taskhistory);
  const [backendFiles, setBackendFiles] = useState([]);
  const [deletedFiles, setDeletedFiles] = useState([]);
  const [downloadurl, setDownloadurl] = useState("");
  const [iframeLoaded, setIframeLoaded] = useState(false);
  ////console.log("deleted", deletedFiles);
  useEffect(() => {
    setIframeLoaded(false);
  }, [backendFiles]);

  const getUpdateHistory = async ()=>{
    try {
         if (id && taskId) {
     await dispatch(
        HistoryOfTaskUpdate({
          milestoneId: Number(milestoneId),
          taskid: Number(taskId)
        })
      ).unwrap();
    }
    } catch (error: any) {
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
    getUpdateHistory()
  }, [id, taskId,taskFileList,TaskdetailList,AsigneesList]);

  useEffect(() => {
    const validAssignees = Array.isArray(TaskdetailList?.assignees)
      ? TaskdetailList.assignees.map((assignee) => ({
        id: assignee?.ID,
        username: assignee?.username
      }))
      : [];

    setSelectedAssignees(validAssignees);
  }, [TaskdetailList]);

  useEffect(() => {
    setBackendFiles(taskFileList);
  }, [taskFileList]);

  const handleAssigneeAdd = (value: string) => {
    const newAssignee = JSON.parse(value);
    if (
      !selectedAssignees?.some((assignee) => assignee.id === newAssignee.id)
    ) {
      setSelectedAssignees((prev) => [...prev, newAssignee]);
      toast.success("Assignee added successfully");
    } else {
      toast.error("Assignee is already added");
    }

    // Clear the select value
    setAssigneeSelectValue("");
  };

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedAssignees((prev) =>
      prev.filter((assignee) => assignee.id !== assigneeId)
    );
    toast.success("Assignee removed successfully");
  };

  // Calculate progress based on status
  const getProgressValue = (status: string) => {
    switch (status) {
      case "todo":
        return 0;
      case "in_progress":
        return 60;
      case "completed":
        return 100;
      default:
        return 0;
    }
  };

  // const taskHistory = useAppSelector((state) => state.project.taskhistory);
  useEffect(() => {
    ////console.log("upadateList in useEffect:", upadateList);
    setUpdates(upadateList);
  }, [upadateList]);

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

    // Reset the input value so the same file can be re-selected
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleThumbnailChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files[0]) {
      setThumbnail(event.target.files[0]);
      toast.success("Thumbnail updated successfully");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []).map((file) => {
      const fileWithPreview: FileWithPreview = Object.assign(file, {
        preview: URL.createObjectURL(file)
      });
      return fileWithPreview;
    });

    setFiles((prev: FileWithPreview[]) => [...prev, ...selectedFiles]);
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

    setDeletedFiles((pre) => [...pre, Number(file?.ID)]);

    // Clear input if no files left
    if (updatedFiles.length === 0 && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  // const handleFileDelete = (index: number) => {
  //   setFiles(prev => prev.filter((_, i) => i !== index));
  //   toast.success("File deleted successfully");
  // };

  // const handleFileDelete = (index) => {
  //   setFiles(prevFiles => {
  //     const fileToDelete = prevFiles[index];
  //     if (fileToDelete?.preview) {
  //       URL.revokeObjectURL(fileToDelete.preview); // cleanup memory
  //     }
  //     return prevFiles.filter((_, i) => i !== index);
  //   });
  // };

  const handleFileDownload = (file: File) => {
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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    status: "NotStarted",
    priority: "medium",
    description: "",
    taskCost: "",
    assignees: [],
    endDate: "",
    startDate: "",
    assignees_ids: [],
    files: []
  });

  const handlegetUrl = async (filepath) => {
    ////console.log("reached download");
    ////console.log(filepath);
    try {
      const response = await dispatch(
        getDownloadUrl({ filepath: filepath, taskId: taskId })
      ).unwrap();
      ////console.log("response2", response);
      setDownloadurl(response?.filepath);
    } catch (error) {
      ////console.log("error", error);
    }
  };

  const onSubmit = async () => {
    if (!isEditing) return;

    // Trigger validation
    const isValid = await form.trigger();
    if (!isValid) {
      toast.error("Please fix the errors in the form");
      return;
    }

    // Store current form values before submission attempt
    const currentFormValues = form.getValues();
    const currentSelectedAssignees = [...selectedAssignees];
    const currentFiles = [...files];
    const currentUploadFiles = [...uploadFiles];
    const currentDeletedFiles = [...deletedFiles];

    setLocalLoading(true);
    const isValidDate = (date: any) => date && !isNaN(new Date(date).getTime());

    const formData = new FormData();

    const newTaskData = {
      name: form.getValues("name"),
      description: form.getValues("description"),
      status: form.getValues("status"),
      priority: form.getValues("priority"),
      taskCost: form.getValues("taskCost"),
      endDate: isValidDate(form.getValues("endDate"))
        ? new Date(form.getValues("endDate")).toISOString()
        : "",
      startDate: isValidDate(form.getValues("startDate"))
        ? new Date(form.getValues("startDate")).toISOString()
        : "",

      assignees_ids: selectedAssignees.map((asignee) => Number(asignee?.id))
    };

    formData.append("data", JSON.stringify(newTaskData));

    if (uploadFiles?.length > 0) {
      uploadFiles?.forEach((file) => {
        formData.append("files", file);
      });
    }

    if (deletedFiles?.length > 0) {
      deletedFiles.forEach(async (file) => {
        await dispatch(
          deletedTaskFile({ taskId: taskId, fileId: file.toString() })
        );
      });
    }

    try {
      await dispatch(
        UpdateAllTask({ milestoneId: milestoneId, taskid: taskId, data: formData })
      )
        .unwrap()
        .then(() => {
          toast.success("Task updated successfully");
          getTaskList();
          getTaskFiles();
          setFiles([]);
          setUploadFiles([]);
          setTimeout(() => { setLocalLoading(false) }, 2000)
          setIsEditing(false)
        });
    } catch (error) {
      console.error("Update Task Error:", error);
      setLocalLoading(false);

      // Revert form values and state variables to their initial state
      // if (TaskdetailList) {
      //   reset({
      //     taskCost: TaskdetailList.taskCost || "",
      //     name: TaskdetailList.name || "",
      //     title: TaskdetailList.title || "",
      //     description: TaskdetailList.description || "",
      //     latitude: TaskdetailList.latitude || "",
      //     longitude: TaskdetailList.longitude || "",
      //     endDate: TaskdetailList.endDate
      //       ? new Date(TaskdetailList.endDate).toISOString()
      //       : new Date().toISOString(),
      //     status: TaskdetailList.status || "NotStarted",
      //     startDate: TaskdetailList.startDate
      //       ? new Date(TaskdetailList.startDate).toISOString()
      //       : new Date().toISOString(),
      //     priority: TaskdetailList.priority || "medium"
      //   });
      // }
      // setSelectedAssignees(currentSelectedAssignees);
      // setFiles(currentFiles);
      // setUploadFiles(currentUploadFiles);
      // setDeletedFiles(currentDeletedFiles);


      let errorMessage = "Failed to update task";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
      toast.error(errorMessage);
    }

    // setIsEditing(false);
    setIsDialogOpen(false);
  };

  const nameValue = form.watch("name");

  useEffect(() => {
    ////console.log("Name is:", nameValue);
  }, [nameValue]);
  const startDate = form.watch("startDate");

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
            <div className="flex mt-4 ml-4 items-center space-x-2 mb-4 text-sm">
              <div className="flex items-center">
                <Link to={`/projects`} className="text-gray-600 hover:text-primary">
                  projects
                </Link>
                <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />
                 <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to={`/projects/${id}`} className="text-gray-600 hover:text-primary">
                  {tasklist?.project_name?.length > 20
                    ? `${tasklist?.project_name.substring(0, 20)}...`
                    : tasklist?.project_name}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p >{tasklist?.project_name}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
                <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />
                <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to={`/projects/${id}`} className="text-primary hover:cursor-pointer font-medium">
                  {tasklist?.name.length > 20
                    ? `${tasklist?.name.substring(0, 20)}...`
                    : tasklist?.name}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p >{tasklist?.name}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
              </div>
            </div>
          <div className="flex-1 md:p-8 p-3">
            <div className="mb-8">
              <h1 className="text-3xl font-bold bg-gradient-background bg-clip-text text-transparent mb-4">
                Task Details
              </h1>
              <div className="flex items-center gap-4 w-[350px] md:w-full">
                <Progress value={Math.round(
                  parseFloat(tasklist?.taskProgress?.replace("%", ""))
                )} className="flex-1" />
                <span className="text-sm font-medium"> {`${parseFloat(
                  tasklist?.taskProgress?.replace("%", "")
                ).toFixed(2)}`}% Complete</span>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <Card className="p-6 bg-card">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-6"
                    >
                     {canEditTask&& <div className="flex justify-end gap-x-4">
                        {!isEditing ? (
                          <Button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setIsEditing(true);
                            }}
                          >
                            Edit Task
                          </Button>
                        ) : (
                          <>
                            <Button type="submit">{localLoading ? <span className="flex items-center gap-1">Saving <span className="animate-spin"><Loader2 /></span></span> : <span>Save Changes</span>}</Button>
                            <Button
                              onClick={() => {
                                setIsEditing(false);
                                form.reset(TaskdetailList ? {
                                  taskCost: TaskdetailList.taskCost || "",
                                  name: TaskdetailList.name || "",
                                  title: TaskdetailList.title || "",
                                  description: TaskdetailList.description || "",
                                  latitude: TaskdetailList.latitude || "",
                                  longitude: TaskdetailList.longitude || "",
                                  endDate: TaskdetailList.endDate
                                    ? new Date(TaskdetailList.endDate).toISOString()
                                    : new Date().toISOString(),
                                  status: TaskdetailList.status || "NotStarted",
                                  startDate: TaskdetailList.startDate
                                    ? new Date(TaskdetailList.startDate).toISOString()
                                    : new Date().toISOString(),
                                  priority: TaskdetailList.priority || "medium"
                                } : undefined); // Reset to initial TaskdetailList values or default empty
                                setSelectedAssignees(Array.isArray(TaskdetailList?.assignees)
                                  ? TaskdetailList.assignees.map((assignee) => ({
                                    id: assignee?.ID,
                                    username: assignee?.username
                                  }))
                                  : []);
                                setFiles([]);
                                setUploadFiles([]);
                                setDeletedFiles([]);
                              }}
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>}
                      <div className="!py-0 !mt-0">
                        <div className="grid !py-0 !mt-0 gap-3">
                          <FormField
                            control={form.control}
                            name="name"
                            rules={{ required: "Task name is required" }} // Add validation rule
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Task Name<span className="text-red-600 ml-1">*</span></FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    readOnly={!isEditing}
                                    className={form.formState.errors.name ? "border-red-500" : ""}
                                  />
                                </FormControl>
                                <FormMessage /> {/* This will show the error message */}
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="status"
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
                              name="priority"
                              rules={{ required: "Priority is required" }} // Add validation rule
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Priority<span className="text-red-600 ml-1">*</span></FormLabel>
                                  <Select
                                    onValueChange={(value) => isEditing && field.onChange(value)}
                                    value={field.value}
                                    defaultValue={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger
                                        disabled={!isEditing}
                                        className={form.formState.errors.priority ? "border-red-500" : ""}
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
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <Textarea {...field} readOnly={!isEditing} />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-2 gap-4">
                            {/* Start Date */}
                            <FormField
                              control={form.control}
                              name="startDate"
                              rules={{
                                required: "Start date is required",
                                validate: (value) => {
                                  if (!value) return "Start date is required";
                                  const date = new Date(value);
                                  if (isNaN(date.getTime())) return "Invalid date";

                                  // Validate against project dates if available
                                  if (projectData?.startDate) {
                                    const projectStart = new Date(projectData.startDate);
                                    if (date < projectStart) return "Start date cannot be before project start";
                                  }
                                  if (projectData?.endDate) {
                                    const projectEnd = new Date(projectData.endDate);
                                    if (date > projectEnd) return "Start date cannot be after project end";
                                  }
                                  return true;
                                }
                              }}
                              render={({ field }) => (
                                <FormItem className="flex flex-col">
                                  <FormLabel>Start Date<span className="text-red-600 ml-1">*</span></FormLabel>
                                  {isEditing && <p className="text-xs text-gray-400">
                    {(projectData?.startDate && projectData?.endDate)
                      ? `* select a date between ${formatDate(new Date(projectData?.startDate).toLocaleDateString())} and ${formatDate(new Date(projectData?.endDate).toLocaleDateString())}`
                      : projectData?.startDate ? `* select a date after ${formatDate(new Date(projectData?.startDate).toLocaleDateString())}` : '* select Project Start Date and End Date First'}
                  </p>}
                                  <FormControl>
                                    <Input
                                      type="date"
                                      disabled={!isEditing}
                                      value={field.value ? formatToDateInput(field.value) : ""}
                                      onChange={(e) => {
                                        const selectedDate = e.target.value ? new Date(e.target.value).toISOString() : "";
                                        field.onChange(selectedDate);
                                      }}
                                      min={projectData?.startDate ? formatToDateInput(projectData?.startDate) : undefined}
                                      max={projectData?.endDate ? formatToDateInput(projectData?.endDate) : undefined}
                                      className={form.formState.errors.startDate ? "border-red-500" : ""}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            {/* End Date */}
                            <FormField
                              control={form.control}
                              name="endDate"
                              rules={{
                                required: "End date is required",
                                validate: (value) => {
                                  if (!value) return "End date is required";
                                  const date = new Date(value);
                                  if (isNaN(date.getTime())) return "Invalid date";

                                  // Validate against project dates if available
                                  if (projectData?.endDate) {
                                    const projectEnd = new Date(projectData.endDate);
                                    if (date > projectEnd) return "End date cannot be after project end";
                                  }

                                  // Validate against start date
                                  const startDateValue = form.getValues("startDate");
                                  if (startDateValue) {
                                    const startDate = new Date(startDateValue);
                                    if (date < startDate) return "End date cannot be before start date";
                                  }
                                  return true;
                                }
                              }}
                              render={({ field }) => (
                                <FormItem className="flex flex-col">
                                  <FormLabel>End Date<span className="text-red-600 ml-1">*</span></FormLabel>
                                  {isEditing && <p className="text-xs text-gray-400">
                    {(newTask.startDate && projectData?.endDate)
                      ? `* select a date between ${formatDate(new Date(newTask.startDate).toLocaleDateString())} and ${formatDate(new Date(projectData?.endDate).toLocaleDateString())}`
                      : projectData?.startDate ? `* select a date after ${formatDate(new Date(projectData.startDate).toLocaleDateString())}` : '* select Project Start Date and End Date First'}
                  </p>}
                                  <FormControl>
                                    <Input
                                      type="date"
                                      disabled={!isEditing}
                                      value={field.value ? formatToDateInput(field.value) : ""}
                                      onChange={(e) => {
                                        const selectedDate = e.target.value ? new Date(e.target.value).toISOString() : "";
                                        field.onChange(selectedDate);
                                      }}
                                      min={
                                        form.getValues().startDate
                                          ? formatToDateInput(form.getValues().startDate)
                                          : projectData?.startDate
                                            ? formatToDateInput(projectData?.startDate)
                                            : undefined
                                      }
                                      max={projectData?.endDate ? formatToDateInput(projectData?.endDate) : undefined}
                                      className={form.formState.errors.endDate ? "border-red-500" : ""}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>


                          <FormField
                            control={form.control}
                            name="taskCost"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Task Cost</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                   <Input
  {...field}
  placeholder="Enter Task Cost"
  readOnly={!isEditing}
  className={cn(
    !isEditing &&
    "bg-card text-card-foreground cursor-not-allowed"
  )}
  type="number" // Set the input type to number for numerical keyboard on mobile
  onChange={(e) => {
    const value = e.target.value;
    // Allow only numbers (and optionally a single decimal point if needed for currency/cost)
    // For integers only, use /^\d*$/
    // For numbers with one decimal point, use /^\d*\.?\d*$/
    const filteredValue = value.replace(/[^0-9]/g, ''); // This regex replaces anything that is NOT a digit with an empty string
    field.onChange(filteredValue); // Update the field value with only numbers
  }}
  onKeyPress={(event) => {
    // Optionally, prevent non-numeric keys from being typed at all
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  }}
/>
                                    <div className="absolute bg-card text-card-foreground right-0 bottom-0 border rounded-r-md w-[10%] h-full flex items-center justify-center">
                                      <IndianRupee size={14} />
                                    </div>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <div className="space-y-4">
                            {/* <div>
                            <FormLabel>Task Thumbnail</FormLabel>
                            <div className="mt-2 flex items-center gap-4">
                              {thumbnail && (
                                <img
                                  src={URL.createObjectURL(thumbnail)}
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
                                          {!isEditing && canApproveFile && (
                                            <TooltipProvider>
                                              {!(file.is_approved == "Approved" || file.is_approved == "Denied") ? canApprove && <div className="flex items-center mx-14">
                                                <Tooltip>
                                                  <TooltipTrigger asChild>
                                                    <Button
                                                      type="button"
                                                      variant="ghost"
                                                      size="icon"
                                                      className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                                                      onClick={async () => {
                                                        try {
                                                          await dispatch(UpdateTaskFileStatus({ taskId: taskId.toString(), fileId: file.ID.toString(), status: "Approved" })).unwrap();
                                                          getTaskFiles()
                                                        } catch (error) {
                                                          getTaskFiles()
                                                          ////console.log("Error approving file:", error);

                                                        }
                                                      }}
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
                                                      onClick={async () => {
                                                        try {
                                                          await dispatch(UpdateTaskFileStatus({ taskId: taskId.toString(), fileId: file.ID.toString(), status: "Denied" })).unwrap();
                                                          getTaskFiles()
                                                        } catch (error) {
                                                          getTaskFiles()
                                                          ////console.log("Error approving file:", error);

                                                        }
                                                      }}
                                                    >
                                                      <XCircle className="w-4 h-4" />
                                                    </Button>
                                                  </TooltipTrigger>
                                                  <TooltipContent>
                                                    <p>Cancel Request</p>
                                                  </TooltipContent>
                                                </Tooltip>
                                              </div>:<div className={` flex items-center mx-14 justify-start text-center text-sm ${file.is_approved == "Approved"?"text-green-600":"text-red-600"}`}>{file?.is_approved}</div>}
                                            </TooltipProvider>)}
                                          {!isEditing && canDownload && (
                                            <Button
                                              type="button"
                                              variant="ghost"
                                              size="icon"
                                              onClick={() => handleDownload(file.file_name,`${apiBaseUrl}/files/${file.file_path}`)}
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
                                                onClick={async () => {
                                                  setDwgData(null)
                                                  setDownloadurl(file?.file_path)
                                                  setIframeLoaded(false);
                                                  if (file.file_name?.endsWith(".dwg")) {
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
                                                  <div className="flex justify-center ">
                                                    <img
                                                      src={`${apiBaseUrl}/files/${downloadurl}`}
                                                      alt={file.file_name}
                                                      className="max-w-full  object-contain"
                                                    />
                                                  </div>
                                                ) : file?.file_type?.startsWith("video/") && file.file_path ? (
                                                  <div className="relative w-full aspect-video  bg-black flex items-center justify-center">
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
                                                    ) : !isConverting && (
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
                                                        `${apiBaseUrl}/files/${downloadurl}`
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
                                          {canDeleteFile && isEditing&& (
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
                                        {canView&&<Dialog>
                                          <DialogTrigger asChild>
                                            <Button
                                              type="button"
                                              variant="ghost"
                                              size="icon"
                                            >
                                              <Eye className="h-4 w-4" />
                                            </Button>
                                          </DialogTrigger>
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
                                        </Dialog>}

                                       {canDeleteFile && <Button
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
                            {isEditing && canAddStaff && (
                              <Select
                                value={assigneeSelectValue}
                                onValueChange={(value) => {
                                  handleAssigneeAdd(value);
                                  setAssigneeSelectValue(""); // Clear after selection
                                }}
                              >
                                <SelectTrigger disabled={!isEditing}>
                                  <SelectValue placeholder="Add assignee" />
                                </SelectTrigger>
                                <SelectContent>
                                  {projectData?.contractorID&&AsigneesList.length == 0?
                                  (<div>
                                    <span className="text-sm text-muted-foreground pl-6">
                                      No assignees available
                                    </span>
                                  </div>)
                                  :AsigneesList?.map((agency, index) => (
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
                                  
                                </SelectContent>
                              </Select>
                            )}

                            <div className="flex flex-wrap gap-2 mt-2">
                              {selectedAssignees?.map((assignee) => (
                                <div
                                  key={assignee?.username}
                                  className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                                >
                                  <span className="text-sm">
                                    {assignee?.username}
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
                              {selectedAssignees.length === 0 && (
                                <span className="text-sm text-muted-foreground">
                                  No assignees added
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>
                  </Form>
                </Card>

                {canListSubTask&&<Card className="p-6 my-6">
                  <h1 className="text-lg font-semibold">Sub Tasks</h1>
                  <SubTaskKanbanBoard
                    taskid={Number(taskId)}
                    projectid={Number(id)}
                    milestoneId={Number(milestoneId)}
                    subtask={null}
                    
                  />
                </Card>}

                {/* <div className="mt-8">
                  <Card className="p-6">
                    <h2 className="text-xl font-semibold mb-4">Timesheet</h2>
                    <TimesheetTable />
                  </Card>
                </div> */}
              </div>

              <div className="col-span-1">
                <Card className="p-6 ">
                  <div className="flex justify-between my-2">
                    <h2 className="text-xl font-semibold mb-4">Task Updates</h2>
                    {canAddUpdates && activeTab === "updates" && (!isUpdateAddOpen ? <Button onClick={() => setIsUpdateAddOpen(true)} className="!py-1 h-8">Add Update</Button> : <Button variant="destructive" onClick={() => {
                      setIscancel(true)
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
                      <UpdateTask open={isUpdateAddOpen} setOpen={setIsUpdateAddOpen} cancel={iscancel} setCancel={setIscancel} />
                    </TabsContent>
                    <TabsContent value="history" className="mt-4">
                      <div className="text-sm text-muted-foreground max-h-[500px] overflow-auto hide-scrollbar hover-scrollbar">
                        {TaskHistory ? (
                          <div className="space-y-4">
                            {Array.isArray(TaskHistory) &&
                              TaskHistory.length > 0 ? (
                              TaskHistory.map((taskhistory) => (
                                <div
                                  key={taskhistory.id}
                                  className="p-4 rounded-lg glass-card space-y-2"
                                >
                                  <div className="flex items-start gap-3">
                                    <Avatar className="h-8 w-8">
                                      <AvatarImage
                                        src={
                                          taskhistory.user.profile_image ? (`${apiBaseUrl}/files/${taskhistory.user.profile_image}`) : (undefined)

                                        }
                                        alt={
                                          taskhistory.user?.username ?? "User"
                                        }
                                      />
                                      <AvatarFallback>
                                        {taskhistory.user?.firstname?.[0]?.toUpperCase() ??
                                          "U"}
                                      </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-1">
                                      <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-gray-800">
                                          {taskhistory.user?.username ??
                                            "Unknown User"}
                                        </p>

                                        <div className="flex items-center text-xs gap-2">
                                          {taskhistory?.createdAt &&
                                            !isNaN(
                                              new Date(
                                                taskhistory.createdAt
                                              ).getTime()
                                            ) ? (
                                            <>
                                              <time className="text-sm text-muted-foreground">
                                                {format(
                                                  new Date(
                                                    taskhistory.createdAt
                                                  ),
                                                  "MMM d,yyyy"
                                                )}
                                              </time>
                                              {` ${new Date(
                                                taskhistory.createdAt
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
                                          {taskhistory?.type ?? "Unknown"}
                                        </span>
                                      </p>

                                      {taskhistory?.description && (
                                        <p className="text-sm text-gray-700 dark:text-gray-100/50">
                                          {taskhistory.description}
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
                                     No task history available.
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                            )}
                          </div>
                        ) : (
                          "Task history will be displayed here"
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