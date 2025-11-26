import { useEffect, useState } from "react";
import { Flag } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { toast } from "sonner";
import { getOtherTickets } from "@/redux/slices/TicketSlice";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";
import { Pagination } from "./Pagination";

const allTickets = [
  {
    id: "HVE-658863",
    date: "02/10/2025 12:08",
    department: "Technical Support",
    subject:
      "I dont have access to DB unlistened_podplayer_restapi unlistened_gianluca Contabo 173.249.26.249 i always get 404",
    status: "Customer-Reply",
    lastReply: "1h 7m",
    priority: "high"
  },
  {
    id: "IDS-934071",
    date: "02/13/2025 20:07",
    department: "Bugs and Development",
    subject:
      "It all the day that nginx stop to work and now its apache tell me whats going on",
    status: "Customer-Reply",
    lastReply: "5d 20h 26m",
    priority: "medium"
  },
  {
    id: "EQE-263894",
    date: "02/13/2025 16:32",
    department: "Technical Support",
    subject: "Nginx stop and server.unlistened.me for mail has stop to work",
    status: "Closed",
    lastReply: "6d 16h 26m",
    priority: "low"
  },
  {
    id: "WTA-386750",
    date: "06/14/2024 14:44",
    department: "Escalated",
    subject: "Installing PHP 8.2",
    status: "Answered",
    lastReply: "218d 5h 14m",
    priority: "high"
  },
  {
    id: "HMD-900118",
    date: "06/14/2024 13:08",
    department: "Technical Support",
    subject: "Issue accessing databases and phpMyadmin",
    status: "Answered",
    lastReply: "250d 20h 25m",
    priority: "medium"
  },
  {
    id: "KLP-123456",
    date: "06/15/2024 09:30",
    department: "Technical Support",
    subject: "Server migration issues",
    status: "Open",
    lastReply: "251d 2h 15m",
    priority: "high"
  },
  {
    id: "MNO-789012",
    date: "06/15/2024 11:45",
    department: "Bugs and Development",
    subject: "Database connection timeout",
    status: "Open",
    lastReply: "251d 4h 30m",
    priority: "low"
  }
];

const ITEMS_PER_PAGE = 5;

export default function OtherTickets({ selected }) {
  const dispatch = useDispatch<AppDispatch>();
  const TicketData = useAppSelector((state) => state.ticket.TicketResponse);
  const OtherTicketData = useAppSelector((state) => state.ticket.OtherTickets);
  const totalPage = useAppSelector((state) => state.ticket.total_pages);
  const CurrentPage = useAppSelector((state) => state.ticket.page);
  const pageLimit = 5;

  //console.log("otherTicket", TicketData);

  const getTicketList = async (page?: number) => {
    try {
      const response = await dispatch(
        getOtherTickets({contractorId:TicketData.ticket?.contractorId?.toString(),page:page,limit:pageLimit})
      ).unwrap();
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.error || error));
    }
  };
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(allTickets.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentTickets = allTickets.slice(startIndex, endIndex);
    const userType = useAppSelector((state)=>state.auth?.user?.user_type)


  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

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


  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-500";
      case "medium":
        return "text-yellow-500";
      case "low":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  useEffect(() => {
    getTicketList(1);
  }, [TicketData]);

  return (
    <div className=" py-6">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="bg-background rounded-xl shadow-md">
          <div className="p-6">
          

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-primary">
                    <TableHead className="w-4 text-primary-foreground font-semibold border-b border-gray-200">
                      Priority
                    </TableHead>
                    <TableHead className="text-primary-foreground font-semibold border-b border-gray-200">
                      Date Submitted
                    </TableHead>
                    <TableHead className="text-primary-foreground font-semibold border-b border-gray-200">
                      Department
                    </TableHead>
                    <TableHead className="text-primary-foreground font-semibold border-b border-gray-200">
                      Subject
                    </TableHead>
                    <TableHead className="text-primary-foreground font-semibold border-b border-gray-200">
                      Status
                    </TableHead>
                    <TableHead className="text-primary-foreground font-semibold border-b border-gray-200">
                      Last Reply
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {OtherTicketData.map((ticket) => (
                    <TableRow
                      key={ticket.ID}
                      className="dark:hover:bg-gray-50 dark:hover:text-gray-500 hover:bg-gray-200"
                    >
                      <TableCell className="w-4 border-b border-gray-200">
                        <Badge
                                           className={cn(
                                             "capitalize",
                                             priorityColors[ticket.priority]
                                           )}
                                         >
                                           {ticket.priority}
                                         </Badge>
                      </TableCell>
                      <TableCell className="border-b border-gray-200 dark:text-gray-500">
                        {new Date(ticket.created_date).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false
                        })}
                      </TableCell>
                      <TableCell className="border-b border-gray-200">
                        {ticket.Departments?.name}
                      </TableCell>
                      <TableCell className="border-b border-gray-200">
                        <a href="#" className="text-[#1e5180] hover:underline">
                          #{ticket.ID} - {ticket.subject}
                        </a>
                      </TableCell>
                      <TableCell className="border-b border-gray-200">
                       <Badge
                    className={cn("capitalize", statusColors[ userType=="internal"?ticket?.internal_status:ticket?.external_status])}
                  >
                    { userType=="internal"?ticket?.internal_status:ticket?.external_status}
                  </Badge>
                      </TableCell>
                      <TableCell className="border-b border-gray-200 dark:text-gray-500">
                        {new Date(ticket.last_updated).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                                        currentPage={CurrentPage}
                                        itemsPerPage={pageLimit}
                                        totalPages={totalPage}
                                        onPageChange={getTicketList}
                                      />
            </div>

            
          </div>
        </div>
      </div>
    </div>
  );
}
