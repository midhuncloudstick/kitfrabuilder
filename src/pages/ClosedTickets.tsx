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

const mockClosedTickets: Ticket[] = [
  {
    id: "TKT-0008",
    subject: "Support request 8",
    lastUpdated: new Date("2024-02-21T07:16:00"),
    priority: "low" as const,
    status: "resolved",
    projectName: "Smart City Project",
    region: "South Kerala",
    requester: "User 8",
    department: "Billing"
  }
];

const ClosedTickets = () => {
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const itemsPerPage = 5;
  const totalItems = mockClosedTickets.length;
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
      prev.length === mockClosedTickets.length
        ? []
        : mockClosedTickets.map((t) => t.id)
    );
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTickets = mockClosedTickets.slice(startIndex, endIndex);

  return (
    <AdminLayout>
      <div className="flex items-center space-x-2 mb-4 text-sm">
            <div className="flex items-center">
              <Link to="/issues" className="text-gray-600 hover:text-primary">
              Issues
              </Link>

              <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />

              <span className="text-primary font-medium">Resolved Issues</span>
            </div>
          </div>
      <div className="min-h-screen bg-card rounded-md">
        <div className="container mx-auto py-8 space-y-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <TicketMetricsCard
              title="Total Closed Tickets"
              count={150}
              description="Total closed tickets"
              icon={<Inbox className="h-5 w-5" />}
            />
            <TicketMetricsCard
              title="Closed Today"
              count={15}
              description="Tickets closed today"
              icon={<Clock4 className="h-5 w-5" />}
            />
            <TicketMetricsCard
              title="Satisfaction Rate"
              count={95}
              description="Customer satisfaction rate"
              icon={<CheckCheck className="h-5 w-5" />}
            />
          </div>

          <div className=" p-6 rounded-lg shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold bg-gradient-background bg-clip-text text-transparent">
                Resolved Tickets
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

export default ClosedTickets;
