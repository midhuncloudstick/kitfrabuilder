import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Pencil,
  CheckCircle,
  XCircle,
  Loader2,
  Search,
  HandCoins,
  RefreshCcw,
} from "lucide-react";
import { format, set } from "date-fns";
import { useEffect, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Pagination } from "./Pagination";
import { Milestone } from "@/samples/SampleDatas"; // Assuming Milestone type definition is here
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  GetMilestonOfProjectid,
  CreateMileStone,
  EditMileStone,
  UpdateMileStoneStatus,
  deleteMileStone,
  UpdateMileStoneRequest,
  RequestMileStone,
  MileStoneStatusHistory
} from "@/redux/slices/milestoneSlice";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";

// Import AlertDialog components
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"; // Adjust this import based on your actual path
import { Card } from "./ui/card";
import { TasksTable } from "./TasksTable";
import { sampleMilestones } from "@/samples/SampleDatas";
import Req_Icon from "@/Svg_components/Req_Icon";

interface MilestonesTableProps {
  projectid: string;
  onAddMilestone: () => void;
  onRemoveMilestone: (id: number) => void;
}

// Extend the Milestone interface to include startDate and endDate
interface ExtendedMilestone extends Milestone {
  startDate: string | null; // Assuming ISO string format
  endDate: string | null;   // Assuming ISO string format
  reason?: string; // Optional reason for denial
}

const generateMoreRequests = (): MilestoneRequest[] => {
  const additionalRequests: MilestoneRequest[] = [];
  const titles = [
    "Foundation Work Completion",
    "Electrical Installation Phase 1",
    "Plumbing Installation",
    "Roofing and Structural Work",
    "Interior Finishing Phase 1",
    "HVAC System Installation",
    "Flooring Installation",
    "Painting and Decorative Work",
    "Final Inspections and Quality Check",
    "Project Handover Documentation"
  ];

  const descriptions = [
    "Complete foundation excavation and concrete pouring as per architectural specifications",
    "Install main electrical panels, wiring, and safety systems according to electrical codes",
    "Complete water supply and drainage system installation for all floors",
    "Finish structural framework, roofing materials, and weatherproofing systems",
    "Complete drywall installation, basic lighting, and fixture mounting",
    "Install heating, ventilation, and air conditioning systems throughout the building",
    "Install hardwood flooring in main areas and tiles in wet areas",
    "Complete interior and exterior painting with primer and final coats",
    "Conduct final quality inspections and obtain necessary certifications",
    "Prepare and submit all project documentation and handover materials"
  ];

  const users = ["John Smith", "Sarah Wilson", "Mike Johnson", "Emma Davis", "Alex Chen", "Maria Rodriguez"];
  const statuses: ("Milestone Requested" | "Approved" | "Denied" | "Not Started")[] = ["Milestone Requested", "Approved", "Denied", "Not Started"];

  for (let i = 0; i < 2; i++) {
    additionalRequests.push({
      id: `additional-${i + 1}`,
      title: titles[i],
      description: descriptions[i],
      requestedBy: users[i % users.length],
      requestDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      fundAllocation: Math.floor(Math.random() * 500000) + 50000
    });
  }

  return additionalRequests;
};

interface MilestoneRequest {
  id: string;
  title: string;
  description: string;
  requestedBy: string;
  requestDate: Date;
  status: "Milestone Requested" | "Approved" | "Denied" | "Not Started";
  fundAllocation: number;
}


const milestoneRequests: MilestoneRequest[] = [
  ...sampleMilestones.map((milestone, index) => ({
    id: milestone.id,
    title: milestone.title,
    description: milestone.description,
    requestedBy: ["John Smith", "Sarah Wilson", "Mike Johnson", "Emma Davis"][index % 4],
    requestDate: new Date(milestone.dueDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    status: milestone.status as "Milestone Requested" | "Approved" | "Denied" | "Not Started",
    fundAllocation: milestone["fund Allocation"]
  })),
  ...generateMoreRequests()
];

const sortedRequests = [...milestoneRequests].sort((a, b) =>
  new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime()
);

export function MilestonesTable({
  projectid,
  onAddMilestone,
  onRemoveMilestone
}: MilestonesTableProps) {
  const dispatch = useDispatch<AppDispatch>();

  const milestones = useAppSelector((state) => state.mileston.milestones);

  const createLoading = useAppSelector((state) => state.mileston.createLoading);
  const currentPage = useAppSelector((state) => state.mileston.currentPage);
  const permissions = useAppSelector((state) => state.permission?.permissions);
    const RequestHistory = useAppSelector((state) => state.mileston?.milestoneHistory);
    

  const selectedProject = useAppSelector((state) => state.project.ProjectDetial)

  const user = useAppSelector((state) => state.auth.user)


  const canCreate = permissions["Milestone Management"]?.find((permission) => permission?.Permissions.name === "can create milestone")?.permission
  const canEdit = permissions["Milestone Management"]?.find((permission) => permission?.Permissions.name === "can update milestone")?.permission
  const canApprove = permissions["Milestone Management"]?.find((permission) => permission?.Permissions.name === "can approve milestone")?.permission
  const canDelete = permissions["Milestone Management"]?.find((permission) => permission?.Permissions.name === "can delete milestone")?.permission
  
  const canChangeStatus = permissions["Milestone Management"]?.find((permission) => permission?.Permissions.name === "can change milestone status")?.permission
  const [searchQuery, setSearchQuery] = useState("");
  const [isaddMile, setIsaddMil] = useState(false);
  const [sortField, setSortField] = useState<keyof Milestone | null>("title");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const totalPages = useAppSelector((state) => state.mileston.totalPage);

  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
 //console.log("expandedRows", expandedRows);
  
  const [editingMilestone, setEditingMilestone] = useState<ExtendedMilestone>({
    ID: 0,
    title: "",
    description: "",
    startDate: null, // Added startDate
    endDate: null,   // Added endDate
    dueDate: null, // Keep if still needed for original due date concept
    fundAllocation: ""
  });

  const [milestoneData, setMilestoneData] = useState({
    title: "",
    description: "",
    startDate: null, // Added startDate
    endDate: null,   // Added endDate
    dueDate: null, // Keep if still needed for original due date concept
    status: "",
    fundAllocation: ""
  });
  const [milestonError, setMilestonError] = useState({
    title: false,
    startDate: false, // Updated to startDate
    endDate: false,   // Added endDate error
    fundAllocation: false
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [aprovalNotes, setAprovalNotes] = useState('');
  const [milestoneIdToCancel, setMilestoneIdToCancel] = useState<string | number | null>(null);
  const [isverifyopan, setIsverifyOpen] = useState(null);
  const [isDenyOpan, setIsDenyOpen] = useState(false);
  // State for delete confirmation dialog
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [milestoneIdToDelete, setMilestoneIdToDelete] = useState<number | null>(null);

  // New state to track access denied error
  const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [emptydescription, setEmptyDescription] = useState(false);
  const handleInitialCancelClick = (id: string | number) => {
    setMilestoneIdToCancel(id);
    setRejectionReason('');
    setIsModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (milestoneIdToCancel === null || !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }

    try {
      await dispatch(
        UpdateMileStoneStatus({
          projectid: projectid,
          data: { status: 'denied', reason: rejectionReason },
          id: milestoneIdToCancel,
        })
      ).unwrap();
      await getmilestone(currentPage);
      toast.success('Milestone request denied successfully');
      setIsModalOpen(false);
      setRejectionReason('');
      setMilestoneIdToCancel(null);
    } catch (error: any) {
      toast.error('Failed to cancel milestone request', { description: error || 'An unknown error occurred.' });
      console.error(error);
    }
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    setRejectionReason('');
    setMilestoneIdToCancel(null);
  };

  const handleSort = (field: keyof Milestone) => {
    setSortOrder(sortField === field && sortOrder === "asc" ? "desc" : "asc");
    setSortField(field);
  };

  const getmilestone = async (currentPage: number) => {
    setHasAccessDeniedError(false); // Reset error state before new fetch
    try {
      await dispatch(
        GetMilestonOfProjectid({
          projectid: projectid,
          search: searchQuery,
          page: currentPage,
          limit: 10
        })
      ).unwrap(); // Use unwrap to catch rejected promises
    } catch (error: any) {
      console.error(error);
      // Check for "Access denied" in different possible error structures
      if (
        error?.message?.includes("Access denied") ||
        error?.response?.data?.message?.includes("Access denied") ||
        (typeof error === 'string' && error.includes("Access denied"))
      ) {
        setHasAccessDeniedError(true);
      }
    }
  };

  const createmile = async () => {
    if (
      !milestoneData.title ||
      !milestoneData.startDate || // Validate startDate
      !milestoneData.endDate ||   // Validate endDate
      !milestoneData.fundAllocation
    ) {
      !milestoneData.title &&
        setMilestonError((prev) => ({ ...prev, title: true }));
      !milestoneData.startDate && // Update validation
        setMilestonError((prev) => ({ ...prev, startDate: true }));
      !milestoneData.endDate &&   // Add validation for endDate
        setMilestonError((prev) => ({ ...prev, endDate: true }));
      !milestoneData.fundAllocation &&
        setMilestonError((prev) => ({ ...prev, fundAllocation: true }));
      return;
    }

    try {
      // Ensure dueDate is set to startDate if dueDate is still relevant for your backend
      const dataToSend = { ...milestoneData, dueDate: milestoneData.startDate };
      await dispatch(CreateMileStone({ projectid: projectid, data: dataToSend })).unwrap();
      setIsaddMil(false);
      setMilestoneData({
        title: "",
        description: "",
        startDate: null, // Reset startDate
        endDate: null,   // Reset endDate
        dueDate: null, // Reset dueDate if applicable
        status: "",
        fundAllocation: ""
      })

    } catch (error) {
      if(typeof error === "string") {
        

      toast.error("Failed to create milestone", { description: error || "An unknown error occurred." });
      console.error(error);
    }else{
      if(error.milestone_cost){
          toast.error("Failed to create milestone",{description:error.milestone_cost});
        }
    }}
  };

  const handleDeleteClick = (id: number) => {
    setMilestoneIdToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (milestoneIdToDelete === null) return;

    try {
      await dispatch(
        deleteMileStone({
          projectid: projectid,
          id: milestoneIdToDelete
        })
      ).unwrap();

      getmilestone(currentPage);
      toast.success("Milestone deleted successfully");
      setIsDeleteConfirmOpen(false);
      setMilestoneIdToDelete(null);
    } catch (error: any) {
      toast.error("Failed to delete milestone", { description: error?.message || "An unknown error occurred." });
      console.error(error);
    }
  }

  const editmilestone = async () => {
    if (
      !editingMilestone.title ||
      !editingMilestone.startDate || // Validate startDate
      !editingMilestone.endDate ||   // Validate endDate
      !editingMilestone.fundAllocation
    ) {
      !editingMilestone.title &&
        setMilestonError((prev) => ({ ...prev, title: true }));
      !editingMilestone.startDate && // Update validation
        setMilestonError((prev) => ({ ...prev, startDate: true }));
      !editingMilestone.endDate &&   // Add validation for endDate
        setMilestonError((prev) => ({ ...prev, endDate: true }));
      !editingMilestone.fundAllocation &&
        setMilestonError((prev) => ({ ...prev, fundAllocation: true }));
      return;
    }

    try {
      // Ensure dueDate is set to startDate if dueDate is still relevant for your backend
      const dataToSend = { ...editingMilestone, dueDate: editingMilestone.startDate };
      await dispatch(
        EditMileStone({
          projectid: projectid,
          data: dataToSend,
          id: editingMilestone.ID
        })
      ).unwrap();

      getmilestone(currentPage)
      setIsEditDialogOpen(false);
    } catch (error) {
      toast.error("MileStone Updation failed", {
        description: error
      })
      console.error(error);
    }
  };

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const navigate = useNavigate();

  const toggleRow = async(id: number) => {
    setExpandedRowId(expandedRowId === id ? null : id);  
    await dispatch(MileStoneStatusHistory({projectid:projectid, id: id})).unwrap();
  };


  const getStatusColor = (status) => {
    switch (status) {
      case 'Requested':
        return 'text-yellow-600'; // Tailwind yellow
      case 'Approved':
        return 'text-green-600'; // Tailwind green
      case 'Denied':
        return 'text-red-600';   // Tailwind red
      default:
        return 'text-gray-600 dark:text-white/60';
    }
  };

  const handleEdit = (milestone: ExtendedMilestone) => {
    setEditingMilestone({
      ID: milestone.ID,
      title: milestone.title,
      description: milestone.description,
      startDate: milestone.startDate, // Populate startDate
      endDate: milestone.endDate,     // Populate endDate
      dueDate: milestone.dueDate, // Keep if still needed
      fundAllocation: milestone.fundAllocation
    });
    setIsEditDialogOpen(true);
  };

  const handleApprove = async (id: string | number) => {
    try {
      await dispatch(UpdateMileStoneStatus({ projectid: projectid, data: { status: "Approved",description:aprovalNotes }, id: id }))
      setAprovalNotes('')
      toast.success("Milestone approved successfully");
      getmilestone(currentPage)

    } catch (error) {
      toast.error("Failed to update milestone status", { description: error });
      console.error(error);
    }
  };

  const handleReject = async (id: string | number) => {
    try {
      await dispatch(UpdateMileStoneStatus({ projectid: projectid, data: { status: "Denied",description:rejectionReason }, id: id }))
      toast.success("Milestone Denied successfully");
      getmilestone(currentPage)

    } catch (error) {
      toast.error("Failed to update milestone status", { description: error });
      console.error(error);
    }
  };

  // const handleRequest = async (id: string | number) => {
  //   try {
  //     await dispatch(UpdateMileStoneRequest({ projectid: projectid, data: { status: "requested" }, id: id })).unwrap()
  //     toast.success("Milestone Requested successfully");
  //     getmilestone(currentPage)

  //   } catch (error) {
  //     toast.error("Failed to update milestone status", { description: error });
  //     console.error(error);
  //   }
  // };

  useEffect(() => {
    getmilestone(currentPage);
    setExpandedRows(new Set());
  }, [searchQuery, projectid, currentPage]); // Added currentPage to dependency array

  useEffect(() => {
    setMilestonError({
      title: false,
      startDate: false, // Reset startDate error
      endDate: false,   // Reset endDate error
      fundAllocation: false
    });
  }, [isEditDialogOpen, isaddMile]);

  function formatDate(dateString: string | undefined): string {
    if (!dateString) {
      return 'Invalid Date';
    }

    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      console.error(`Failed to parse date string: ${dateString}`);
      return 'Invalid Date';
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  }

  // Helper to format date for input min/max attributes (yyyy-MM-dd)
  const formatForInput = (dateString: string | undefined): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return format(date, "yyyy-MM-dd");
  };

  const handleRequestMilestone = async (milestonId) => {
    try {
      await dispatch(RequestMileStone({ id: milestonId, projectid: projectid })).unwrap()
      await getmilestone(currentPage)
      toast.success("milestone payment requested successfully")
    } catch (error) {
      toast.error("Failed to Request milestone Payment", { description: error });
      console.error(error);
    }
  }



  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Project 
            Milestones</h3>
          {canCreate && (
            <Button
              onClick={() => {
                setIsaddMil(true);
              }}
              className="highlight-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Milestone
            </Button>
          )}
        </div>
        <div className="w-full flex justify-end">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              className="pl-9 w-[300px] "
              placeholder="Search Milestones..."
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="rounded-md border ">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                {(
                  [
                    "title",
                    "startDate", // Changed from dueDate
                    "endDate",

                    "fundAllocation",
                    "Approval"
                  ] as (keyof ExtendedMilestone)[] // Use ExtendedMilestone
                ).map((field) => (
                  <TableHead
                    key={field}
                    onClick={() => handleSort(field)} // You might need to adjust handleSort if you want to sort by startDate/endDate correctly.
                    className="cursor-pointer"
                  >
                    {field.charAt(0).toUpperCase() + field.slice(1)}
                    {field == "startDate" && // Assuming you sort by startDate primarily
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
                      ))}
                  </TableHead>
                ))}
                {(canEdit || canApprove || canDelete) && <TableHead className="w-[100px]">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            {milestones?.length !== 0 ? (
              <TableBody>
                {milestones?.map((milestone) => {
                  const isExpanded = expandedRowId === milestone.ID;
                  return (
                    <Collapsible key={milestone.ID} open={isExpanded} asChild>
                      <>
                        <TableRow className={`${expandedRowId === milestone.ID && "bg-blue-100 dark:text-black"}`} key={milestone.ID}>
                          <TableCell>
                            <CollapsibleTrigger
                              onClick={() => {
                                setIsverifyOpen(null);
                                setIsDenyOpen(false);
                                toggleRow(milestone.ID)}}
                              className="p-2 cursor-pointer"
                            >
                              {expandedRowId === milestone.ID ? (
                                <ChevronDown className="h-4 w-4 cursor-pointer" />
                              ) : (
                                <ChevronRight className="h-4 w-4 cursor-pointer" />
                              )}
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell  onClick={() => {
                                setIsverifyOpen(null);
                                setIsDenyOpen(false);
                                toggleRow(milestone.ID)}}
                              className="font-medium cursor-pointer hover:text-blue-500">
                            {milestone.title}
                          </TableCell>
                          <TableCell className="text-nowrap">
                            {milestone?.startDate ? format(new Date(milestone?.startDate), "PPP") : "N/A"}
                          </TableCell>
                          <TableCell className="text-nowrap">
                            {milestone?.endDate ? format(new Date(milestone?.endDate), "PPP") : "N/A"}
                          </TableCell>
                          {/* <TableCell>
                            <div>
                              <span
                                className={`px-2 py-1 rounded-full text-nowrap text-xs font-medium ${getStatusColor(
                                  milestone.status
                                )}`}
                              >
                                {milestone.status}
                              </span>
                            </div>
                          </TableCell> */}
                          <TableCell>₹{milestone.fundAllocation}</TableCell>
                          <TableCell>
                            {
                              milestone?.status == "Created" ? selectedProject?.contractorID == user?.ID ? <div><Tooltip>
                                <TooltipTrigger asChild>
                                  <button onClick={() => handleRequestMilestone(milestone?.ID)} className="items-center justify-center flex flex-wrap px-2">
                                    <Req_Icon />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Request Payment</p>
                                </TooltipContent>
                              </Tooltip>
                              </div> : "Created" :
                                milestone?.status == "Denied" ? selectedProject?.contractorID == user?.ID ? <div className="flex items-center justify-center"><Tooltip>
                                <TooltipTrigger asChild>
                                  <button onClick={() => handleRequestMilestone(milestone?.ID)} className="items-center justify-center flex flex-wrap px-2">
                                    <RefreshCcw size={18} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Resubmit Request</p>
                                </TooltipContent>
                              </Tooltip></div> : "Denied" :
                                  (milestone?.status == "Requested" && selectedProject?.siteEngineers.find((engineer) => engineer?.ID == user?.ID)||(milestone?.status == "Verified_by_Site_Engineer" && selectedProject?.regionalHead?.ID == user?.ID)||(milestone?.status == "Verified_by_Regional_head" && user?.role?.access_control=="Admin_level")) ?
                                    <div>
                                      {/* {canChangeStatus &&
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        handleRequest(milestone.ID)
                                      }
                                      className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                                    >
                                      <CheckCircle className="w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Request Milestone</p>
                                  </TooltipContent>
                                </Tooltip>} */}
                                      {canChangeStatus && <div className="flex">
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() => {
                                                
                                                  toggleRow(milestone.ID)
                                               
                                                setIsDenyOpen(false)
                                                setIsverifyOpen(milestone.ID);
                                              }

                                              }
                                              className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                                            >
                                              <CheckCircle className="w-4" />
                                            </Button>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>{user?.role?.name == "Admin" ? "Approve Milestone" : "Verify Milestone"}</p>
                                          </TooltipContent>
                                        </Tooltip>

                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() => {
                                                if (expandedRowId == null) {
                                                  toggleRow(milestone.ID)
                                                }
                                                setIsverifyOpen(null)
                                                setIsDenyOpen(true);
                                              }

                                              }
                                              className="text-red-600 hover:text-red-700 w-7 h-7 hover:bg-red-50"
                                            >
                                              <XCircle className="w-4 h-4" />
                                            </Button>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>Deny Request</p>
                                          </TooltipContent>
                                        </Tooltip>

                                        {/* <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                                          <DialogContent>
                                            <DialogHeader>
                                              <DialogTitle>Reason for Rejection</DialogTitle>
                                              <DialogDescription>
                                                Please provide a brief explanation for denying this milestone request.
                                              </DialogDescription>
                                            </DialogHeader>

                                            <Textarea
                                              value={rejectionReason}
                                              onChange={(e) => setRejectionReason(e.target.value)}
                                              placeholder="Type your reason here..."
                                              className="w-full mt-4 mb-4"
                                              rows={4}
                                            />

                                            <DialogFooter>
                                              <Button
                                                variant="outline"
                                                onClick={handleCancelModal}
                                              >
                                                Cancel
                                              </Button>
                                              <Button
                                                variant="destructive"
                                                onClick={handleConfirmCancel}
                                                disabled={!rejectionReason.trim()}
                                              >
                                                Confirm Rejection
                                              </Button>
                                            </DialogFooter>
                                          </DialogContent>
                                        </Dialog> */}
                                      </div>}</div> :
                                    <div>{milestone?.status}</div>
                            }
                          </TableCell>


                          <TableCell>
                            <div className="flex items-center">
                              {/* {(milestone?.status == "created") && canRequest &&
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        handleRequest(milestone.ID)
                                      }
                                      className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                                    >
                                      <CheckCircle className="w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Request Milestone</p>
                                  </TooltipContent>
                                </Tooltip>}
                              {canApprove && (milestone.status == "requested") && <div className="flex">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() =>
                                        handleApprove(milestone.ID)
                                      }
                                      className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                                    >
                                      <CheckCircle className="w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Approve Milestone</p>
                                  </TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleInitialCancelClick(milestone.ID)}
                                      className="text-red-600 hover:text-red-700 w-7 h-7 hover:bg-red-50"
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Cancel Request</p>
                                  </TooltipContent>
                                </Tooltip>

                                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Reason for Rejection</DialogTitle>
                                      <DialogDescription>
                                        Please provide a brief explanation for denying this milestone request.
                                      </DialogDescription>
                                    </DialogHeader>

                                    <Textarea
                                      value={rejectionReason}
                                      onChange={(e) => setRejectionReason(e.target.value)}
                                      placeholder="Type your reason here..."
                                      className="w-full mt-4 mb-4"
                                      rows={4}
                                    />

                                    <DialogFooter>
                                      <Button
                                        variant="outline"
                                        onClick={handleCancelModal}
                                      >
                                        Cancel
                                      </Button>
                                      <Button
                                        variant="destructive"
                                        onClick={handleConfirmCancel}
                                        disabled={!rejectionReason.trim()}
                                      >
                                        Confirm Rejection
                                      </Button>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                              </div>} */}
                              {milestone?.status !== "denied" && milestone?.status !== "approved" && <Tooltip>
                                <TooltipTrigger asChild>
                                  {canEdit && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleEdit(milestone)}
                                      className=" w-7 h-7"
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                  )}
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Edit Milestone</p>
                                </TooltipContent>
                              </Tooltip>}

                              {canDelete && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleDeleteClick(milestone.ID)}
                                      className=" w-7 h-7"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Delete Milestone</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                        <CollapsibleContent asChild>
                          <TableRow>
                            <TableCell colSpan={8} className="bg-muted/50">
                              {isverifyopan==milestone?.ID&&<div>
                                <Textarea
                                placeholder="Enter your verification notes here..."
                                  value={aprovalNotes}
                                  onChange={(e) =>
                                    setAprovalNotes(e.target.value)
                                  }
                                  className={`min-h-[150px] mb-4 ${emptydescription? "border-red-500" : ""}`}
                                />
                                <div className="w-full flex justify-end"><Button onClick={()=>{
                                   setEmptyDescription(false);
                                  if(aprovalNotes.trim() === ""){
                                    setEmptyDescription(true);
                                    toast.error("Please enter your verification notes");
                                    return;
                                  }                 
                                  handleApprove(milestone.ID);
                                  setIsverifyOpen(null);
                                }} className="bg-green-700">{user?.role?.name == "Admin" ? "Approve" : "Verify"}</Button></div>
                              </div>}
                               {isDenyOpan&&<div>
                                <Textarea
                                placeholder="Enter your rejection notes here..."
                                  value={rejectionReason}
                                  onChange={(e) =>
                                    setRejectionReason(e.target.value)
                                  }
                                  className={`min-h-[150px] mb-4 ${emptydescription? "border-red-500" : ""}`}
                                />
                                <div className="w-full flex justify-end"><Button onClick={()=>{
                                  setEmptyDescription(false);
                                  if(rejectionReason.trim() === ""){
                                    setEmptyDescription(true);
                                    toast.error("Please enter your rejection reason");
                                    return;
                                  }
                                  handleReject(milestone.ID);
                                  setIsDenyOpen(false);
                                }} className="bg-red-700">Deny Request</Button></div>
                              </div>}
                              {milestone.description&&<div className="p-4">
                                <p className="text-sm text-muted-foreground">
                                  <span className="capitalize font-bold">milestone description :</span> {milestone.description}
                                </p>
                              </div>}
                              {milestone?.status == "denied" && <div>
                                <p className="text-sm text-red-600 font-medium p-4">
                                  Rejection Reason: {milestone.reason || "No reason provided"}
                                </p>
                              </div>}
                              {RequestHistory?.data?.length>0&&(selectedProject?.contractorID==user?.ID||selectedProject?.siteEngineers.find((engineer) => engineer?.ID == user?.ID)||user?.role?.name=="Admin")&&<div>
                                <p className="text-lg font-semibold">Milestone Request History</p>

  <div className="flex flex-col gap-6 p-4">
      {RequestHistory?.data?.map((requestGroup, groupIndex) => (
        <div
          key={groupIndex}
          className={`relative min-h-[80px] flex flex-col p-2 border-l-4 rounded-lg border-r border-y border-r-gray-200 border-y-gray-200
                     transition-all duration-300 group overflow-hidden ${RequestHistory.current_status=="Denied"?"border-red-500 hover:border-red-600":"border-green-500 hover:border-green-600"}`}
        >
          {requestGroup.map((item, itemIndex) => (
            <div
              key={itemIndex}
              className={`flex flex-col gap-1 transition-all duration-300 ease-in-out
                          ${itemIndex === requestGroup.length - 1 // Always show the last item
                            ? 'opacity-100 max-h-full py-3 px-2' // Last item always visible with its padding
                            : 'opacity-0 max-h-0' // Hidden items truly take no space initially
                          }
                          group-hover:opacity-100 group-hover:max-h-full // Show on hover
                          ${itemIndex < requestGroup.length - 1 // Apply styling to previous items on hover
                            ? 'group-hover:py-3 group-hover:px-2 group-hover:border-b group-hover:border-gray-200 group-hover:mb-2'
                            : ''
                          }
            `}
            >
              <div className="flex justify-between">
              <span className="flex gap-4 items-center text-gray-700 dark:text-white">
                <span className="font-bold capitalize text-lg">{item?.user_name}</span>
                <span className="text-xs text-gray-500 dark:text-white/60">
                  
                  {item?.date ? (new Date(item?.date)).toLocaleString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : "N/A"}
                </span>
              </span>
              <span className={`text-sm font-semibold ${getStatusColor(item?.status)}`}>
                {item?.status}
              </span>
              </div>
              
              <p className="max-w-2xl text-gray-800 dark:text-white/60">{item?.description}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
    <hr />
                              </div>}

                              <TasksTable milestone={milestone} projectid={projectid} />

                            </TableCell>
                          </TableRow>
                        </CollapsibleContent>
                      </>
                    </Collapsible>
                  );
                })}
              </TableBody>
            ) : (
              <TableBody>
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 py-4">
                      {hasAccessDeniedError ? (
                        <p className="text-red-400 font-medium">
                          You don't have permission to view this list
                        </p>
                      ) : (
                        <p className="text-muted-foreground font-medium">
                          No Milestones under this Project
                        </p>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            )}
          </Table>
        </div>

        <div>
          <Pagination
            currentPage={currentPage}
            itemsPerPage={10} // Assuming itemsPerPage is constant for pagination
            onPageChange={getmilestone}
            totalPages={totalPages}
          />
        </div>

        {/* Edit Milestone Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Milestone</DialogTitle>
            </DialogHeader>
            {editingMilestone && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title *</label>
                  <Input
                    value={editingMilestone.title}
                    onChange={(e) => {
                      setEditingMilestone({
                        ...editingMilestone,
                        title: e.target.value
                      });
                      milestonError.title &&
                        setMilestonError((prev) => ({ ...prev, title: false }));
                    }}
                    className={`${milestonError.title ? "border-red-500" : ""
                      } `}
                  />
                  {milestonError.title && (
                    <span className="text-xs text-red-500">
                      Title is required
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={editingMilestone.description}
                    onChange={(e) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        description: e.target.value
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Start Date <span className="text-red-600 ml-1">*</span>
                  </label>
                  <p className="text-xs text-gray-400">
                    {(selectedProject?.startDate && selectedProject?.endDate) ?
                      `* select a date between ${formatDate(selectedProject.startDate)} and ${formatDate(selectedProject.endDate)}`
                      : selectedProject?.startDate ?
                        `* select a date after ${formatDate(selectedProject.startDate)}`
                        : '* select Project Start Date and End Date First'}
                  </p>
                  <input
                    type="date"
                    value={
                      editingMilestone.startDate
                        ? formatForInput(editingMilestone.startDate)
                        : ""
                    }
                    onChange={(e) => {
                      const selectedDate = e.target.value;
                      const isoDate = selectedDate ? new Date(selectedDate).toISOString() : null;

                      setEditingMilestone({
                        ...editingMilestone,
                        startDate: isoDate,
                      });

                      milestonError.startDate &&
                        setMilestonError((prev) => ({ ...prev, startDate: false }));
                    }}
                    min={selectedProject?.startDate ? formatForInput(selectedProject.startDate) : ""}
                    max={selectedProject?.endDate ? formatForInput(selectedProject.endDate) : ""}
                    className={`${milestonError.startDate ? "border-red-500" : ""
                      } border p-2 rounded-lg w-full bg-card text-card-foreground`}
                  />
                  {milestonError.startDate && (
                    <span className="text-xs text-red-500">
                      Start Date is required
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    End Date <span className="text-red-600 ml-1">*</span>
                  </label>
                  <p className="text-xs text-gray-400">
                    {(editingMilestone.startDate && selectedProject?.endDate)
                      ? `* select a date between ${formatDate(editingMilestone.startDate)} and ${formatDate(selectedProject?.endDate)}`
                      : editingMilestone.startDate
                        ? `* select a date after ${formatDate(editingMilestone.startDate)}`
                        : '* select Milestone Start Date First'}
                  </p>
                  <input
                    type="date"
                    disabled={!editingMilestone?.startDate}
                    value={
                      editingMilestone.endDate
                        ? formatForInput(editingMilestone.endDate)
                        : ""
                    }
                    onChange={(e) => {
                      const selectedDate = e.target.value;
                      const isoDate = selectedDate ? new Date(selectedDate).toISOString() : null;

                      setEditingMilestone({
                        ...editingMilestone,
                        endDate: isoDate,
                      });

                      milestonError.endDate &&
                        setMilestonError((prev) => ({ ...prev, endDate: false }));
                    }}
                    min={editingMilestone.startDate ? formatForInput(editingMilestone.startDate) : ""}
                    max={selectedProject?.endDate ? formatForInput(selectedProject.endDate) : ""}
                    className={`${milestonError.endDate ? "border-red-500" : ""
                      } border p-2 rounded-lg w-full bg-card text-card-foreground`}
                  />
                  {milestonError.endDate && (
                    <span className="text-xs text-red-500">
                      End Date is required
                    </span>
                  )}
                </div>

                {new Date() < new Date(selectedProject?.startDate) && <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Fund Allocation (₹) *
                  </label>
                  <Input
                    type="number"
                    value={editingMilestone.fundAllocation}
                    onChange={(e) => {
                      setEditingMilestone({
                        ...editingMilestone,
                        fundAllocation: e.target.value
                      });
                      milestonError.fundAllocation &&
                        setMilestonError((prev) => ({
                          ...prev,
                          fundAllocation: false
                        }));
                    }}
                    className={`${milestonError.fundAllocation ? "border-red-500" : ""
                      } `}
                  />
                  {milestonError.fundAllocation && (
                    <span className="text-xs text-red-500">
                      {" "}
                      Fund Alloction is required
                    </span>
                  )}
                </div>}

                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={editmilestone}>Save Changes</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Create New Milestone Sheet */}
        <Sheet open={isaddMile} onOpenChange={setIsaddMil}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Create New Milestone</SheetTitle>
            </SheetHeader>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createmile();
              }}
              className="space-y-4 mt-4"
            >
              <div className="space-y-2">
                <label className="text-sm font-medium">Title <span className="text-red-600 ml-1">*</span></label>
                <input
                  type="text"
                  value={milestoneData.title}
                  onChange={(e) => {
                    setMilestoneData({
                      ...milestoneData,
                      title: e.target.value
                    });
                    milestonError.title &&
                      setMilestonError((prev) => ({ ...prev, title: false }));
                  }}
                  className={`${milestonError.title ? "border-red-500" : ""
                    } border p-2 rounded-lg w-full bg-card text-card-foreground`}
                  placeholder="Enter milestone title"
                />
                {milestonError.title && (
                  <span className="text-xs text-red-500">
                    Title is required
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={milestoneData.description}
                  onChange={(e) =>
                    setMilestoneData({
                      ...milestoneData,
                      description: e.target.value
                    })
                  }
                  className="border p-2 rounded-lg w-full bg-card text-card-foreground"
                  placeholder="Enter description"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date <span className="text-red-600 ml-1">*</span></label>
                <p className="text-xs text-gray-400">
                  {(selectedProject?.startDate && selectedProject?.endDate)
                    ? `* select a date between ${formatDate(selectedProject?.startDate)} and ${formatDate(selectedProject?.endDate)}`
                    : selectedProject?.startDate
                      ? `* select a date after ${formatDate(selectedProject?.startDate)}`
                      : '* select Project Start Date and End Date First'}
                </p>
                <input
                  type="date"
                  value={
                    milestoneData.startDate
                      ? formatForInput(milestoneData.startDate)
                      : ""
                  }
                  onChange={(e) => {
                    const selectedDate = e.target.value;
                    const isoDate = selectedDate ? new Date(selectedDate).toISOString() : null;
                    setMilestoneData({
                      ...milestoneData,
                      startDate: isoDate
                    });
                    milestonError.startDate &&
                      setMilestonError((prev) => ({ ...prev, startDate: false }));
                  }}
                  min={selectedProject?.startDate ? formatForInput(selectedProject.startDate) : ""}
                  max={selectedProject?.endDate ? formatForInput(selectedProject.endDate) : ""}
                  className={`${milestonError.startDate ? "border-red-500" : ""
                    } border p-2 rounded-lg w-full bg-card text-card-foreground`}
                />
                {milestonError.startDate && (
                  <span className="text-xs text-red-500">
                    Start Date is required
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">End Date <span className="text-red-600 ml-1">*</span></label>
                <p className="text-xs text-gray-400">
                  {(milestoneData.startDate && selectedProject?.endDate)
                    ? `* select a date between ${formatDate(milestoneData.startDate)} and ${formatDate(selectedProject?.endDate)}`
                    : milestoneData.startDate
                      ? `* select a date after ${formatDate(milestoneData.startDate)}`
                      : '* select Milestone Start Date First'}
                </p>
                <input
                  type="date"
                  disabled={!milestoneData?.startDate}
                  value={
                    milestoneData.endDate
                      ? formatForInput(milestoneData.endDate)
                      : ""
                  }
                  onChange={(e) => {
                    const selectedDate = e.target.value;
                    const isoDate = selectedDate ? new Date(selectedDate).toISOString() : null;
                    setMilestoneData({
                      ...milestoneData,
                      endDate: isoDate
                    });
                    milestonError.endDate &&
                      setMilestonError((prev) => ({ ...prev, endDate: false }));
                  }}
                  min={milestoneData.startDate ? formatForInput(milestoneData.startDate) : ""}
                  max={selectedProject?.endDate ? formatForInput(selectedProject.endDate) : ""}
                  className={`${milestonError.endDate ? "border-red-500" : ""
                    } border p-2 rounded-lg w-full bg-card text-card-foreground`}
                />
                {milestonError.endDate && (
                  <span className="text-xs text-red-500">
                    End Date is required
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Fund Allocation (₹) <span className="text-red-600 ml-1">*</span>
                </label>
                <input
                  type="number"
                  value={milestoneData.fundAllocation}
                  onChange={(e) => {
                    setMilestoneData({
                      ...milestoneData,
                      fundAllocation: e.target.value
                    });
                    milestonError.fundAllocation &&
                      setMilestonError((prev) => ({
                        ...prev,
                        fundAllocation: false
                      }));
                  }}
                  className={`${milestonError.fundAllocation ? "border-red-500" : ""
                    } border p-2 rounded-lg w-full bg-card text-card-foreground`}
                  placeholder="Enter fund amount"
                />
                {milestonError.fundAllocation && (
                  <span className="text-xs text-red-500">
                    Fund Alloction is required
                  </span>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="bg-primary text-white w-full p-2 rounded-lg flex justify-center"
                >
                  {createLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Save Milestone"
                  )}
                </button>
              </div>
            </form>
          </SheetContent>
        </Sheet>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your milestone
                and remove its data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setIsDeleteConfirmOpen(false)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmDelete}>Confirm</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </TooltipProvider>
  );
}