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
  ChevronUp
} from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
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
import { CalendarIcon,Search } from "lucide-react";

interface TicketList {
  TicktList:any;

}

interface ticket {
  id: string;
  name?: string;
  email?: string;
  subject: string;
  description: string;
  project: string;
  dueDate?: string;
  priority: string;
  milestone?: string;
  asignee?: string;
  country?: string;
  state?: string;
  latitude?: string;
  longitude?: string;
  address?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  status?: string;
  lastUpdated?: string;
}

export function TicketListTable({TicktList}) {

  const [searchQuery, setSearchQuery] = useState("");
    const [sortField, setSortField] = useState<keyof ticket | null>(null);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const priorityOrder: { [key: string]: number } = {
      Low: 1,
      Medium: 2,
      High: 3
    };
  
    const filteredTickets = TicktList.filter((ticket) =>
      Object.values(ticket).some((value) =>
        value.toString().toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  
    const sortedTickets = [...filteredTickets].sort((a, b) => {
      if (!sortField) return 0;
    
      if (sortField === "priority") {
        const valueA = priorityOrder[a.priority] || 0;
        const valueB = priorityOrder[b.priority] || 0;
        return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
      } else {
        const valueA = a[sortField]?.toString().toLowerCase() || "";
        const valueB = b[sortField]?.toString().toLowerCase() || "";
        return sortOrder === "asc" ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
      }
    });
  
    const paginatedTickets = sortedTickets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  
    const handleSort = (field: keyof ticket) => {
      setSortOrder(sortField === field && sortOrder === "asc" ? "desc" : "asc");
      setSortField(field);
    };
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Resolved":
        return "bg-green-100 text-green-800";
      case "Inprogress":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Ticket List</h3>
        <Input
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-64"
        />
      </div>
        <Table className="">
          <TableHeader className="">
            <TableRow className="w-full ">
            {(["id", "subject", "lastUpdated", "priority","status"] as (keyof ticket)[]).map((field) => (
              <TableHead key={field} onClick={() => handleSort(field)} className={`cursor-pointer text-nowrap ${(field=="lastUpdated")&&"w-[180px]"} `}>
                {field.charAt(0).toUpperCase() + field.slice(1)}
                {sortField === field && (sortOrder === "asc" ? <ChevronUp className="inline ml-1" /> : <ChevronDown className="inline ml-1" />)}
              </TableHead>
            ))}
              
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTickets.map((ticket) => (
              <>
                <TableRow>
                  <TableCell className="font-medium">{ticket.id}</TableCell>
                  <TableCell>{ticket.subject}</TableCell>
                  <TableCell className="w-[150px]">
                    {ticket.lastUpdated}
                  </TableCell>
                  <TableCell className="w-[150px]">{ticket.priority}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        ticket.status
                      )}`}
                    >
                      {ticket.status}
                    </span>
                  </TableCell>
                </TableRow>
              </>
            ))}
          </TableBody>
        </Table>
        <div>
        <div className="flex justify-end gap-2">
        <Button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Prev</Button>
        {[...Array(Math.ceil(filteredTickets.length / itemsPerPage))].map((_, i) => (
          <Button key={i} variant={currentPage === i + 1 ? "default" : "outline"} onClick={() => setCurrentPage(i + 1)}>{i + 1}</Button>
        ))}
        <Button disabled={currentPage === Math.ceil(filteredTickets.length / itemsPerPage)} onClick={() => setCurrentPage(currentPage + 1)}>Next</Button>
      </div>
        </div>
      </div>
    </TooltipProvider>
  );
}