import { useState } from "react";
import { TicketMetricsCard } from "@/components/TicketMetricsCard";
import { TicketSearch } from "@/components/TicketSearch";
import { TicketList } from "@/components/TicketList";
import { Pagination } from "@/components/Pagination";
import { CheckCheck, ChevronRight, Clock4, Inbox } from "lucide-react";
import AdminLayout from "@/layout/pages/AdminMainLayout";
import { Link } from "react-router-dom";

type Ticket = {
  id: string;
  subject: string;
  lastUpdated: Date;
  priority: "low" | "medium" | "high";
  status: "open" | "hold" | "in_progress" | "resolved"; // Ensure this is always present
  projectName: string;
  region: string;
  requester: string;
  department: string;
};

const mockOpenTickets: Ticket[] = [
  {
    id: "TKT-0001",
    subject: "Support request 1",
    lastUpdated: new Date("2024-02-21T07:16:00"),
    priority: "medium" as const,
    projectName: "KSITIL Office Complex",
    status: "open",
    region: "North Kerala",
    requester: "User 1",
    department: "Billing"
  },
  {
    id: "TKT-0002",
    subject: "Support request 2",
    lastUpdated: new Date("2024-02-20T15:09:00"),
    priority: "high" as const,
    projectName: "IT Park Phase II",
    status: "open",
    region: "South Kerala",
    requester: "User 2",
    department: "Billing"
  },
  {
    id: "TKT-0003",
    subject: "Support request 3",
    lastUpdated: new Date("2024-02-20T15:20:00"),
    priority: "high" as const,
    projectName: "Smart City Project",
    status: "open",
    region: "Central Kerala",
    requester: "User 3",
    department: "Technical"
  },
  {
    id: "TKT-0004",
    subject: "Support request 4",
    lastUpdated: new Date("2024-02-20T12:03:00"),
    priority: "high" as const,
    projectName: "Cochin Shipyard Complex",
    status: "open",
    region: "North Kerala",
    requester: "User 4",
    department: "Technical"
  },
  {
    id: "TKT-0005",
    subject: "Support request 5",
    lastUpdated: new Date("2024-02-20T20:47:00"),
    priority: "medium" as const,
    projectName: "KSITIL Office Complex",
    status: "open",
    region: "South Kerala",
    requester: "User 5",
    department: "Billing"
  }
];

const OpenTickets = () => {
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const itemsPerPage = 5;
  const totalItems = mockOpenTickets.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleTicketSelect = (ticketId: string) => {
    setSelectedTickets((prev) =>
      prev.includes(ticketId)
        ? prev.filter((id) => id !== ticketId)
        : [...prev, ticketId]
    );
  };

  const handleSelectAll = () => {
    setSelectedTickets((prev) =>
      prev.length === mockOpenTickets.length
        ? []
        : mockOpenTickets.map((t) => t.id)
    );
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTickets = mockOpenTickets.slice(startIndex, endIndex);

  return (
    <AdminLayout>
      <div className="flex items-center space-x-2 mb-4 text-sm">
            <div className="flex items-center">
              <Link to="/issues" className="text-gray-600 hover:text-primary">
              Issues
              </Link>

              <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />

              <span className="text-primary font-medium">Open Issues</span>
            </div>
          </div>
      <div className="min-h-screen bg-card rounded-md">
        <div className="container mx-auto py-8 space-y-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <TicketMetricsCard
              title="Total Open Tickets"
              count={45}
              description="Currently open tickets"
              icon={<Inbox className="h-5 w-5" />}
            />
            <TicketMetricsCard
              title="High Priority"
              count={12}
              description="High priority tickets"
              icon={<Clock4 className="h-5 w-5" />}
            />
            <TicketMetricsCard
              title="Resolved Today"
              count={8}
              description="Tickets resolved today"
              icon={<CheckCheck className="h-5 w-5" />}
            />
          </div>

          <div className="p-6 rounded-lg shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold bg-gradient-background bg-clip-text text-transparent">
                Open Tickets
              </h2>
              <TicketSearch onSearch={handleSearch} />
            </div>

            <TicketList
              tickets={currentTickets}
              selectedTickets={selectedTickets}
              onTicketSelect={handleTicketSelect}
              onSelectAll={handleSelectAll}
            />

            <Pagination
              itemsPerPage={10}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default OpenTickets;
