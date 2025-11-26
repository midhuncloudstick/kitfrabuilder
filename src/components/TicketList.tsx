import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Ban, Merge, PlusCircle, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate, useParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { Ticket } from "@/types/ticket";
import { useAppSelector } from "@/redux/hooks";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { toast } from "sonner";


interface TicketListProps {
  tickets: Ticket[];
  selectedTickets?: string[];
  onTicketSelect?: (ticketId: string) => void;
  onSelectAll?: () => void;
  project:any;
}

const priorityColors = {
  Low: "bg-green-100 text-green-800",
  Medium: "bg-yellow-100 text-yellow-800",
  High: "bg-red-100 text-red-800"
};

const statusColors = {
  Open: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  resolved: "bg-green-100 text-green-800"
};


export function TicketList({
  tickets,
  selectedTickets,
  onTicketSelect,
  onSelectAll,
  project
}: TicketListProps) {
  const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
  
  const [ticket, setTickets] = useState<Ticket[]>();
  const [sortField, setSortField] = useState<keyof Ticket | null>("ID");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const itemsPerPage = 5;
  const userType = useAppSelector((state)=>state.auth?.user?.user_type)
   const dispatch = useDispatch<AppDispatch>()
  const tableHeaders: { key: keyof Ticket; label: string; className?: string }[] =
  [
    { key: "ID", label: "Ticket ID & Subject" },
    { key: "last_updated", label: "Last Updated" },
    { key: "priority", label: "Priority" },
    userType=="internal"?{ key: "internal_status", label: "Status" }:{ key: "external_status", label: "Status" },
    { key: "region", label: "Region" },
    { key: "users", label: "Requester" },
    { key: "Departments", label: "Department" }
  ];
      const permissions = useAppSelector((state) => state.permission?.permissions);
        const canCreateTicket = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can create support ticket")?.permission
  const canDeleteTicket = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can delete timesheet")?.permission
  const canListicket = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can list support tickets")?.permission
        const canViewTicket = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can view support ticket")?.permission
  const canUpdateTicket = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can update support ticket")?.permission
  const canListNotes = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can list notes under ticket")?.permission
        const canCreateResponse = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can create response under ticket")?.permission
  const canDeleteResponse = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can delete response under ticket")?.permission
  const canCreateNotes = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can create notes under ticket")?.permission
  const canDeleteNotes = permissions["Support Ticket Management"]?.find((permission) => permission?.Permissions.name === "can delete notes under ticket")?.permission


  const handleDelete = async()=>{
  }
  


  const handleTicketClick = (ticketId: string) => {
    navigate(`/project/${id}/issues/${ticketId}`);
  };

  const handleProjectClick = (projectName: string) => {
    navigate(`/project/${encodeURIComponent(projectName)}`);
  };

  const sortedTickets = [...(tickets || [])]?.sort((a, b) => {
    if (!sortField) return 0;

    if (sortField === "last_updated") {
      return sortOrder === "asc"
        ? new Date(a.last_updated)?.getTime() - new Date(b.last_updated)?.getTime()
        : new Date(b.last_updated)?.getTime() - new Date(a.last_updated)?.getTime();
    }

    if (sortField === "priority") {
      const priorityOrder: Record<string, number> = {
        low: 1,
        medium: 2,
        high: 3
      };
      return sortOrder === "asc"
        ? priorityOrder[a.priority] - priorityOrder[b.priority]
        : priorityOrder[b.priority] - priorityOrder[a.priority];
    }

    // if (sortField === "requester") {
    //   const numA = parseInt(a.requester.replace(/\D/g, ""), 10) || 0;
    //   const numB = parseInt(b.requester.replace(/\D/g, ""), 10) || 0;
    //   return sortOrder === "asc" ? numA - numB : numB - numA;
    // }

    return sortOrder === "asc"
      ? String(a[sortField]).localeCompare(String(b[sortField]))
      : String(b[sortField]).localeCompare(String(a[sortField]));
  });

  // const paginatedTickets = useMemo(() => {
  //   return sortedTickets.slice(
  //     (currentPage - 1) * itemsPerPage,
  //     currentPage * itemsPerPage
  //   );
  // }, [sortedTickets, currentPage, itemsPerPage]);

  const handleSort = (field: keyof Ticket) => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    setSortField(field);
  };

  return (
    <div className="rounded-md border ">
      <div className="flex items-center justify-between p-4 border-b">
        <div></div>
        {/* <div className="flex items-center space-x-2">
          <Checkbox
            checked={selectedTickets.length === tickets.length}
            onCheckedChange={onSelectAll}
          />
          {selectedTickets.length > 0 && (
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Merge className="h-4 w-4 mr-1" /> Merge
              </Button>
              <Button variant="outline" size="sm">
                <X className="h-4 w-4 mr-1" /> Close
              </Button>
              <Button variant="outline" size="sm">
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
              <Button variant="outline" size="sm">
                <Ban className="h-4 w-4 mr-1" /> Block Sender
              </Button>
            </div>
          )}
        </div> */}
        {canCreateTicket&&<Button
          variant="default"
          onClick={() => navigate(`/project/${id}/report-issue`)}
          className="highlight-button"
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Report an Issue
        </Button>}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {tableHeaders.map(({ key, label, className }) => (
              <TableHead
                key={key}
                onClick={() => handleSort(key)}
                className={`cursor-pointer text-left ${className || ""}`}
              >
                {label}
                {sortField === key &&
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
                  ))}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets?.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={tableHeaders.length + 1}
                className="text-center py-6 text-muted-foreground text-base"
              >
                No tickets issued...
              </TableCell>
            </TableRow>
          ) : (
            sortedTickets.map((ticket) => (
              <TableRow
                key={ticket.ID}
                className="group hover:bg-secondary text-muted-foreground hover:text-secondary-foreground"
              >
                {/* <TableCell className="text-left">
                  <Checkbox
                    checked={selectedTickets.includes(ticket.ID)}
                    onCheckedChange={() => onTicketSelect(ticket.ID)}
                  />
                </TableCell> */}
                <TableCell className="text-left">
                  <button
                    onClick={() => {
                      if(canViewTicket){
 handleTicketClick(ticket.ID)}else{
  toast.error("You do not have permission to view this ticket.")
  return;
 }
                      }
                     }
                    className="text-left font-medium text-support-600 hover:underline hover:text-support-700 transition-colors"
                  >
                    #{ticket.ID} - {ticket.subject}
                  </button>
                </TableCell>
                <TableCell className="text-left text-sm ">
                  {format(ticket.last_updated, "MMM d, yyyy HH:mm")}
                </TableCell>
                <TableCell className="text-left">
                  <Badge
                    className={cn(
                      "capitalize",
                      priorityColors[ticket.priority]
                    )}
                  >
                    {ticket.priority}
                  </Badge>
                </TableCell>
                <TableCell className="text-left">
                  <Badge
                    className={cn("capitalize", statusColors[ userType=="internal"?ticket?.internal_status:ticket?.external_status])}
                  >
                    { userType=="internal"?ticket?.internal_status:ticket?.external_status}
                  </Badge>
                </TableCell>
                <TableCell className="text-left">{ticket?.region?.regionName}</TableCell>
                <TableCell className="text-left">{ticket?.users.username}</TableCell>
                <TableCell className="text-left">{ticket?.Departments?.name}</TableCell>
               
              </TableRow>
            ))

          )}
        </TableBody>
      </Table>
    </div>
  );
}
