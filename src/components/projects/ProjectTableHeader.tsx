// ProjectTableHeader.tsx
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const ProjectTableHeader = () => {
  return (
    <TableHeader className="hidden sm:table-header-group"> {/* Hide on mobile, show on sm and up */}
      <TableRow className="grid grid-cols-9 2xl:grid-cols-8 items-center">
        <TableHead className="px-1 flex justify-center items-center  text-wrap font-medium">Project Name</TableHead>
        <TableHead className="px-1 flex justify-center items-center  ">Priority</TableHead>
        <TableHead className="px-1 flex justify-center items-center ">Time Allocation</TableHead>
        <TableHead className="px-1 flex pl-4 items-center col-span-2 2xl:col-span-1">Progress</TableHead>
        <TableHead className="px-1 flex justify-center items-center  ">Contractor</TableHead>
        <TableHead className="px-1 flex justify-center items-center  ">District</TableHead>
        <TableHead className="px-1 flex justify-center items-center ">Updates</TableHead>
        <TableHead className="px-1 flex justify-center items-center col-span-1 2xl:col-span-1">Actions</TableHead>
      </TableRow>
    </TableHeader>
  );
};