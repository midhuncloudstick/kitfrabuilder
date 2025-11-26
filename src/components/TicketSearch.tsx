
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface TicketSearchProps {
  onSearch: (query: string) => void;
}

export function TicketSearch({ onSearch }: TicketSearchProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
      <Input
        className="pl-9 w-[300px] "
        placeholder="Search tickets..."
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
}
