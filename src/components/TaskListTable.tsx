import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Search,
  ChevronRight,
  IndianRupee,
  UserMinus,
  PencilIcon
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter, // Import DialogFooter
  DialogDescription // Import DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";

import { Pagination } from "./Pagination";
import { format } from "date-fns";
import { Progress } from "./ui/progress";
import { ProgressIndicator } from "@radix-ui/react-progress";
import { deletedTask, getTasks, UpdateAllTask } from "@/redux/slices/TaskSlice";
import { Toast } from "@radix-ui/react-toast";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { Textarea } from "@headlessui/react";
import { Task } from "@/samples/SampleDatas";
import { useAppSelector } from "@/redux/hooks";
import { FormLabel } from "./ui/form";
import { useNavigate, useParams } from "react-router-dom";

// interface Task {
//   id: string;
//   name: string;
//   status: string;
//   priority: string;
//   description: string;
//   assignees: string[];
//   startDate: Date;
//   progress?: any;
//   endDate: Date;
//   timeType: string;
//   timeValue: string;
// }

const getStatusColor = (status: string) => {
  switch (status) {
    case "Completed":
      return "bg-green-100 text-green-800";
    case "InProgress":
      return "bg-orange-100 text-orange-800";
    case "NotStarted":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};
const getPriorityColor = (status: string) => {
  switch (status) {
    case "low":
      return "bg-green-100 text-green-800";
    case "medium":
      return "bg-[#FEF9C3] text-[#854D0E]";
    case "high":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export function TaskListTable({ Tasks, projectid, getFun ,milestone}) {
  const navigate = useNavigate();
  const priorityOrder: { [key: string]: number } = {
    Low: 1,
    Medium: 2,
    High: 3
  };
  const [newTask, setNewTask] = useState<Partial<Task>>({
    ID: "",
    status: "NotStarted",
    priority: "Low",
    taskCost: "",
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    assignees_ids: [],
    assignees: []
  });
  const savedAssignees = newTask?.assignees?.length
    ? newTask.assignees.map((a) => ({ username: a?.username || "", id: a?.ID }))
    : [];


  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof Task | null>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const current_Page = useAppSelector((state) => state.tasks.page);
  const itemsPerPage = 5;
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const permissions = useAppSelector((state) => state.permission?.permissions);

  const savedTask = useAppSelector(
    (state) => state.project?.savedTask?.tasks[0]
  );
  const totalPages = useAppSelector((state) => state.tasks.total_pages);
  const taskList = useAppSelector((state) => state.tasks.tasks);
  const selectedProject = useAppSelector((state)=>state.project.ProjectDetial)

  // State for delete confirmation dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [taskToDeleteId, setTaskToDeleteId] = useState<number | null>(null);

  const filteredTasks = Array.isArray(Tasks)
    ? Tasks.filter((task) =>
        Object.values(task).some((value) =>
          value?.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : [];

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (!sortField) return 0;

    if (sortField === "priority") {
      const valueA = priorityOrder[a.priority] || 0;
      const valueB = priorityOrder[b.priority] || 0;
      return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
    } else {
      const valueA = a[sortField]?.toString().toLowerCase() || "";
      const valueB = b[sortField]?.toString().toLowerCase() || "";
      return sortOrder === "asc"
        ? valueA.localeCompare(valueB)
        : valueB.localeCompare(valueA);
    }
  });

  const paginatedTasks = sortedTasks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getTaskData = async (currentPage) => {
    try {
      if (!milestone.ID) {
        console.error("milestone ID is missing");
        throw new Error("milestone ID is missing");
      }

      await dispatch(
        getTasks({
          milestoneId: Number(milestone.ID),
          page: currentPage,
          limit: itemsPerPage,
          search: searchQuery
        })
      ).unwrap();
    } catch (error: any) {
      let errorMessage = "Failed to fetch tasks";

      if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
    }
  };

  const handleSort = (field: keyof Task) => {
    setSortOrder(sortField === field && sortOrder === "asc" ? "desc" : "asc");
    setSortField(field);
  };

  const toggleRow = (id: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (expandedRows.has(id)) {
      newExpandedRows.delete(id);
    } else {
      newExpandedRows.add(id);
    }
    setExpandedRows(newExpandedRows);
  };
 const canViewTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can view task"
  )?.permission;


  const [selectedAssignees, setSelectedAssignees] = useState<
    { id: number; username: string }[]
  >(savedAssignees || []);
  const [contractorId, setContractorId] = useState<number>(0);

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedAssignees((prev) => prev.filter((a) => a.id !== assigneeId));
    toast.success("Assignee removed successfully");
  };

  const AsigneesList = useAppSelector((state) => state.project.assignees);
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

  const [isDialogTaskOpen, setIsDialogTaskOpen] = useState(false);
  const [isEDITDialogTaskOpen, setIseditDialogTaskOpen] = useState(false);
  const projectDetail = useAppSelector((state) => state.project.projectData);

  const { id, taskId } = useParams<{ id: string; taskId: string }>();
  const dispatch = useDispatch<AppDispatch>();

  const confirmDeleteTask = (taskid: number) => {
    setTaskToDeleteId(taskid);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteTask = async () => {
    if (taskToDeleteId === null) return;

    try {
      if (!projectid) {
        console.error("Project ID is missing");
        throw new Error("Project ID is missing");
      }

      await dispatch(
        deletedTask({ milestoneId: Number(milestone.ID), taskid: taskToDeleteId })
      ).unwrap();
      getTaskData(currentPage); // Refresh task list
      toast.success("Task deleted successfully");
    } catch (error: any) {
      let errorMessage = "Failed to delete task";

      if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast.error(errorMessage);
      console.error("Delete Task failed:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setTaskToDeleteId(null);
    }
  };

  // const handleEdit = (task: Task) => {
  //   setEditingTask({ ...task });
  //   setIsEditDialogOpen(true);
  // };

   const canDeleteTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can delete task"
  )?.permission;

   const canEditTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can update task"
  )?.permission;


   const canListTask = permissions["Task Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list tasks"
  )?.permission;
  

  

  const handleEditTask = async (newTask: Task) => {
    if (!newTask.name ) {
      return;
    }

    const isValidDate = (date: any) => date && !isNaN(new Date(date).getTime());

    const formData = new FormData();

    const newTaskData = {
      name: newTask.name,
      description: newTask.description,
      status: newTask.status,
      priority: newTask.priority,
      taskCost: newTask.taskCost,
      endDate: isValidDate(newTask.endDate)
        ? new Date(newTask.endDate).toISOString()
        : "",
      startDate: isValidDate(newTask.startDate)
        ? new Date(newTask.startDate).toISOString()
        : "",

      assignees_ids: selectedAssignees.map((assignee) => assignee.id), // Use selectedAssignees here
    };

    formData.append("data", JSON.stringify(newTaskData));

    // if (newTask.subtask_thumbnail) {
    //   formData.append("subtask_thumbnail", newsubTask.subtask_thumbnail);
    // }

    try {

      await dispatch(
        UpdateAllTask({ milestoneId: milestone.ID, taskid: newTask.ID, data: formData })
      )
        .unwrap()
        .then(async () => {
          toast.success("Task updated successfully");
          setIseditDialogTaskOpen(false);
          await getFun();
        });
    } catch (error) {
      console.error("Update Task Error:", error);

      let errorMessage = "Failed to update task";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast.error(errorMessage);
    }

    // Reset form state
    setNewTask({
      status: "NotStarted",
      taskCost: "",
      priority: "Low",
      name: "",
      description: "",
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
      assignees_ids: [],
      files: []
    });

    setIsEditDialogOpen(false);
  };

  const calculateProgress = (task: Task) => {
    // Default to 50% if no dates are provided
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

  useEffect(() => {
    const controller = new AbortController();
    const delayDebounce = setTimeout(() => {
      if(canListTask){
      getTaskData(current_Page);

      }
    }, 400);
    return () => {
      controller.abort(); // cancels previous request
      clearTimeout(delayDebounce);
    };
  }, [searchQuery,milestone]);

  function formatDate(input) {
  const [month, day, year] = input.split('/');
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
}

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input
            className="pl-9 w-[300px] "
            placeholder="Search Tasks..."
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="rounded-md border ">
        <Table className="w-full">
          <TableHeader className="border-b">
            <TableRow className="">
              <TableHead className="w-12"></TableHead>
              {[
                "name",
                "status",
                "priority",
                "progress",
                "start Date",
                "end Date"
              ].map((field) => (
                <TableHead
                  key={field}
                  onClick={() => handleSort(field as keyof Task)}
                  className="cursor-pointer"
                >
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                  {sortField === field &&
                    (sortOrder === "asc" ? (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 582 582"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                        className="inline ml-2"
                      >
                        <g clipPath="url(#clip0_19_22)">
                          <path
                            d="M290.5 173L523.028 349.25H57.9722L290.5 173Z"
                            fill="currentColor"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_19_22">
                            <rect
                              width="582"
                              height="582"
                              fill="currentColor"
                            />
                          </clipPath>
                        </defs>
                      </svg>
                    ) : (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 582 582"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                        className="inline ml-2"
                      >
                        <g clipPath="url(#clip0_19_25)">
                          <path
                            d="M290.5 408L523.028 231.75H57.9722L290.5 408Z"
                            fill="currentColor"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_19_25">
                            <rect
                              width="582"
                              height="582"
                              fill="currentColor"
                            />
                          </clipPath>
                        </defs>
                      </svg>
                    ))}{" "}
                </TableHead>
              ))}
              {(canDeleteTask||canEditTask)&&<TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          {taskList?.length > 0 ? (
            <TableBody>
              {taskList?.map((task) => (
                <Collapsible key={task.ID} asChild>
                  <>
                    <TableRow key={task.ID}>
                      <TableCell>
                        <CollapsibleTrigger
                          onClick={() => toggleRow(task.ID)}
                          className="p-2"
                        >
                          {expandedRows.has(task.ID) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </CollapsibleTrigger>
                      </TableCell>
                      <TableCell>
                        <span onClick={()=>{
                          if(canViewTask){
                          navigate(`/projects/${projectid}/milestone/${milestone.ID}/tasks/${task?.ID}`)}
                          else{
                            toast.error("You have no permission to view task details")
                          }
                        }
                          }
                          className="hover:text-blue-500 cursor-pointer hover:underline"
                        >
                          {task.name}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium ${getStatusColor(
                            task.status
                          )}`}
                        >
                          {task.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium ${getPriorityColor(
                            task.priority
                          )}`}
                        >
                          {task.priority ?task.priority :'Nil' }
                        </span>
                      </TableCell>

                      <TableCell>
                        <div>
                          <Progress
                            value={Math.round(
                              parseFloat(task?.taskProgress.replace("%", ""))
                            )}
                            className="h-[4px] rounded-full flex-1"
                          />
                          <span className="inline text-[10px] text-gray-500">
                            {parseFloat(
                              task?.taskProgress.replace("%", "")
                            ).toFixed(2)}
                            %
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span
                          className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium `}
                        >
                          {new Date(task.startDate).toLocaleDateString("en-GB")}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium `}
                        >
                          {new Date(task.endDate).toLocaleDateString("en-GB")}
                        </span>
                      </TableCell>
                      {/* <TableCell>{format(task?.startDate, "dd MMM yy")}</TableCell>
                  <TableCell>{format(task?.endDate, "dd MMM yy")}</TableCell> */}
                     {(canDeleteTask||canEditTask)&& <TableCell>
                        <div className="flex items-center gap-1">
                        {canEditTask &&  <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                className="text-black-500 hover:underline"
                                variant="ghost"
                                onClick={() => {
                                  setNewTask({ ...task }); // Prefill with selected task
                                  // Set selected assignees for the edit dialog
                                  setSelectedAssignees(task.assignees?.map(a => ({ username: a.username, id: a.ID })) || []);
                                  setIseditDialogTaskOpen(true);
                                }}
                              >
                                <PencilIcon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Edit Task</TooltipContent>
                          </Tooltip>}

                         {canDeleteTask && <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  confirmDeleteTask(Number(task.ID))
                                }
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <button
                                
                                className="text-black-500 hover:underline"
                              >
                                Delete Task
                              </button>
                            </TooltipContent>
                          </Tooltip>}
                        </div>
                      </TableCell>}
                    </TableRow>
                    <CollapsibleContent asChild>
                      <TableRow className="min-w-full ">
                        <TableCell className="w-full" colSpan={8}>
                          <p className="text-sm w-full text-muted-foreground flex flex-row flex-wrap gap-1">
                            <span className="font-medium">Assignees:</span>
                            {task.assignees?.length > 0 ? (
                              task.assignees.map((assignee, index) => (
                                <span
                                  key={index}
                                  className="bg-muted px-2 py-0.5 rounded text-nowrap text-foreground text-xs"
                                >
                                  {assignee.username}
                                </span>
                              ))
                            ) : (
                              <span className="text-foreground">None</span>
                            )}
                          </p>
                        </TableCell>
                      </TableRow>
                    </CollapsibleContent>
                  </>
                </Collapsible>
              ))}
            </TableBody>
          ) : (
            <TableBody>
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center ">
                  <div className="flex flex-col items-center justify-center gap-2 py-4">
                    {/* <FolderX className="h-8 w-8 text-muted-foreground" /> */}
                    <p className="text-muted-foreground font-medium">
                      No Tasks under this Milestone
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          )}
        </Table>
      </div>

      <Pagination
        currentPage={current_Page}
        itemsPerPage={itemsPerPage}
        onPageChange={getTaskData}
        totalPages={totalPages}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this task? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteTask}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <Sheet open={isEDITDialogTaskOpen} onOpenChange={setIseditDialogTaskOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Update Task</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 py-4 ">
            <div></div>
            <div className="space-y-2 ">
              <label className="text-sm font-medium">Task Name<span className="text-xs text-red-600 ml-1">*</span></label>
              <Input
                placeholder="Enter task name"
                value={newTask?.name}
                onChange={(e) =>
                  setNewTask({ ...newTask, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input
                placeholder="Enter task name"
                value={newTask?.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority<span className="text-xs text-red-600 ml-1">*</span></label>
              <Select
                value={
                  typeof newTask?.priority === "string" &&
                  newTask?.priority?.length > 0
                    ? newTask?.priority
                    : "Low" // Default value
                }
                onValueChange={(value) =>
                  setNewTask({
                    ...newTask,
                    priority: value as "Low" | "Medium" | "High"
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div></div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={
                  typeof newTask?.status === "string" &&
                  newTask?.status?.length > 0
                    ? newTask?.status
                    : "NotStarted" // Default value
                }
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
              <div className="space-y-2">
                <label className="text-sm font-medium">Assignees</label>
                <Select onValueChange={handleAssigneeAdd}>
                  <SelectTrigger>
                    <SelectValue
                      placeholder="Add assignee"
                      // Show dynamic selected value like status dropdown
                      // Only for UI preview — doesn't replace the chips below
                      defaultValue=""
                    >
                      {selectedAssignees.length > 0
                        ? `${selectedAssignees.length} selected`
                        : "Add assignee"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {AsigneesList?.length!==0?AsigneesList?.map((agency, index) => (
                      <SelectItem
                        key={index}
                        value={JSON.stringify({
                          id: agency.ID,
                          username: agency.username
                        })}
                      >
                        {agency.username}
                      </SelectItem>
                    )):<div>No Assignees Available</div>}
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

              <div className="space-y-2">
                <label className="text-sm font-medium">Starting Date<span className="text-xs text-red-600 ml-1">*</span></label>
                <p className="text-xs text-gray-400">
          {(milestone?.startDate && milestone?.endDate)
            ? `* select a date between ${formatDate(new Date(milestone?.startDate).toLocaleDateString())} and ${formatDate(new Date(milestone?.endDate).toLocaleDateString())}`
            :milestone?.startDate? `* select a date after ${formatDate(new Date(milestone?.startDate).toLocaleDateString())}`: '* select Project Start Date and End Date First'}
        </p>
                <Input
                  type="date"
                   min={
                        milestone?.startDate
                          ? new Date(milestone?.startDate)
                            .toISOString()
                            .split("T")[0]
                          : ""
                      }
                      max = {
                        milestone?.endDate?
                         new Date(milestone?.endDate)
                            .toISOString()
                            .split("T")[0]
                          : ""
                      }
                  value={
                    newTask?.startDate
                      ? new Date(newTask?.startDate).toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      startDate: new Date(e.target.value).toISOString()
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Ending Date<span className="text-xs text-red-600 ml-1">*</span></label>
                <p className="text-xs text-gray-400">
          {(newTask?.startDate)
            ? `* select a date between ${formatDate(new Date(newTask?.startDate).toLocaleDateString())} and ${formatDate(new Date(milestone?.endDate).toLocaleDateString())}`
            : newTask?.startDate?`* select a date after ${formatDate(new Date(milestone?.startDate).toLocaleDateString())}`:'* select Project Start Date and End Date First'}
        </p>
                <Input
                  type="date"
                  min={
                    newTask?.startDate
                      ? new Date(
                          new Date(newTask.startDate).getTime() + 86400000
                        ) // +1 day in ms
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  max={milestone?.endDate
                    ? new Date(
                          new Date(milestone?.endDate).getTime()
                        ) // +1 day in ms
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  value={
                    newTask?.endDate
                      ? new Date(newTask.endDate).toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      endDate: new Date(e.target.value).toISOString()
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Task Cost</label>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="Enter Task Cost"
                    value={newTask?.taskCost || ""}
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
            </div>
            <Button onClick={() => handleEditTask(newTask)} className="w-full">
              Edit Task
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}