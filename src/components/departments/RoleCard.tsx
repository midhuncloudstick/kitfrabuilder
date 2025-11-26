import { Role } from "@/types/role";
import { Button } from "@/components/ui/button";
import { Trash2, Settings, Pencil, ChevronDown, ChevronUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useEffect, useState, useRef } from "react";
import { useAppSelector } from "@/redux/hooks";
import { toast } from "sonner";
import { getRoleListByHierarchy, getRoles, updateRole } from "@/redux/slices/deparmentSlice";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { AppDispatch } from "@/redux/store";
import { useDispatch } from "react-redux";

interface RoleCardProps {
  role: Role;
  onDelete: (id: number) => void;
}

const RoleCard = ({ role, onDelete }: RoleCardProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>()
  const roleData = useAppSelector(state => state.departments.roles)
  const user = useAppSelector(state => state.auth.user)
  
  // Define a constant for the "None" option value to avoid the empty string error
  const NONE_VALUE = "null-reports-to"; 

  // Initialize reportsTo: use NONE_VALUE if role.reports_to is null/undefined
  const [reportsTo, setReportsTo] = useState(role.reports_to ? role.reports_to.toString() : NONE_VALUE);
  const [editName, setEditName] = useState(role.name);
  const [editDescription, setEditDescription] = useState(role.description);
  const [editType, setEditType] = useState(role.type);
  const [accessControl, setAccessControl] = useState(role.access_control);
  const [isExpanded, setIsExpanded] = useState(false)
  const descriptionRef = useRef<HTMLParagraphElement>(null)
  const [showSeeMore, setShowSeeMore] = useState(false)
  const permissions = useAppSelector((state)=>state.permission?.permissions)

  const canEditRole = permissions["Role Management"]?.find((permission) => permission?.Permissions.name === "can edit roles")?.permission
  const canDeleteRole = permissions["Role Management"]?.find((permission) => permission?.Permissions.name === "can delete roles")?.permission
  const canAccessPermission = permissions["Role Permission Management"]?.find((permission) => permission?.Permissions.name === "can access role permissions")?.permission
  const canChangePermission = permissions["Role Permission Management"]?.find((permission) => permission?.Permissions.name === "can change role permissions")?.permission


  useEffect(() => {
    if (descriptionRef.current) {
      // Adjusted clamp for a more compact card
      const lineHeight = parseInt(getComputedStyle(descriptionRef.current).lineHeight)
      const maxHeight = lineHeight * 1 // Clamp to 1 line for a minimal initial view
      setShowSeeMore(descriptionRef.current.scrollHeight > maxHeight)
    }
  }, [role.description])

  useEffect(() => {
    setEditName(role.name);
    setEditDescription(role.description);
    setEditType(role.type);
    // Use NONE_VALUE for initialization if reports_to is null
    setReportsTo(role.reports_to ? role.reports_to.toString() : NONE_VALUE); 
  }, [role]);

  const onEdit = async(id: number) => {
     try {
      const payload = {
        roleId: id.toString(),
        data: {
          name: editName,
          description: editDescription,
          type: editType,
          // Check for NONE_VALUE and send null to the backend if found
          reports_to: reportsTo === NONE_VALUE ? null : Number(reportsTo),
          access_control: accessControl,
        }
      };
      await dispatch(updateRole(payload)).unwrap()
      toast.success("Role updated successfully")
      getRoleData()
      getHierarchy()
    } catch (error: any) {
      console.error("Error updating role:", error);
      toast.error("Error updating role: " + (error.error || error));
    }
  }

  const getRoleData = async() => {
    try {
      await dispatch(getRoles()).unwrap()
    } catch (error: any) {
      console.error("Error fetching roles:", error);
      toast.error("Error fetching roles: " + (error.error || error));
    }
  }

  const getHierarchy = async() => {
      try {
        await dispatch(getRoleListByHierarchy()).unwrap()
      }  catch (error: any) {
        console.error("Error fetching hierarchy:", error);
        toast.error("Error fetching hierarchy: " + (error.error || error));
      }
    }

  useEffect(() => {
    getRoleData()
  }, [])

  return (
    // Minimal, aesthetic card style: Compact, subtle shadow, light background
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg hover:border-secondary dark:hover:border-secondary min-h-[100px]">
      <div className="flex items-start justify-between w-full">
        <div className="w-full min-w-0 pr-4">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white truncate">{role.name}</h3>
          <div className="relative">
            {/* Description is clamped to 1 line for compactness */}
            <p
              ref={descriptionRef}
              className={`text-xs text-muted-foreground mt-0.5 ${!isExpanded ? 'line-clamp-1' : ''}`}
              title={role.description}
            >
              {role.description || "No description provided."}
            </p>
            {showSeeMore && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-secondary text-xs font-semibold mt-1 flex items-center hover:underline"
              >
                {isExpanded ? (
                  <>
                    <span>Less</span>
                    <ChevronUp className="w-3 h-3 ml-0.5" />
                  </>
                ) : (
                  <>
                    <span>More</span>
                    <ChevronDown className="w-3 h-3 ml-0.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        {/* Actions on the right, compact and subtle */}
        <div className="flex flex-shrink-0 gap-1 ml-4">

          {(canAccessPermission)&&<TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate(`/departments/roles/${role.id}/settings`)}
                  className="w-8 h-8 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Settings className="w-4 h-4 text-secondary/70 hover:text-secondary" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Role settings</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              {role.name!=="Admin"&&(user.role.access_control=="Admin_level" || canEditRole) &&  <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8 text-green-600 hover:bg-green-100 dark:hover:bg-green-700/20"
              >
                <Pencil className="w-4 h-4" />
              </Button>}
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl font-bold">Edit Role</AlertDialogTitle>
                <AlertDialogDescription>
                  Update the details for the role.
                </AlertDialogDescription>
                <div className="flex flex-col gap-4 py-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="role-name" className="text-sm font-medium">Role Name</label>
                    <Input
                      id="role-name"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Enter role name"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="role-description" className="text-sm font-medium">Description</label>
                    <Textarea
                      id="role-description"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Enter role description"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="role-type" className="text-sm font-medium">Role Type</label>
                      <Select
                        name="role_type"
                        value={editType}
                        onValueChange={(value) => setEditType(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select role type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="internal">Internal</SelectItem>
                          <SelectItem value="external">External</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="reports-to" className="text-sm font-medium">Reports To</label>
                      <Select
                        name="reports_to"
                        value={reportsTo}
                        onValueChange={(value) => setReportsTo(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          {/* FIX: Changed value="" to the non-empty string NONE_VALUE */}
                          <SelectItem value={NONE_VALUE}>None</SelectItem> 
                          {roleData?.filter(r => r.id !== role.id)?.map((r) => (
                            <SelectItem key={r.id} value={r.id.toString()}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="access-control" className="text-sm font-medium">Access Control</label>
                    <Select
                      name="access_control"
                      value={accessControl}
                      onValueChange={(value) => setAccessControl(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Admin_level">Admin Level</SelectItem>
                        <SelectItem value="Zonal_level">Zonal Level</SelectItem>
                        <SelectItem value="Contractor_level">Contractor Level</SelectItem>
                        <SelectItem value="Contractor_staff_level">Contractor Staff Level</SelectItem>
                        <SelectItem value="Inspection_level">Inspection Level</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onEdit(role.id)}
                  className="bg-secondary hover:bg-secondary/90"
                >
                  Save Changes
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              {role.name!=="Admin"&&(user.role.access_control=="Admin_level" || canEditRole) && <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8 text-red-500 hover:bg-red-100 dark:hover:bg-red-700/20"
              >
                <Trash2 className="w-4 h-4" />
              </Button>}
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to permanently delete the role **{role.name}**? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(role.id)}
                  className="bg-red-500 hover:bg-red-600"
                >
                  Delete Role
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
};

export default RoleCard;