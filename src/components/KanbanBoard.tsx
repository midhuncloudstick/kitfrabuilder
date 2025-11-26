import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import {
  CaptionsOff,
  Check,
  Clock,
  Download,
  IndianRupee,
  ListTodo,
  PlayCircle,
  Plus,
  Trash2,
  UserMinus
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import { Milestone, Task } from "@/samples/SampleDatas";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";
import {
  CreateTasks,
  CreateTaskUpdates,
  deletedTask,
  getTasks,
  HistoryOfTaskUpdate,
  getTaskUpdate,
  setTasks,
  UpdateTaskStatus,
  UpdateAllTask,
  setTaskData,
} from "@/redux/slices/TaskSlice";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { AppDispatch } from "@/redux/store";
import { FormLabel } from "./ui/form";
import { useForm } from "react-hook-form";
import { getAsignees, getProjectsByid } from "@/redux/slices/projectSlice";
import { c, T } from "node_modules/framer-motion/dist/types.d-6pKw1mTI";
import { title } from "node:process";
import axios from "axios";
import { Milestoneinterface } from "@/redux/slices/milestoneSlice";

interface KanbanBoardProps {
  projectid: any;
  milestone:Milestoneinterface
}

interface Column {
  id: string;
  title: string;
  icon: React.ReactNode;
  tasks: Task[];
  
}

export function KanbanBoard({ projectid,milestone }: KanbanBoardProps) {
  
  const tasksview = useAppSelector((state) => state.tasks.tasks);
  const [isKanbanView, setIsKanbanView] = useState(true);
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>(tasksview);
  const [toggleView, setToggleView] = useState<string>("list");
  const savedProject = useAppSelector((state) => state.project?.savedProject);
  const projectDetail = useAppSelector((state) => state.project.ProjectDetial);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [subtaskIdToDelete, setSubtaskIdToDelete] = useState<number | null>(null);
  const savedTask = useAppSelector((state) => state.project?.savedTask?.tasks[0]);
  const TaskUpdate = useAppSelector((state) => state.tasks?.tasks);
  const form = useForm({ mode: "onChange" });
    const permissions = useAppSelector((state) => state.permission?.permissions);
  const canCreateTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create task"
  )?.permission;

 const canDeleteTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can delete task"
  )?.permission;

 const canChangeStatusTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can change task status"
  )?.permission;

  const canViewTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can view task"
  )?.permission;

   const canListTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list tasks"
  )?.permission;

 

  const [newTask, setNewTask] = useState<Partial<Task>>({
    status: "NotStarted",
    priority: "low",
    taskCost: "",
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    assignees_ids: []
  });

  const handleDeleteTask = async (taskid: number, closeDialog: () => void) => {
    try {
      await dispatch(
        deletedTask({ milestoneId: Number(milestone.ID), taskid: Number(taskid) })
      ).unwrap();
      closeDialog();
      getTaskView()
      toast.success("Task deleted successfully");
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

  const getProjectDetails = () => {
    dispatch(getProjectsByid(projectid)).unwrap();
  };

  const getTaskView = async (limits?: number, pages?: number) => {
    try {
      
      const response = await dispatch(
        getTasks({ milestoneId: milestone.ID})
      ).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };

  const getAsigneesData = async () => {
    const contractorId = projectDetail?.contractorID;
    if (contractorId) {
      await dispatch(getAsignees(contractorId.toString())).unwrap();
    }
  };

  useEffect(() => {
    getProjectDetails();
    if (toggleView === "kanban"&&canListTask) {
      getTaskView();
    }
    getAsigneesData();
  }, [milestone, isKanbanView]);

  useEffect(() => {
    setTasks(tasksview);
    if (toggleView === "list") {
      setIsKanbanView(false);
    } else {
      setIsKanbanView(true);
    }
  }, [tasksview, toggleView]);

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
    const parsed = JSON.parse(value);
    if (!selectedAssignees.find((a) => a?.id === parsed.id)) {
      setSelectedAssignees((prev) => [...prev, parsed]);
      toast.success("Assignee added successfully");
    }
  };

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedAssignees((prev) => prev.filter((a) => a.id !== assigneeId));
    toast.success("Assignee removed successfully");
  };

  const [isDialogTaskOpen, setIsDialogTaskOpen] = useState(false);
  const [columns, setColumns] = useState<Column[]>();

  useEffect(() => {
    setColumns([
      {
        id: "NotStarted",
        title: "Not Started",
        icon: <ListTodo className="h-5 w-5 text-gray-500" />,
        tasks: Array.isArray(tasks)
          ? tasks.filter((task) => task?.status === "NotStarted")
          : []
      },
      {
        id: "InProgress",
        title: "In Progress",
        icon: <PlayCircle className="h-5 w-5 text-gray-500" />,
        tasks: Array.isArray(tasks)
          ? tasks.filter((task) => task?.status === "InProgress")
          : []
      },
      {
        id: "Completed",
        title: "Completed",
        icon: <Check className="h-5 w-5 text-gray-500" />,
        tasks: Array.isArray(tasks)
          ? tasks.filter((task) => task?.status === "Completed")
          : []
      }
    ]);
  }, [tasks]);

  const dispatch = useDispatch<AppDispatch>();

  const validateForm = () => {
    form.clearErrors();
    let isValid = true;

    if (!newTask.name) {
      form.setError("taskName", {
        type: "required",
        message: "Task name is required"
      });
      isValid = false;
    }

    if (!newTask.priority) {
      form.setError("priority", {
        type: "required",
        message: "Priority is required"
      });
      isValid = false;
    }

    if (!newTask.startDate) {
      form.setError("startDate", {
        type: "required",
        message: "Start date is required"
      });
      isValid = false;
    } else {
      const startDate = new Date(newTask.startDate);
      if (isNaN(startDate.getTime())) {
        form.setError("startDate", {
          type: "invalid",
          message: "Invalid start date"
        });
        isValid = false;
      } else if (projectDetail?.startDate && startDate < new Date(projectDetail.startDate)) {
        form.setError("startDate", {
          type: "min",
          message: "Start date cannot be before project start"
        });
        isValid = false;
      } else if (projectDetail?.endDate && startDate > new Date(projectDetail.endDate)) {
        form.setError("startDate", {
          type: "max",
          message: "Start date cannot be after project end"
        });
        isValid = false;
      }
    }

    if (!newTask.endDate) {
      form.setError("endDate", {
        type: "required",
        message: "End date is required"
      });
      isValid = false;
    } else {
      const endDate = new Date(newTask.endDate);
      if (isNaN(endDate.getTime())) {
        form.setError("endDate", {
          type: "invalid",
          message: "Invalid end date"
        });
        isValid = false;
      } else if (newTask.startDate && endDate < new Date(newTask.startDate)) {
        form.setError("endDate", {
          type: "min",
          message: "End date cannot be before start date"
        });
        isValid = false;
      } else if (projectDetail?.endDate && endDate > new Date(projectDetail.endDate)) {
        form.setError("endDate", {
          type: "max",
          message: "End date cannot be after project end"
        });
        isValid = false;
      }
    }

    return isValid;
  };

const handleCreateTask = async () => {
    if (!validateForm()) {
      return;
    }

    const assignee_id = selectedAssignees.map((assignee) => assignee.id);
    const formData = new FormData();
    const newTaskData = {
      name: newTask.name,
      description: newTask.description,
      status: newTask.status,
      priority: newTask.priority,
      taskCost: newTask.taskCost,
      startDate: newTask.startDate,
      endDate: newTask.endDate,
      assignees_ids: assignee_id
    };

    formData.append("data", JSON.stringify(newTaskData));

    try {
      const resultAction = await dispatch(CreateTasks({ milestoneId:milestone?.ID, data: formData })).unwrap();
      // 'resultAction' now holds the fulfilled value of the CreateTasks thunk
      // Assuming 'resultAction' directly contains the message or the created task data
      
      // If resultAction directly contains the Task object, use it like this:
     // dispatch(setTaskData(resultAction.message)); 

      // If the message containing the task is nested, for example: resultAction.message
      // dispatch(setTaskData(resultAction.message)); 
      if(canListTask){
       await dispatch(getTasks({ milestoneId:milestone.ID,page:1,limit:5})).unwrap();
      }
      setSelectedAssignees([])
      toast.success("Task created successfully");
    setIsDialogTaskOpen(false);
     setNewTask({
      status: "NotStarted",
      taskCost: "",
      priority: "low",
      name: "",
      description: "",
      startDate: "",
      endDate: "",
      assignees_ids: []
    });

    } catch (error) {
      console.error("Create Task Error:", error);
      let errorMessage = "Failed to create Task";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
      toast.error(errorMessage);
    }
    
   
  };

  const isAnyTaskPresent = columns?.some(col => col.tasks && col.tasks.length > 0);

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

  const UpdatedTask = async (taskId: number, status: string) => {
    try {
      const response = await dispatch(
        UpdateTaskStatus({ milestoneId:milestone.ID, taskid: taskId, status: status })
      ).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.message || error));
    }
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if(!canChangeStatusTask){
      toast.error("you have no permission to change task status")
      return
    }

    if (
      !destination ||
      (destination.droppableId === source.droppableId &&
        destination.index === source.index)
    ) {
      return;
    }

    const updatedTasks = tasks.map((task) => {
      if (String(task.ID) === draggableId) {
        return {
          ...task,
          status: destination.droppableId as
            | "NotStarted"
            | "InProgress"
            | "Completed"
        };
      }
      return task;
    });

    setTasks(updatedTasks);

    const updatedTask = updatedTasks.find(
      (task) => String(task.ID) === draggableId
    );

    if (updatedTask) {
      try {
        const status = updatedTask.status as
          | "NotStarted"
          | "InProgress"
          | "Completed";
        const taskId =
          typeof updatedTask.ID === "string"
            ? Number(updatedTask.ID)
            : updatedTask.ID;
        await UpdatedTask(taskId, status);
        getTaskView(10, 1);
        toast.success(
          `Task moved to ${destination.droppableId.replace(/_/g, " ")}`
        );
        getProjectDetails();
      } catch (error) {
        console.error("Error updating task:", error);
        toast.error("Failed to update task status.");
      }
    }
  };

  const getColumnTasks = (columnId: string) => {
    return Array.isArray(tasks)
      ? tasks.filter((task) => task?.status === columnId)
      : [];
  };

  const handleCardClick = (taskId: string, event: React.MouseEvent) => {

    if(!canViewTask){
      toast.error("you have no permission to view task")
      return
    }
    const clickedElement = event.target as HTMLElement;
    const deleteButton = clickedElement.closest("#delete-button");

    if (deleteButton) {
      event.stopPropagation();
      return;
    }

    navigate(`/projects/${projectid}/milestone/${milestone.ID}/tasks/${taskId}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const calculateProgress = (task: Task) => {
    if (!task.startDate || !task.endDate) return 50;

    const start = new Date(task.startDate).getTime();
    const end = new Date(task.endDate).getTime();
    const now = new Date().getTime();

    if (now <= start) return 0;
    if (now >= end) return 100;

    const totalDuration = end - start;
    const elapsed = now - start;
    return Math.round((elapsed / totalDuration) * 100);
  };

  function formatDate(input) {
    const [month, day, year] = input.split('/');
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center my-4">
<h3 className="text-lg font-semibold">Tasks</h3>
        <div className="flex justify-end items-center">
        <div className="flex gap-2">
         {canCreateTask&& <Button
            variant="outline"
            onClick={() => setIsDialogTaskOpen(true)}
            className="gap-2 highlight-button"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </Button>}
          <Sheet open={isDialogTaskOpen} onOpenChange={setIsDialogTaskOpen}>
            <SheetContent className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Create New Task</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                 <span className="">Milestone : {milestone?.title}</span>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Task Name<span className="text-xs text-red-600 ml-1">*</span></label>
                  <Input
                    placeholder="Enter task name"
                    value={newTask.name}
                    onChange={(e) => {
                      setNewTask({ ...newTask, name: e.target.value });
                      form.trigger("taskName");
                    }}
                    className={form.formState.errors.taskName ? "border-red-500" : ""}
                  />
                  {form.formState.errors.taskName && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.taskName.message}
                    </p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Enter task description"
                    value={newTask.description || ""}
                    onChange={(e) =>
                      setNewTask({ ...newTask, description: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority<span className="text-xs text-red-600 ml-1">*</span></label>
                  <Select
                    value={newTask.priority || "low"}
                    onValueChange={(value) => {
                      setNewTask({ ...newTask, priority: value });
                      form.trigger("priority");
                    }}
                  >
                    <SelectTrigger className={form.formState.errors.priority ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.priority && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.priority.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={newTask.status || "NotStarted"}
                    onValueChange={(value) =>
                      setNewTask({
                        ...newTask,
                        status: value as "NotStarted" | "InProgress" | "Completed"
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
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Starting Date<span className="text-xs text-red-600 ml-1">*</span></label>
                  <p className="text-xs text-gray-400">
                    {(milestone?.startDate && milestone?.endDate)
                      ? `* select a date between ${formatDate(new Date(milestone?.startDate).toLocaleDateString())} and ${formatDate(new Date(milestone?.endDate).toLocaleDateString())}`
                      : milestone?.startDate ? `* select a date after ${formatDate(new Date(milestone?.startDate).toLocaleDateString())}` : '* select Project Start Date and End Date First'}
                  </p>
                  <Input
                    type="date"
                    min={
                      milestone?.startDate
                        ? new Date(milestone.startDate).toISOString().split("T")[0]
                        : ""
                    }
                    max={
                      milestone?.endDate
                        ? new Date(milestone.endDate).toISOString().split("T")[0]
                        : ""
                    }
                    value={
                      newTask.startDate
                        ? new Date(newTask.startDate).toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) => {
                      const date = new Date(e.target.value).toISOString();
                      setNewTask({ ...newTask, startDate: date });
                      form.trigger("startDate");
                    }}
                    className={form.formState.errors.startDate ? "border-red-500" : ""}
                  />
                  {form.formState.errors.startDate && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.startDate.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Ending Date<span className="text-xs text-red-600 ml-1">*</span></label>
                  <p className="text-xs text-gray-400">
                    {(newTask.startDate && milestone?.endDate)
                      ? `* select a date between ${formatDate(new Date(newTask.startDate).toLocaleDateString())} and ${formatDate(new Date(milestone?.endDate).toLocaleDateString())}`
                      : milestone?.startDate ? `* select a date after ${formatDate(new Date(milestone.startDate).toLocaleDateString())}` : '* select Project Start Date and End Date First'}
                  </p>
                  <Input
                    type="date"
                    min={
                      newTask.startDate
                        ? new Date(newTask.startDate).toISOString().split("T")[0]
                        : milestone?.startDate
                          ? new Date(milestone.startDate).toISOString().split("T")[0]
                          : ""
                    }
                    max={
                      milestone?.endDate
                        ? new Date(milestone.endDate).toISOString().split("T")[0]
                        : ""
                    }
                    value={
                      newTask.endDate
                        ? new Date(newTask.endDate).toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) => {
                      const date = new Date(e.target.value).toISOString();
                      setNewTask({ ...newTask, endDate: date });
                      form.trigger("endDate");
                    }}
                    className={form.formState.errors.endDate ? "border-red-500" : ""}
                  />
                  {form.formState.errors.endDate && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.endDate.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Task Cost</label>
                  <div className="relative">
                    <Input
                      type="string"
                      placeholder="Enter Task Cost"
                      value={newTask.taskCost || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*\.?\d*$/.test(value)) {
                          setNewTask({ ...newTask, taskCost: value });
                        }
                      }}
                    />
                    <div className="absolute right-0 bottom-0 border-l border-gray-300 rounded-r-md w-[10%] h-full flex items-center justify-center">
                      <IndianRupee size={14} />
                    </div>
                  </div>
                </div>

                <div className="w-full">
                  <label className="text-sm font-medium">Assignees</label>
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
                        <div className="pl-4">
                          No assignees available
                        </div>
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

                <Button 
                  onClick={async () => {
                    if (!validateForm()) {
                      toast.error("Please fix the errors in the form");
                      return;
                    }
                    handleCreateTask();
                  }} 
                  className="w-full"
                >
                  Create Task
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          {(!((tasksview?.length==0||!tasksview)&&!canListTask))&&<div className="flex gap-2">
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
          </div>}
          
        </div>
      </div>
      </div>
      

    {toggleView == "kanban" && <div>
{(!((tasksview?.length==0||!tasksview)&&!canListTask)) ?(
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:max-h-[70vh] md:grid-cols-3 gap-6">
            {columns?.map((column) => {
              const columnTasks = getColumnTasks(column.id);
              
              const isEmpty = columnTasks.length === 0;

              return (
                <div key={column.id} className="space-y-4">
                  <div className="flex items-center gap-2">
                    {column.icon}
                    <h4 className="font-medium">{column.title}</h4>
                    <span className="ml-auto bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full text-sm">
                      {columnTasks.length}
                    </span>
                  </div>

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
                                  No tasks in This Status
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
                                  onClick={(e) => handleCardClick(task.ID.toString(), e)}
                                  className="cursor-pointer relative group"
                                >
                                  <Card
                                    className={`${getRandomBackgroundColor(
                                      task.status || "NotStarted"
                                    )} dark:bg-opacity-10 transition-colors duration-200 hover:shadow-md`}
                                  >
                                    <CardContent className="p-4 space-y-3">
                                      <h1 className="font-semibold">#{index + 1}</h1>
                                      <div className="flex items-start justify-between gap-4">
                                        <h5 className="font-medium line-clamp-2">
                                          {task.name}
                                        </h5>
                                        {task.thumbnail && (
                                          <img
                                            src={task.thumbnail}
                                            alt={task.name}
                                            className="w-12 h-12 rounded object-cover"
                                          />
                                        )}
                                      </div>
                                      <div className="flex flex-wrap gap-2 text-sm">
                                        <span
                                          className={`px-2 py-1 rounded-full ${getPriorityColor(
                                            task.priority || "Low"
                                          )}`}
                                        >
                                          {task.priority}
                                        </span>
                                        {/* {task.assignees_ids?.map((assignee) => (
                                          <span
                                            key={assignee}
                                            className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2 py-1 rounded-full"
                                          >
                                            {assignee}
                                          </span>
                                        ))} */}
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                          <Clock className="h-4 w-4" />
                                          <span>
                                            {format(
                                              new Date(task.startDate),
                                              "MMM d"
                                            )}{" "}
                                            -{" "}
                                            {format(
                                              new Date(task.endDate),
                                              "MMM d"
                                            )}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Progress
                                            value={Math.round(
                                          parseFloat(
                                            task?.taskProgress.replace("%", "")
                                          )
                                        )}
                                            className="h-2 flex-1"
                                          />
                                          <span className="text-sm font-medium">
                                            {task.taskProgress}
                                          </span>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   {canDeleteTask&& <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            id="delete-button"
                                            className="delete-button h-8 w-8 bg-white/90 hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setSubtaskIdToDelete(Number(task?.ID));
                                              setIsDeleteDialogOpen(true);
                                            }}
                                          >
                                            <Trash2 className="h-4 w-4 text-red-500" />
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Delete task</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>}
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
                      handleDeleteTask(subtaskIdToDelete,
                         () => setIsDeleteDialogOpen(false));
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
      ):(
        <div className="text-center text-red-500">
          You have no permission to view tasks
        </div>
      )}
    </div>}
      

      {toggleView == "list" && (
        <div>
          {!((tasksview?.length==0||!tasksview)&&!canListTask)?(<TaskListTable
            getFun={getTaskView}
            Tasks={tasks}
            projectid={projectid}
            milestone={milestone}
          />):<div className="text-center text-red-500">
            You have no permission to view tasks
          </div>}
        </div>
      )}
    </div>
  );
}