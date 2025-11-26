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
  PencilIcon,
  Loader2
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
  DialogTitle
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
import { deletedTask, UpdateAllTask } from "@/redux/slices/TaskSlice";
import { Toast } from "@radix-ui/react-toast";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { Textarea } from "@headlessui/react";
import { Task } from "@/samples/SampleDatas";
import { useAppSelector } from "@/redux/hooks";
import { FormLabel } from "./ui/form";
import { useNavigate, useParams } from "react-router-dom";
import { deletedSubTask, getSubTasks, getSubTasksChildren, UpdateAllsubTask } from "@/redux/slices/subTaskSlice";
import { SubTask } from "@/types/subtask";
import { setLoading } from "@/redux/slices/deparmentSlice";
import { c } from "node_modules/framer-motion/dist/types.d-6pKw1mTI";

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

export function SubTaskListTable({ Subtasks, projectid, getFun,milestoneId,getChild}) {
  const priorityOrder: { [key: string]: number } = {
    Low: 1,
    Medium: 2,
    High: 3
  };
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof SubTask | null>(
    "subtask_name"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const current_Page = useAppSelector((state) => state.subtasks.page);
  const total_pages = useAppSelector((state) => state.subtasks.total_pages);
  const itemsPerPage = 5;
  const [editingTask, setEditingTask] = useState<SubTask | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const [loaclLoading,setLocalLoading]=useState(false)

   const canListSubTask = permissions["Subtask Management"]?.find(
    (permission) => permission?.Permissions?.name === "can list subtasks"
  )?.permission;

  const savedTask = useAppSelector(
    (state) => state.project?.savedTask?.tasks[0]
  );
  const subTaskList = useAppSelector((state) => state.subtasks.subtasks);
  const selectedTask = useAppSelector((state) => state.tasks.selectedTask);

  const filteredsubTasks = Array.isArray(Subtasks)
    ? Subtasks.filter((subtask) =>
        Object.values(subtask).some((value) =>
          value?.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : [];

  const sortedsubTasks = [...filteredsubTasks].sort((a, b) => {
    if (!sortField) return 0;

    if (sortField === "subtask_priority") {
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

  const paginatedsubTasks = sortedsubTasks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field: keyof SubTask) => {
    setSortOrder(sortField === field && sortOrder === "asc" ? "desc" : "asc");
    setSortField(field);
  };

  const getSubTaskData = async (currentPage) => {
    try {
      if (!taskId) {
        console.error("Task ID is missing");
        throw new Error("Task ID is missing");
      }
      setLocalLoading(true)
      await dispatch(
        getSubTasks({
          taskid: Number(taskId),
          page: currentPage||1,
          limit: itemsPerPage,
          search: searchQuery
        })
      ).unwrap();
      
    } catch (error: any) {
      let errorMessage = "Failed to fetch subtasks";

      if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
    }finally{
      setLocalLoading(false)
    }
  };

   const getSubTaskChildrenData = async (currentPage) => {
    try {
      if (!subtaskId) {
        console.error("Task ID is missing");
        throw new Error("Task ID is missing");
      }
      setLocalLoading(true)
      await dispatch(
        getSubTasksChildren({
          taskid: Number(taskId),
          subtaskId: Number(subtaskId),
          page: currentPage||1,
          limit: itemsPerPage,
          search: searchQuery
        })
      ).unwrap();
      
    } catch (error: any) {
      let errorMessage = "Failed to fetch subtasks";

      if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
    }finally{
      setLocalLoading(false)
    }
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

  const [isDialogsubTaskOpen, setIsDialogsubTaskOpen] = useState(false);
  const [isEDITDialogsubTaskOpen, setIseditDialogsubTaskOpen] = useState(false);
  const projectDetail = useAppSelector((state) => state.project.projectData);
  const [newsubTask, setNewsubTask] = useState<Partial<SubTask>>({
    ID: null,
    subtask_status: "NotStarted",
    subtask_priority: "Low",
    subtask_cost: "",
    subtask_name: "",
    subtask_description: "",
    start_date: "",
    end_date: "",
    assignees_ids: []
    // milestone_id: undefined, // No need to initialize milestone_id if it's optional
  });
  const params = useParams();

  const { subtaskId, taskId } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDeletesubTask = async (taskid: number) => {

    try {
      // if (projectid) {
      //   console.error("Project ID is missing");
      //   throw new Error("Project ID is missing");
      // }

      await dispatch(deletedSubTask({ taskid: Number(taskId), subtaskid:Number(taskid) })).unwrap();
      toast.success("Task deleted successfully");
       if(subtaskId){
        getSubTaskChildrenData(current_Page);
           
          }else{
           getSubTaskData(current_Page);
          }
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
  // const handleEdit = (task: Task) => {
  //   setEditingTask({ ...task });
  //   setIsEditDialogOpen(true);
  // };

  const handleEditSubTask = async (newsubTask: SubTask) => {
    if (!newsubTask.subtask_name || !newsubTask.subtask_description) {
      toast.error("Please fill in all required fields");
      return;
    }


    const isValidDate = (date: any) => date && !isNaN(new Date(date).getTime());

    const formData = new FormData();

    const newSubTaskData = {
      subtask_name: newsubTask.subtask_name,
      subtask_description: newsubTask.subtask_description,
      subtask_status: newsubTask.subtask_status,
      subtask_priority: newsubTask.subtask_priority,
      subtask_cost: newsubTask.subtask_cost,
      start_date: isValidDate(newsubTask.start_date)
        ? new Date(newsubTask.start_date).toISOString()
        : "",
      end_date: isValidDate(newsubTask.end_date)
        ? new Date(newsubTask.end_date).toISOString()
        : "",
      milestone_id: newsubTask.milestone_id || undefined,
      assignees_ids: selectedAssignees.map((asignee)=>Number(asignee.id) )|| []
    };

    formData.append("data", JSON.stringify(newSubTaskData));

    // if (newsubTask.subtask_thumbnail) {
    //     formData.append("subtask_thumbnail", newsubTask.subtask_thumbnail);
    // }

    // Handle file uploads if any
    if (Array.isArray(newsubTask.files) && newsubTask.files.length > 0) {
      newsubTask.files.forEach((file: File) => {
        formData.append("files", file);
      });
    }

    try {

      await dispatch(
        UpdateAllsubTask({
          subtaskid: String(newsubTask?.ID),
          taskid: String(taskId),
          data: formData
        })
      )
        .unwrap()
        .then(() => {
          toast.success("subtask updated successfully");
          setIseditDialogsubTaskOpen(false);
          if(subtaskId){
            getChild();
          }else{
          getFun();
          }
        });
    } catch (error) {
      console.error("Update subtask Error:", error);

      let errorMessage = "Failed to update Task";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      toast.error(errorMessage);
    }

    // Reset form state after submission
    setNewsubTask({
      subtask_status: "NotStarted",
      subtask_cost: "",
      subtask_priority: "Low",
      subtask_name: "",
      subtask_description: "",
      start_date: "",
      end_date: "",
      assignees_ids: [],
      milestone_id: undefined, // Reset milestone_id
      // subtask_thumbnail: null,
      files: []
    });

    setIsDialogOpen(false); // Close the dialog after submission
  };

  const calculateProgress = (subtask: SubTask) => {
    // Default to 50% if no dates are provided
    if (!subtask.start_date || !subtask.end_date) return 50;

    const start = new Date(subtask.start_date).getTime();
    const end = new Date(subtask.end_date).getTime();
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
      if(subtaskId){
        getSubTaskChildrenData(current_Page);
      }else{
      getSubTaskData(current_Page);
      }
    }, 400);
    return () => {
      controller.abort(); // cancels previous request
      clearTimeout(delayDebounce);
    };
  }, [searchQuery, projectid]);


    function formatDate(input) {
  const [month, day, year] = input.split('/');
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
}

  return (
    <div>
    {canListSubTask&&<div className="space-y-4">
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
      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            {[
              "name",
              "status",
              "priority",
              "progress",
              "startDate",
              "endDate"
            ].map((field) => (
              <TableHead
                key={field}
                onClick={() => handleSort(field as keyof SubTask)}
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
                          <rect width="582" height="582" fill="currentColor" />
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
                          <rect width="582" height="582" fill="currentColor" />
                        </clipPath>
                      </defs>
                    </svg>
                  ))}{" "}
              </TableHead>
            ))}
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loaclLoading?<div className="w-full flex justify-center"></div>:subTaskList?.map((subtask) => {

            return (
              <Collapsible key={subtask.ID} asChild>
                <>
                  <TableRow key={subtask.ID}>
                    <TableCell>
                      <CollapsibleTrigger
                        onClick={() => toggleRow(subtask.ID)}
                        className="p-2"
                      >
                        {expandedRows.has(subtask.ID) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </CollapsibleTrigger>
                    </TableCell>
                    <TableCell onClick={()=>
                      {
                        // setTimeout(()=>{
                        //   navigate(0)
                        // },500)
                        navigate(`/projects/${projectid}/milestone/${milestoneId}/tasks/${taskId}/subtasks/${subtask.ID}`)
                        window.scrollTo({ top: 0, behavior: 'smooth'})
                      }}
                      className="cursor-pointer hover:text-blue-500"
                      >{subtask.subtask_name}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium ${getStatusColor(
                          subtask.subtask_status
                        )}`}
                      >
                        {subtask.subtask_status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium ${getPriorityColor(
                          subtask.subtask_priority
                        )}`}
                      >
                        {subtask.subtask_priority}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div>
                        <Progress
                          value={Math.round(
                            parseFloat(
                              subtask?.subtaskProgress.replace("%", "")
                            )
                          )}
                          className="h-[4px] rounded-full flex-1"
                        />
                        <span className="inline text-[10px] text-gray-500">
                          {`${parseFloat(
                            subtask?.subtaskProgress.replace("%", "")
                          ).toFixed(2)}`}
                          %
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span
                        className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium `}
                      >
                        {new Date(subtask.start_date).toLocaleDateString(
                          "en-GB"
                        )}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 cursor-pointer rounded-full text-xs font-medium `}
                      >
                        {new Date(subtask.end_date).toLocaleDateString("en-GB")}
                      </span>
                    </TableCell>
                    {/* <TableCell>{format(subtask?.start_date, "dd MMM yy")}</TableCell>
                                <TableCell>{format(subtask?.end_date, "dd MMM yy")}</TableCell> */}
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              className="text-black-500 hover:underline"
                              variant="ghost"
                              onClick={() => {

                                setNewsubTask({ ...subtask });
                                setIseditDialogsubTaskOpen(true);
                              }}
                            >
                              <PencilIcon />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Edit SubTask</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                            onClick={() =>
                                handleDeletesubTask(Number(subtask.ID))
                              }
                              variant="ghost"
                              size="icon"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <button
                              
                              className="text-black-500 hover:underline"
                            >
                              Delete Subtask
                            </button>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                  <CollapsibleContent asChild>
                    <TableRow className="min-w-full">
                      <TableCell colSpan={8} className="bg-muted/50">
                        <div className="p-4 w-full">
                          <p className="text-sm text-muted-foreground">
                            Assignee :{" "}
                            {subtask?.Assignees?.map((asignee) => {
                              return <span> {asignee?.username},</span>;
                            })}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  </CollapsibleContent>
                </>
              </Collapsible>
            );
          })}
          
        </TableBody>
      </Table>
      <Pagination
        currentPage={current_Page}
        itemsPerPage={itemsPerPage}
        onPageChange={getSubTaskData}
        totalPages={total_pages}
      />

      {/* <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle></DialogTitle>
            </DialogHeader>
            </DialogContent>
        </Dialog> */}
      <Sheet
        open={isEDITDialogsubTaskOpen}
        onOpenChange={setIseditDialogsubTaskOpen}
      >
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Update Subtask</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div></div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Task Name<span className="text-xs text-red-600 ml-1">*</span></label>
              <Input
                placeholder="Enter task name"
                value={newsubTask?.subtask_name}
                onChange={(e) =>
                  setNewsubTask({ ...newsubTask, subtask_name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input
                placeholder="Enter task name"
                value={newsubTask?.subtask_description}
                onChange={(e) =>
                  setNewsubTask({
                    ...newsubTask,
                    subtask_description: e.target.value
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority<span className="text-xs text-red-600 ml-1">*</span></label>
              <Select
                value={
                  typeof newsubTask?.subtask_priority === "string" &&
                  newsubTask?.subtask_priority?.length > 0
                    ? newsubTask?.subtask_priority
                    : "low" // Default value
                }
                onValueChange={(value) =>
                  setNewsubTask({
                    ...newsubTask,
                    subtask_priority: value as "low" | "medium" | "high"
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
                  typeof newsubTask?.subtask_status === "string" &&
                  newsubTask?.subtask_status?.length > 0
                    ? newsubTask?.subtask_status
                    : "NotStarted" // Default value
                }
                onValueChange={(value) =>
                  setNewsubTask({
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

              <div className="space-y-2">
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
          {(selectedTask?.startDate && selectedTask?.endDate)
            ? `* select a date between ${formatDate(new Date(selectedTask?.startDate).toLocaleDateString())} and ${formatDate(new Date(selectedTask?.endDate).toLocaleDateString())}`
            : '* select Task Start Date and End Date First'}
        </p>
                <Input
                  type="date"
                   min={
                    selectedTask?.startDate
                      ? new Date(selectedTask?.startDate)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  max={
                    selectedTask?.endDate
                    ? new Date(selectedTask.endDate)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  value={
                    newsubTask?.start_date
                      ? new Date(newsubTask?.start_date)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setNewsubTask({
                      ...newsubTask,
                      start_date: new Date(e.target.value).toISOString()
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Ending Date<span className="text-xs text-red-600 ml-1">*</span></label>
                 <p className="text-xs text-gray-400">
          {(newsubTask?.start_date && selectedTask.endDate)
            ? `* select a date between ${formatDate(new Date(newsubTask?.start_date).toLocaleDateString())} and ${formatDate(new Date(selectedTask?.endDate).toLocaleDateString())}`
            : '* select Task Start Date and End Date First'}
        </p>
                <Input
                  type="date"
                  min={
                    newsubTask?.start_date
                      ? new Date(newsubTask?.start_date)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  max={
                    selectedTask?.endDate
                    ? new Date(selectedTask.endDate)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  value={
                    newsubTask?.end_date
                      ? new Date(newsubTask?.end_date)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setNewsubTask({
                      ...newsubTask,
                      end_date: new Date(e.target.value).toISOString()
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
                    value={newsubTask?.subtask_cost || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^\d*\.?\d*$/.test(value)) {
                        setNewsubTask({ ...newsubTask, subtask_cost: value });
                      }
                    }}
                  />
                  <div className="absolute right-0 bottom-0 border-l border-gray-300 rounded-r-md w-[10%] h-full flex items-center justify-center">
                    <IndianRupee size={14} />
                  </div>
                </div>
              </div>
            </div>
            <Button
              onClick={() => handleEditSubTask(newsubTask)}
              className="w-full"
            >
              Edit SubTask
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>}
    </div>
  );
}
