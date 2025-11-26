import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import {
  CaptionsOff,
  Check,
  Clock,
  IndianRupee,
  ListTodo,
  PlayCircle,
  Plus,
  Trash2,
  UserMinus
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult
} from "@hello-pangea/dnd";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { TaskListTable } from "./TaskListTable";
// import { SubTask} from "@/samples/SampleDatas";
import { c } from "node_modules/framer-motion/dist/types.d-6pKw1mTI";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import {
  CreateSubTasks,
  deletedSubTask,
  getSubTasks,
  getSubTasksChildren,
  UpdatesubTaskStatus
} from "@/redux/slices/subTaskSlice";
import { AppDispatch } from "@/redux/store";
import { getListTaskById, UpdateTaskStatus } from "@/redux/slices/TaskSlice";
import Milestones from "@/pages/projects/Milestones";
import { GetMilestonOfProjectid } from "@/redux/slices/milestoneSlice";
import { SubTask } from "@/types/subtask";
import { getAsignees, getProjectsByid } from "@/redux/slices/projectSlice";
import { SubTaskListTable } from "./SubtaskListTable";

interface KanbanBoardProps {
  subtaskview?: SubTask[];
  taskid: number;
  projectid: number;
  milestoneId?: number;
  subtask?: SubTask|null;
}

interface Column {
  id: string;
  title: string;
  icon: React.ReactNode;
  subtasks: SubTask[];
  
}

export function SubTaskKanbanBoard({ taskid, projectid,milestoneId,subtask }: KanbanBoardProps) {
  const navigate = useNavigate();
  const [subtasks, setSubTasks] = useState<SubTask[] | null>(null);
  const [toggleView, setToggleView] = useState<string>("kanban");
  const setMilestones = useAppSelector((state) => state.mileston.milestones);
  const [isKanbanView, setIsKanbanView] = useState(true);
   // State to control the dialog's open/close state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  // State to store the ID of the subtask to be deleted
  const [subtaskIdToDelete, setSubtaskIdToDelete] = useState<number | null>(null);
    const selectedTask = useAppSelector((state)=>state.tasks.selectedTask)


  const { id, taskId, subtaskId } = useParams<{
    id: string;
    taskId: string;
    subtaskId: string;
  }>();
 //console.log("Subtask ID from URL:", subtaskId);
  
  const savedTask = useAppSelector(
    (state) => state.project?.savedTask?.tasks[0]
  );

  const projectDetail = useAppSelector((state) => state.project.ProjectDetial);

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Validation error states
  const [nameError, setNameError] = useState<string | null>(null);
  const [priorityError, setPriorityError] = useState<string | null>(null);
  const [startDateError, setStartDateError] = useState<string | null>(null);
  const [endDateError, setEndDateError] = useState<string | null>(null);
  const [MilestoneError, setMilestoneError] = useState<string | null>(null);

  const permissions = useAppSelector((state) => state.permission?.permissions);

  const canCreateSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create subtask"
  )?.permission;

   const canListSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list subtasks"
  )?.permission;

const canViewSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can view subtask"
  )?.permission;

  const canDeleteSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can delete subtask"
  )?.permission;

  const canChangeStatusSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can change subtask status"
  )?.permission;

  const subTasks = useAppSelector((state) => state.subtasks.subtasks);
  const dispatch = useDispatch<AppDispatch>();

  const getProjectDetails = () => {
    dispatch(getProjectsByid(projectid)).unwrap();
  }; 
  

  const getTaskDetails = () => {
    dispatch(getListTaskById({ milestoneId:milestoneId, taskid })).unwrap();
  };
  const getMilestones = () => {
    dispatch(GetMilestonOfProjectid({ projectid: String(projectid) })).unwrap();
  };

  const getAsigneesData = async () => {
    const contractorId = projectDetail?.contractorID;
    if (contractorId) {
      await dispatch(getAsignees(contractorId.toString())).unwrap();
    }
  };

  const getSubTaskView = async (limits: number, pages: number) => {
    try {
      const response = await dispatch(
        getSubTasks({ taskid: taskid, limit: limits, page: pages })
      ).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };

  const getSubTaskData = async () => {
    try {
      const response = await dispatch(getSubTasks({ taskid: taskid })).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };

  const getSubTaskChildrenData = async () => {
    try {
      const response = await dispatch(getSubTasksChildren({ taskid: taskid,subtaskId:Number(subtaskId)})).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };



  useEffect(() => {
    if (toggleView === "kanban") {
      
      if(subtaskId){
        getSubTaskChildrenData();
      }else{
      getSubTaskData();

      }
    }
    getTaskDetails();
    getMilestones();
    getProjectDetails();
    getAsigneesData();
  }, [taskid, projectid,subtaskId, isKanbanView]);

  useEffect(() => {
    if (toggleView === "list") {
      setIsKanbanView(false);
    } else {
      setIsKanbanView(true);
    }
  }, [toggleView]);

  useEffect(() => {
    if (subTasks) setSubTasks(subTasks);
  }, [subTasks]);

  const AsigneesList = useAppSelector((state) => state.project.assignees);

  const savedAsigneesList = savedTask?.assignees_ids?.map((asignee) => {
    const foundAsignee = AsigneesList?.find((a) => a.ID === asignee);
    return foundAsignee
      ? { id: foundAsignee.ID, username: foundAsignee.username }
      : null;
  });

  const [selectedAssignees, setSelectedAssignees] = useState<
    { id: number; username: string }[]
  >(savedAsigneesList || []);
  const [contractorId, setContractorId] = useState<number>(0);

  const handleAssigneeAdd = (value: string) => {
    const parsed = JSON.parse(value); // { id: number, username: string }
    // if (!selectedAssignees.includes(value)) {
    //   setSelectedAssignees((prev) => [...prev, value]);
    //   toast.success("Assignee added successfully");
    // }
    if (!selectedAssignees.find((a) => a?.id === parsed.id)) {
      setSelectedAssignees((prev) => [...prev, parsed]);
      toast.success("Assignee added successfully");
    }
  };

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedAssignees((prev) => prev.filter((a) => a.id !== assigneeId));
    toast.success("Assignee removed successfully");
  };

  const [columns, setcolumns] = useState<Column[]>();
  useEffect(() => {
    setcolumns([
      {
        id: "NotStarted",
        title: "Not Started",
        icon: <ListTodo className="h-5 w-5 text-gray-500" />,

        subtasks: Array.isArray(subTasks)
          ? subTasks.filter(
              (subtask) => subtask?.subtask_status === "NotStarted"
            )
          : []
      },
      {
        id: "InProgress",
        title: "In Progress",
        icon: <PlayCircle className="h-5 w-5 text-blue-500" />,
        subtasks: Array.isArray(subTasks)
          ? subTasks.filter(
              (subtask) => subtask?.subtask_status === "InProgress"
            )
          : []
      },
      {
        id: "Completed",
        title: "Completed",
        icon: <Check className="h-5 w-5 text-blue-500" />,
        subtasks: Array.isArray(subTasks)
          ? subTasks.filter(
              (subtask) => subtask?.subtask_status === "Completed"
            )
          : []
      }
    ]);
  }, [subTasks]);

  const handleCreateSubTask = async () => {
    let isValid = true;

    // Validate subtask_name
    if (!newsubTask.subtask_name || newsubTask.subtask_name.trim() === "") {
      setNameError("Subtask Name is required");
      isValid = false;
    } else {
      setNameError(null);
    }

    // Validate subtask_priority
    if (!newsubTask.subtask_priority || newsubTask.subtask_priority.trim() === "") {
        setPriorityError("Priority is required");
        isValid = false;
    } else {
        setPriorityError(null);
    }

    // Validate start_date
    if (!newsubTask.start_date || newsubTask.start_date.trim() === "") {
        setStartDateError("Starting Date is required");
        isValid = false;
    } else {
        setStartDateError(null);
    }

    // Validate end_date
    if (!newsubTask.end_date || newsubTask.end_date.trim() === "") {
        setEndDateError("Ending Date is required");
        isValid = false;
    } else {
        setEndDateError(null);
    }

    //  if (!newsubTask.milestone_id) {
    //     setMilestoneError("MileStone is required")
    //     isValid=false
    // } else {
    //     setMilestoneError(null);
    // }

    if (!isValid) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const isValidDate = (date: any) => date && !isNaN(new Date(date).getTime());
    const assignee_id = selectedAssignees.map((assignee) => Number(assignee.id));
    const formData = new FormData();

    const newSubTaskData = {
      subtask_name: newsubTask.subtask_name,
      subtask_description: newsubTask.subtask_description,
      subtask_status: newsubTask.subtask_status,
      subtask_priority: newsubTask.subtask_priority,
      subtask_cost: newsubTask.subtask_cost,
      end_date: isValidDate(newsubTask.end_date)
        ? new Date(newsubTask.end_date).toISOString()
        : "",
      start_date: isValidDate(newsubTask.start_date)
        ? new Date(newsubTask.start_date).toISOString()
        : "",
      // milestone_id: newsubTask.milestone_id,
      assignees_ids: assignee_id,
      parent_subtask_id:subtaskId ? Number(subtaskId) : null
    };

    formData.append("data", JSON.stringify(newSubTaskData));

    if (newsubTask.subtask_thumbnail) {
      formData.append("subtask_thumbnail", newsubTask.subtask_thumbnail);
    }

    if (Array.isArray(newsubTask.files) && newsubTask.files.length > 0) {
      newsubTask.files.forEach((file: File) => {
        formData.append("files", file);
      });
    }

    try {
      await dispatch(CreateSubTasks({ taskid, data: formData })).unwrap()
         if(subtaskId){
        getSubTaskChildrenData();
      }else{
      getSubTaskData()
    }
          toast.success("SubTask created successfully");
          // Reset form state
    setNewSubTask({
      subtask_status: "Not Started",
      subtask_cost: "",
      subtask_priority: "Low",
      subtask_name: "",
      subtask_description: "",
      start_date: new Date().toISOString(),
      end_date: new Date().toISOString(),
      assignees_ids: [],
      milestone_id: null,
      subtask_thumbnail: null,
      files: []
    });
    setSelectedAssignees([]); // Also clear assignees after creation
    setIsDialogOpen(false);
      
    } catch (error) {
      console.error("Create SubTask Error:", error);

      let errorMessage = "Failed to create SubTask";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast.error(errorMessage);
    }

    
  };

const handleDeleteSubTask = async (subtaskid: number, closeDialog: () => void) => {

  try {
    await dispatch(
      deletedSubTask({ taskid: Number(taskId), subtaskid })
    ).unwrap();
    toast.success("Subtask deleted successfully");
    closeDialog();
    if(subtaskId){
        getSubTaskChildrenData();
      }else{
      getSubTaskData();

      }
     // Close the dialog after successful deletion
  } catch (error: any) {
    let errorMessage = "Failed to delete Task";

    if (error?.message) {
      errorMessage = error.message;
    } else if (typeof error === "string") {
      errorMessage = error;
    }

    toast.error(errorMessage);
    console.error("Delete Task failed:", error);
  }
};


  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
      case "medium":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
      case "low":
        return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300";
    }
  };



  const getRandomBackgroundColor = (status: string) => {
    switch (status) {
      case "NotStarted":
      case "todo":
        return "bg-red-500/30";
      case "InProgress":
        return "bg-orange-500/30";
      case "Completed":
        return "bg-green-500/30";
      default:
        return "bg-gray-500/30";
    }
  };

  const UpdatedSubTask = async (
    taskId: number,
    subtask_status: string,
    subtaskId: number
  ) => {
    try {
      const response = await dispatch(
        UpdatesubTaskStatus({
          subtaskid: subtaskId,
          taskid: taskId,
          subtask_status: subtask_status
        })
      ).unwrap();
    } catch (error: any) {
      console.error("Error fetching Subtasks:", error);
      toast.error("Error fetching Subtasks: " + (error.message || error));
    }
  };

  const onDragEnd = async (result: DropResult) => {
    if(!canChangeStatusSubTask){
      toast.error("You have no permission to change subtask status")
      return
    }
    const { destination, source, draggableId } = result;

    if (
      !destination ||
      (destination.droppableId === source.droppableId &&
        destination.index === source.index)
    ) {
      return;
    }
    const updatedsubTasks = subtasks.map((subtask) => {
      if (String(subtask.ID) === draggableId) {
        return {
          ...subtask,
          subtask_status: destination.droppableId as
            | "NotStarted"
            | "InProgress"
            | "Completed"
        };
      }
      return subtask;
    });

    setSubTasks(updatedsubTasks);

    const updatedsubTask = updatedsubTasks.find(
      (task) => String(task.ID) === draggableId
    );
    if (updatedsubTask) {
      try {
        // Ensure updatedTask.status is a string

        const subtask_status = updatedsubTask.subtask_status as
          | "NotStarted"
          | "InProgress"
          | "Completed";

        const taskId =
          typeof updatedsubTask.task_id === "string"
            ? Number(updatedsubTask.task_id)
            : updatedsubTask.task_id;
        const subtaskid =
          typeof updatedsubTask.ID === "string"
            ? Number(updatedsubTask.ID)
            : updatedsubTask.ID;

        await UpdatedSubTask(taskId, subtask_status, subtaskid).then(()=> toast.success(
          `Subtask moved to ${destination.droppableId.replace(/_/g, " ")}`
        ));

        if(subtaskId){
         //console.log("Subtask ID:", subtaskId);
          
        getSubTaskChildrenData();
      }else{
      getSubTaskData()
    }
        // Call your UpdateTask function
       getProjectDetails()
       getTaskDetails();
      } catch (error) {
        console.error("Error updating Subtask:", error);
        toast.error("Failed to update Subtask status.");
      }
    }
  };

  const getColumnTasks = (columnId: string) => {
    if (!Array.isArray(subtasks)) {
      console.error("Expected subtasks to be an array", subtasks);
      return [];
    }

    return subtasks.filter((task) => task.subtask_status === columnId);
  };

const handleCardClick = (subtaskId: string, event: React.MouseEvent) => {
  // Even with state management, it's good practice to keep this check
  // as a final safeguard, though the primary prevention is on the button's onClick
  const clickedElement = event.target as HTMLElement;
  const deleteButton = clickedElement.closest("#delete-button");

  if (deleteButton) {
    event.stopPropagation(); // Still stop propagation for good measure
    return;
  }

  navigate(`/projects/${id}/milestone/${milestoneId}/tasks/${taskId}/subtasks/${subtaskId}`);
  window.scrollTo({ top: 0, behavior: "instant" });
};

  const getProgressValue = (task: SubTask) => {
    return task.subtaskProgress !== undefined
      ? task.subtaskProgress
      : getProgressValueSub(task.subtask_status);
  };

  const calculateProgress = (task: SubTask) => {
    if (!task.start_date || !task.end_date) return 50;

    const start = new Date(task.start_date).getTime();
    const end = new Date(task.end_date).getTime();
    const now = new Date().getTime();

    if (now <= start) return 0;
    if (now >= end) return 100;

    const totalDuration = end - start;
    const elapsed = now - start;
    return Math.round((elapsed / totalDuration) * 100);
  };

  const getProgressValueSub = (subtask_status: string) => {
    switch (subtask_status) {
      case "Not Started":
        return 0;
      case "In Progress":
        return 60;
      case "Completed":
        return 100;
      default:
        return 0;
    }
  };
  const isAnyTaskPresent = columns?.some(col => col.subtasks && col.subtasks.length > 0);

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
    <div className="space-y-4 w-[80vw] md:w-full">
      <div className="flex justify-end items-center ">
        <div className="flex gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
             {canCreateSubTask && <Button variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Create Subtask
              </Button>}
            </DialogTrigger>
            <DialogContent className="max-h-[90vh]  overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Subtask</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div></div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subtask Name<span className="text-red-600 ml-1">*</span></label>
                  <Input
                    placeholder="Enter subtask name"
                    value={newsubTask.subtask_name || ""}
                    onChange={(e) => {
                      setNewSubTask({
                        ...newsubTask,
                        subtask_name: e.target.value
                      });
                      setNameError(null); // Clear error on change
                    }}
                    className={nameError ? "border-red-500" : ""} // Add red border
                  />
                  {nameError && <p className="text-red-500 text-xs mt-1">{nameError}</p>}
                </div>
                {/* {newTask?.taskType == "sub" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Parent Task</label>
                    <Select
                      value={newTask.parent}
                      onValueChange={(value) =>
                        setNewTask({ ...newTask, parent: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select parent task" />
                      </SelectTrigger>
                      <SelectContent>
                        {tasks.map((task) => (
                          <SelectItem value={task?.name}>
                            {task?.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )} */}

                {/* <div className="space-y-2">
                  <label className="text-sm font-medium">Milestone<span className="text-red-600 ml-1">*</span></label>
                  <Select
                    value={String(newsubTask.milestone_id)} // Controlled value
                    onValueChange={(value) =>
                      setNewSubTask({
                        ...newsubTask,
                        milestone_id: Number(value)
                      })
                    }
                    
                  >
                    <SelectTrigger className={MilestoneError ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select Milestone" />
                    </SelectTrigger>
                    <SelectContent>
                      {setMilestones.map((milestone) => (
                        <SelectItem
                          key={milestone.ID}
                          value={String(milestone.ID)}
                        >
                          {milestone.title}
                        </SelectItem>
                      ))}
                      {setMilestones.length === 0 && (
                        <SelectItem value="0" disabled>
                          No milestones available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                                    {MilestoneError && <p className="text-red-500 text-xs mt-1">{MilestoneError}</p>}

                </div> */}

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Enter task description"
                    value={newsubTask.subtask_description || ""}
                    onChange={(e) =>
                      setNewSubTask({
                        ...newsubTask,
                        subtask_description: e.target.value
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority<span className="text-red-600 ml-1">*</span></label>
                  <Select
                    value={newsubTask.subtask_priority}
                    onValueChange={(value) => {
                      setNewSubTask({
                        ...newsubTask,
                        subtask_priority: value as "High" | "Medium" | "Low"
                      });
                      setPriorityError(null); // Clear error on change
                    }}
                  >
                    <SelectTrigger className={priorityError ? "border-red-500" : ""}> {/* Add red border */}
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                  {priorityError && <p className="text-red-500 text-xs mt-1">{priorityError}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={newsubTask.subtask_status}
                    onValueChange={(value) =>
                      setNewSubTask({
                        ...newsubTask,
                        subtask_status: value as
                          | "NotStarted"
                          | "InProgress"
                          | "Completed"
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NotStarted">Not Started</SelectItem>
                      <SelectItem value="InProgress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>

                  {
                    <div className="w-full">
                      <label>Assignees</label>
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
                          {AsigneesList?.length === 0 && (
                            <SelectItem value="0" disabled>
                              No assignees available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedAssignees.map((assignee) => (
                          <div
                            key={assignee.username}
                            className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                          >
                            <span className="text-sm">{assignee.username}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5"
                              onClick={() => handleAssigneeRemove(assignee.id)}
                            >
                              <UserMinus className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  }
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Starting Date<span className="text-red-600 ml-1">*</span></label>
                     {subtaskId && subtask ? <p className="text-xs text-gray-400">
          {(subtask?.start_date && subtask?.end_date)
            ? `* select a date between ${formatDate(new Date(subtask?.start_date).toLocaleDateString())} and ${formatDate(new Date(subtask?.end_date).toLocaleDateString())}`
            : subtask?.start_date
            ? `* select a date after ${formatDate(new Date(subtask?.start_date).toLocaleDateString())}`
            : '* select subtask Start Date and End Date First'}
        </p>:<p className="text-xs text-gray-400">
          {(selectedTask?.startDate && selectedTask?.endDate)
            ? `* select a date between ${formatDate(new Date(selectedTask?.startDate).toLocaleDateString())} and ${formatDate(new Date(selectedTask?.endDate).toLocaleDateString())}`
            : selectedTask?.startDate
            ? `* select a date after ${formatDate(new Date(selectedTask?.startDate).toLocaleDateString())}`
            : '* select task Start Date and End Date First'}
        </p>}
                    <Input
                      type="date"
                      
                       min={
              subtaskId && subtask?.start_date
                ? formatToDateInput(subtask?.start_date)
                : selectedTask?.startDate
                ? formatToDateInput(selectedTask?.startDate)
                : undefined
            }
            max={
              subtaskId && subtask?.end_date
                ? formatToDateInput(subtask?.end_date)
                : selectedTask?.endDate
                ? formatToDateInput(selectedTask?.endDate)
                : undefined
            }
                      value={
                        newsubTask.start_date
                          ? new Date(newsubTask.start_date)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      onChange={(e) => {
                        setNewSubTask({
                          ...newsubTask,
                          start_date: new Date(e.target.value).toISOString()
                        });
                        setStartDateError(null); // Clear error on change
                      }}
                      className={startDateError ? "border-red-500" : ""} 
                    />
                    {startDateError && <p className="text-red-500 text-xs mt-1">{startDateError}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Ending Date<span className="text-red-600 ml-1">*</span></label>
                     <p className="text-xs text-gray-400">
          {(newsubTask?.start_date && (subtaskId && subtask ? subtask?.end_date : selectedTask?.endDate))
            ? `* select a date between ${formatDate(new Date(newsubTask?.start_date).toLocaleDateString())} and ${formatDate(new Date(subtaskId && subtask ? subtask?.end_date : selectedTask?.endDate).toLocaleDateString())}`
            : newsubTask?.start_date
            ? `* select a date after ${formatDate(new Date(newsubTask?.start_date).toLocaleDateString())}`
            : '* select a Start Date First'}
        </p>
                    <Input
                      type="date"
                      disabled={!newsubTask?.start_date}
                      min={
                        newsubTask?.start_date
                          ? new Date(newsubTask?.start_date)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      max={
              subtaskId && subtask?.end_date
                ? formatToDateInput(subtask?.end_date)
                : selectedTask?.endDate
                ? formatToDateInput(selectedTask?.endDate)
                : undefined
            }
                      value={
                        newsubTask?.end_date
                          ? new Date(newsubTask?.end_date)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      onChange={(e) => {
                        setNewSubTask({
                          ...newsubTask,
                          end_date: new Date(e.target.value).toISOString()
                        });
                        setEndDateError(null); // Clear error on change
                      }}
                      className={endDateError ? "border-red-500" : ""} 
                   
                    />
                    {endDateError && <p className="text-red-500 text-xs mt-1">{endDateError}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Subtask Cost</label>
                    <div className="relative">
                      <Input
                        placeholder="Enter subtask cost"
                        value={newsubTask.subtask_cost || ""}
                        onChange={(e) =>
                          setNewSubTask({
                            ...newsubTask,
                            subtask_cost: e.target.value
                          })
                        }
                      />
                      <div className="absolute right-0 bottom-0 border-l border-gray-300 rounded-r-md w-[10%] h-full flex items-center justify-center">
                        <IndianRupee size={14} />
                      </div>
                    </div>
                  </div>
                </div>
                <Button onClick={handleCreateSubTask} className="w-full">
                  Create Subtask
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button
            type="button"
            onClick={() => setToggleView("kanban")}
            variant="outline"
            className="w-10"
          >
            <svg
              width="582"
              height="582"
              viewBox="0 0 512 512"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M36 21C27.7157 21 21 27.7157 21 36V39.1732C21 47.4574 27.7157 54.1732 36 54.1732H477C485.284 54.1732 492 47.4574 492 39.1732V36C492 27.7157 485.284 21 477 21H36ZM86.3146 75.9073H174.755C218.708 75.9073 240.07 93.8508 240.07 130.791V435.116C240.07 472.056 218.708 490 174.755 490H86.3146C42.3615 490 21 472.057 21 435.116V130.791C21 93.8508 42.3615 75.9073 86.3146 75.9073ZM338.245 75.9073H426.685C470.639 75.9073 492 93.8508 492 130.791V300.295C492 337.236 470.639 355.179 426.685 355.179H338.245C294.292 355.179 272.93 337.236 272.93 300.295V130.791C272.93 93.8508 294.292 75.9073 338.245 75.9073Z"
                fill="currentColor"
              />
            </svg>
          </Button>
          <Button
            type="button"
            onClick={() => setToggleView("list")}
            variant="outline"
            className="w-10"
          >
            <svg
              width="582"
              height="582"
              viewBox="0 0 582 582"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g clipPath="url(#clip0_13_5)">
                <path
                  d="M47 338.6H102.333V241.4H47V338.6ZM47 533H102.333V435.8H47V533ZM47 144.2H102.333V47H47V144.2ZM157.667 338.6H545V241.4H157.667V338.6ZM157.667 533H545V435.8H157.667V533ZM157.667 47V144.2H545V47H157.667Z"
                  fill="currentColor"
                />
              </g>
              <defs>
                <clipPath id="clip0_13_5">
                  <rect width="582" height="582" fill="white" />
                </clipPath>
              </defs>
            </svg>
          </Button>
        </div>
      </div>
      {toggleView == "kanban" && canListSubTask && (
        <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:max-h-[70vh] md:grid-cols-3 gap-6">
        {columns?.map((column) => {
          const columnTasks = getColumnTasks(column.id);
          const isEmpty = columnTasks.length === 0;

          return (
            <div key={column.id} className="space-y-4">
              {/* Column Header */}
              <div className="flex items-center gap-2">
                {column.icon}
                <h4 className="font-medium">{column.title}</h4>
                <span className="ml-auto bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full text-sm">
                  {columnTasks.length}
                </span>
              </div>

              {/* Scrollable Column Content */}
              <Droppable droppableId={column.id}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="group space-y-4 max-h-[50vh] md:min-h-[300px] overflow-y-auto p-1 scrollbar-hide hover:scrollbar-default"
                  >
                    {isEmpty ? (
                      <Card className="bg-gray-100 dark:bg-opacity-10 transition-colors duration-200 hover:shadow-md w-full">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex flex-col gap-4 justify-center items-center h-[172px]">
                            <CaptionsOff
                              strokeWidth={1}
                              size={40}
                              className="text-gray-300"
                            />
                            <span className="text-xs text-gray-400">
                              No Subtasks in This Status
                            </span>
                          {(column?.title !== "Draft" && isAnyTaskPresent) && (
                                  <span className="text-[11px] text-gray-400">
                                    Drop Here to add
                                  </span>
                                )}
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      columnTasks.map((task, index) => (
                        <Draggable
                          key={task.ID}
                          draggableId={task.ID.toString()}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                opacity: snapshot.isDragging ? 0.8 : 1,
                                marginBottom: '16px'
                              }}
                              onClick={(e) => {
                                if(canViewSubTask){
                                handleCardClick(task.ID.toString(), e)}}}
                              className="cursor-pointer relative group"
                            >
                              <Card
                                className={`${getRandomBackgroundColor(
                                  task.subtask_status
                                )} dark:bg-opacity-10 transition-colors duration-200 hover:shadow-md`}
                              >
                                <CardContent className="p-4 space-y-3">
                                  <h1 className="font-semibold">#{index + 1}</h1>
                                  <div className="flex items-start justify-between gap-4">
                                    <h5 className="font-medium line-clamp-2">
                                      {task.subtask_name}
                                    </h5>
                                    {task.subtask_thumbnail && (
                                      <img
                                        src={task.subtask_thumbnail}
                                        alt={task.subtask_name}
                                        className="w-12 h-12 rounded object-cover"
                                      />
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-2 text-sm">
                                    <span
                                      className={`px-2 py-1 rounded-full ${getPriorityColor(
                                        task.subtask_priority
                                      )}`}
                                    >
                                      {task.subtask_priority}
                                    </span>
                                    {task?.assignees?.map((assignee) => (
                                      <span
                                        key={assignee.ID}
                                        className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2 py-1 rounded-full"
                                      >
                                        {assignee.username}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                      <Clock className="h-4 w-4" />
                                      <span>
                                        {format(
                                          new Date(task.start_date),
                                          "MMM d"
                                        )}{" "}
                                        -{" "}
                                        {format(
                                          new Date(task.end_date),
                                          "MMM d"
                                        )}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Progress
                                        value={Math.round(
                                          parseFloat(
                                            task?.subtaskProgress.replace("%", "")
                                          )
                                        )}
                                        className="h-2 flex-1"
                                      />
                                      <span className="text-sm font-medium">
                                        {`${parseFloat(
                                          task?.subtaskProgress.replace("%", "")
                                        ).toFixed(2)}`}%
                                      </span>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      {/* The button that opens the dialog */}
                                     {canDeleteSubTask&& <Button
                                        variant="ghost"
                                        size="icon"
                                        id="delete-button" // Keep the ID for handleCardClick check
                                        className="delete-button h-8 w-8 bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800"
                                        onClick={(e) => {
                                          e.stopPropagation(); // VERY IMPORTANT: Stop propagation here!
                                          setSubtaskIdToDelete(task.ID); // Set the ID of the task to delete
                                          setIsDeleteDialogOpen(true); // Open the dialog
                                        }}
                                      >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                      </Button>}
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Delete task</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>

      {/* The Dialog component, controlled by state */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Task</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this task? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (subtaskIdToDelete !== null) {
                  handleDeleteSubTask(subtaskIdToDelete, () => setIsDeleteDialogOpen(false));
                }
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DragDropContext>
      )}
      {toggleView == "list" && (
        <div>
          <SubTaskListTable
            getFun={getSubTaskData}
            getChild={getSubTaskChildrenData}
            Subtasks={subTasks}
            projectid={projectid}
            milestoneId={milestoneId}
          />
        </div>
      )}
    </div>
  );
}