import { Department } from "@/types/department";
import DepartmentCard from "./DepartmentCard";

interface DepartmentsListProps {
  departments: Department[];
  onDeleteDepartment: (id: number) => void;
}

const DepartmentsList = ({ departments, onDeleteDepartment }: DepartmentsListProps) => {
  return (
    // Changed from flex-col to a minimalist grid design:
    // Default to 1 column, switch to 2 columns on medium screens (md)
    // and maintain 2 columns on larger screens (lg+) for better space utilization.
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      {departments.map((department) => (
        <DepartmentCard
          key={department.id}
          department={department}
          onDelete={() => onDeleteDepartment(department.id)}
        />
      ))}
      {departments.length === 0 && (
        <p className="md:col-span-2 text-center text-gray-500 dark:text-gray-400 py-4">
          No departments found.
        </p>
      )}
    </div>
  );
};

export default DepartmentsList;