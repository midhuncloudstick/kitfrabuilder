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
  ChevronUp,
  Search,
  CheckCheck,
  Check
} from "lucide-react";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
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
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { Pagination } from "./Pagination";
import { useAppSelector } from "@/redux/hooks";
import { getAllStaffs } from "@/redux/slices/userSlice";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { User } from "@/types/user";
import { getStaffs, updateStaffStatus } from "@/redux/slices/projectSlice";

interface Staff {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  status: string;
  department?:string;
  purpose: string;
}

// const staffList: Staff[] = [
//   {
//     id: "1",
//     name: "Rahul Sharma",
//     email: "rahul.sharma@example.com",
//     phoneNumber: "+91 98765 43210",
//     status: "Active",
//     department:"Civil Engineering",
//     purpose:"This user will be responsible for the design aspect of the project, including UI/UX design."
//   },
//   {
//     id: "2",
//     name: "Priya Patel",
//     email: "priya.patel@example.com",
//     phoneNumber: "+91 87654 32109",
//     department:"Architecture",
//     status: "Inactive",purpose:"This user will be responsible for the design aspect of the project, including UI/UX design."
//   },
//   {
//     id: "3",
//     name: "Amit Verma",
//     email: "amit.verma@example.com",
//     phoneNumber: "+91 76543 21098",
//     status: "Pending",
//     department:"Structural Engineering",
//     purpose:"This user will be responsible for the design aspect of the project, including UI/UX design."
//   },
//   {
//     id: "4",
//     name: "Sneha Iyer",
//     email: "sneha.iyer@example.com",
//     phoneNumber: "+91 65432 10987",
//     status: "Inactive",
//     department:"MEP Engineering",
//     purpose:"This user will be responsible for the design aspect of the project, including UI/UX design."
//   },
//   {
//     id: "5",
//     name: "Vikram Reddy",
//     email: "vikram.reddy@example.com",
//     phoneNumber: "+91 54321 09876",
//     status: "Active",
//     department:"Project Management",
//     purpose:"This user will be responsible for the design aspect of the project, including UI/UX design."
//   },
// ];

interface StaffTableProps {
  projectid: string;
}

export function StaffTable({
  projectid,
}: StaffTableProps) {

  const dispatch = useDispatch<AppDispatch>()

  const Stafflist = useAppSelector((state)=>state?.user?.staffs)
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const permissions = useAppSelector((state) => state.permission?.permissions);

   const currentPage = useAppSelector((state) => state.mileston.currentPage);
    const [searchQuery, setSearchQuery] = useState("");
    const [isaddMile, setIsaddMil] = useState(false);
    const [sortField, setSortField] = useState<keyof User | null>(null);
  
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);

    const itemsPerPage = 10;
    const totalPages = useAppSelector((state) => state.mileston.totalPage);

  const canEdit = permissions["Project Staff Management"]?.find((permission) => permission?.Permissions.name === "can update project staff")?.permission

  // const filteredStaff = Stafflist.filter((staff) =>
  //   Object.values(staff).some((value) =>
  //     value?.toString()?.toLowerCase()?.includes(searchQuery?.toLowerCase())
  //   )
  // );

  // const sortedStaff = [...filteredStaff].sort((a, b) => {
  //   if (!sortField) return 0;
  //   const valueA = a[sortField].toString().toLowerCase();
  //   const valueB = b[sortField].toString().toLowerCase();
  //   return sortOrder === "asc"
  //     ? valueA.localeCompare(valueB)
  //     : valueB.localeCompare(valueA);
  // });

  // const paginatedStaff = useMemo(() => {
  //   return sortedStaff.slice(
  //     (currentPage - 1) * itemsPerPage,
  //     currentPage * itemsPerPage
  //   );
  // }, [sortedStaff, currentPage, itemsPerPage]);

  const handleSort = (field: keyof Staff) => {
    setSortOrder(sortField === field && sortOrder === "asc" ? "desc" : "asc");
    setSortField(null);
  };

  const [editingStaff, setEdittingStaff] = useState<Staff | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const navigate = useNavigate();

  const toggleRow = (id: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (expandedRows.has(id)) {
      newExpandedRows.delete(id);
    } else {
      newExpandedRows.add(id);
    }
    setExpandedRows(newExpandedRows);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-orange-100 text-orange-800";
      case "pending":
        return "bg-orange-200 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleEdit = (staffs: Staff) => {
    setEdittingStaff({ ...staffs });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = () => {
    if (editingStaff) {
      // Here you would typically update the milestone in your backend
      toast.success("Milestone updated successfully");
      setIsEditDialogOpen(false);
      setEdittingStaff(null);
    }
  };

  // const handleApprove = (id: string) => {
  //   toast.success("Milestone approved successfully");
  // };

  // const handleDeny = (id: string) => {
  //   toast.error("Milestone denied");
  // };

  // const handleRequest = (id: string) => {
  //   toast.success("Milestone requested successfully");
  // };

  // const handleCancel = (id: string) => {
  //   toast.error("Milestone request cancelled");
  // };

 const getStaffListData = async(currentPage) => {
  setHasAccessDeniedError(false);
   try {
  await dispatch(getAllStaffs({
    projectid: projectid,
    search: searchQuery,
    page: currentPage,
    limit: 10
  })).unwrap()}
  catch (error: any) {
      console.error("errorhbdjh",error);
      // Check for "Access denied" in different possible error structures
      if (
        error?.message?.includes("Access denied") ||
        error?.response?.data?.message?.includes("Access denied") ||
        (typeof error === 'string' && error.includes("Access denied"))
      ) {
        setHasAccessDeniedError(true);
      }
    }
 }

 const getStaffsData = async () => {
  setHasAccessDeniedError(false);
     try {
       await dispatch(getStaffs(projectid.toString())).unwrap();
     }  catch (error: any) {
      console.error("errorhbdjh",error);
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

 useEffect(()=>{
  getStaffsData()
  getStaffListData(currentPage)
 },[projectid,searchQuery])

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <h3 className="text-lg font-semibold">Staffs</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              className="pl-9 w-[300px]"
              placeholder="Search Staffs..."
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
       <div className="rounded-md border ">
       <Table>
          <TableHeader>
            <TableRow className="w-full ">
            <TableHead className="w-12"></TableHead>
              {(
                ["name", "email", "phoneNumber", "status"] as (keyof Staff)[]
              ).map((field) => (
                <TableHead
                  key={field}
                  onClick={() => handleSort(field)}
                  className={`cursor-pointer ${
                    field == "phoneNumber" && "w-[180px]"
                  }`}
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
                            <rect width="582" height="582" fill="currentColor" />
                          </clipPath>
                        </defs>
                      </svg>
                    ))}
                </TableHead>
              ))}
              {canEdit&&<TableHead className="w-[100px]">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          {Stafflist.length!== 0?<TableBody>
            {Stafflist.map((staff) => (
              <Collapsible key={staff.ID} asChild>
              <>
                <TableRow>
                <TableCell>
                      <CollapsibleTrigger
                        onClick={() => toggleRow(staff.ID.toString())}
                        className="p-2"
                      >
                        {expandedRows.has(staff.ID.toString()) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </CollapsibleTrigger>
                    </TableCell>
                  <TableCell className="font-medium">{staff.username}</TableCell>
                  <TableCell>{staff.email}</TableCell>
                  <TableCell className="w-[150px]">
                    {staff.phone_number}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        staff.status
                      )}`}
                    >
                      {staff.status}
                    </span>
                  </TableCell>
                 {canEdit && <TableCell>

                    {(staff?.status=="active"||staff?.status=="inactive")?
                    <div>
                      <p className={`text-xs px-2 py-1 rounded-full ${staff?.status=="active"?'bg-green-100 text-green-900':'bg-orange-100 text-orange-900'}`}>{staff?.status=="active"?<span className="flex items-center gap-1">Approved<Check size={10}/></span>:<span className="flex items-center gap-1">Denied<Check size={10}/></span>}</p>
                      </div>:
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                            onClick={async() => {await dispatch(updateStaffStatus({ProjectId:projectid,staffId:staff.ID.toString(),data:{"status":"active"}})).unwrap()
                          toast.success(`Approved ${staff.username} success`);
                           getStaffListData(currentPage)
                           getStaffsData()
                          }}
                          >
                            <CheckCircle className="w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Approve Staff</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:text-red-700  w-7 h-7 hover:bg-red-50"
                            onClick={async() => {await dispatch(updateStaffStatus({ProjectId:projectid,staffId:staff.ID.toString(),data:{"status":"inactive"}})).unwrap()
                          toast.success(`Denied ${staff.username} success`);
                           getStaffListData(currentPage)
                           getStaffsData()
                          }}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Cancel Request</p>
                        </TooltipContent>
                      </Tooltip>

                      {/* <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            // onClick={() => handleEdit(staff)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Edit Staff</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Delete Staff</p>
                        </TooltipContent>
                      </Tooltip> */}
                    </div>}
                  </TableCell>}
                </TableRow>
                <CollapsibleContent asChild>
                    <TableRow>
                      <TableCell colSpan={6} className="bg-muted/50">
                        <div className="p-4">
                          <p className="py-2">Purpose : {staff?.purpose||"N/A"}</p>
                          <p className="text-sm text-muted-foreground">
                            {staff.purpose}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  </CollapsibleContent>
              </>
              </Collapsible>
            ))}
          </TableBody>: 
          (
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
                          No Staffs under this Project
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
            itemsPerPage={itemsPerPage}
            onPageChange={getStaffListData}
            totalPages={totalPages}
          />
        </div>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Staff</DialogTitle>
            </DialogHeader>
            {editingStaff && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input
                    value={editingStaff.name}
                    onChange={(e) =>
                      setEdittingStaff({
                        ...editingStaff,
                        name: e.target.value
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <Input
                    value={editingStaff.email}
                    onChange={(e) =>
                      setEdittingStaff({
                        ...editingStaff,
                        email: e.target.value
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone Number</label>
                  <Input
                    value={editingStaff.phoneNumber}
                    onChange={(e) =>
                      setEdittingStaff({
                        ...editingStaff,
                        phoneNumber: e.target.value
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={editingStaff.status}
                    onValueChange={(value) =>
                      setEdittingStaff({
                        ...editingStaff,
                        status: value
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleEditSubmit}>Save Changes</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
