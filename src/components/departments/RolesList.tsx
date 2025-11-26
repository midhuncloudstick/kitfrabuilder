import { Role } from "@/types/role";
import RoleCard from "./RoleCard";

interface RolesListProps {
  roles: Role[];
  onDeleteRole: (id: number) => void;
}

const RolesList = ({ roles, onDeleteRole }: RolesListProps) => {
  return (
    // Minimalist grid design: Default to 1 column, switch to 2 columns on medium screens (md)
    // for a compact, readable layout within the Card.
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      {roles?.map((role) => (
        <RoleCard
          key={role.id}
          role={role}
          onDelete={() => onDeleteRole(role.id)}
        />
      ))}
      {roles?.length === 0 && (
        <p className="md:col-span-2 text-center text-gray-500 dark:text-gray-400 py-4">
          No roles have been defined yet.
        </p>
      )}
    </div>
  );
};

export default RolesList;