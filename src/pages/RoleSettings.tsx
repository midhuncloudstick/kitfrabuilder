import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { ChangePermissions, getPermissions, getRolePermissions, RolePermission, updateAllPermissions } from "@/redux/slices/permissionSlice";
import { useAppSelector } from "@/redux/hooks";
import { Skeleton } from "@/components/ui/skeleton"; // Import Skeleton component
import { getRoles } from "@/redux/slices/deparmentSlice";


interface Permission {
  id: number;
  roleid: number;
  permissionid: number;
  permission: boolean;
  Permissions: {
    id: number;
    name: string;
    description: string;
    status: boolean;
    moduleName: string;
    module: number;
    Type: string;
  };
}

interface PermissionCategory {
  id: string;
  title: string;
  permissions: RolePermission[];
}

const RoleSettings = () => {
  const { roleId } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(false);
  const [activeSection, setActiveSection] = useState("menus");
  const rolePermissions = useAppSelector((state) => state.permission.rolePermissions);
  const [editablePermissions, setEditablePermissions] = useState<RolePermission[]>([]);
  const user = useAppSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(false); // Add loading state
  const permissions = useAppSelector((state)=>state.permission?.permissions)
  const canChangePermission = permissions["Role Permission Management"]?.find((permission) => permission?.Permissions.name === "can change role permissions")?.permission

  // New state for master toggle
  const [selectAllToggle, setSelectAllToggle] = useState(false);

  // Transform the rolePermissions data into a more usable format
  const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);
  const roleData = useAppSelector(state => state.departments.roles);

  const [loadingRoles, setLoadingRoles] = useState(true);
 useEffect(() => {
    const fetchRoles = async () => {
      setLoadingRoles(true);
      try {
        await dispatch(getRoles()).unwrap();
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      } finally {
        setLoadingRoles(false);
      }
    };
        fetchRoles();
  }, [dispatch]);

  useEffect(() => {
    if (rolePermissions && Object.keys(rolePermissions).length > 0) { // Ensure rolePermissions is not empty
      const flatPermissions = Object.values(rolePermissions).flat();
      setEditablePermissions(flatPermissions);

      const categories: PermissionCategory[] = Object.entries(rolePermissions).map(
        ([type, permissions]) => {
          const id = type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          return {
            id,
            title: type,
            permissions: permissions,
          };
        }
      );
      setPermissionCategories(categories);
      setLoading(false); // Set loading to false once data is processed

      // Determine initial state of selectAllToggle
      const allPermissionsStatus = flatPermissions.every(p => p.permission);
      setSelectAllToggle(allPermissionsStatus);

    } else if (Object.keys(rolePermissions).length === 0 && !loading) {
      // If rolePermissions is empty after loading, it means no permissions are available
      setEditablePermissions([]);
      setPermissionCategories([]);
      setLoading(false);
      setSelectAllToggle(false); // No permissions, so uncheck "select all"
    }
  }, [rolePermissions]);


  const getPermissionById = async () => {
    try {
      setLoading(true); // Set loading to true when fetching data
      await dispatch(getRolePermissions(Number(roleId))).unwrap();
      await dispatch(getPermissions(Number(user?.role_id))).unwrap();
    } catch (error) {
      console.error(error);
      toast.error("Failed to load permissions");
      setLoading(false); // Set loading to false even if there's an error
    }finally{
      setLoading(false); // Ensure loading is set to false after fetching
    }
  };

  useEffect(() => {
    getPermissionById(); // This will populate state.rolePermissions
  }, [roleId]);

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
          setActiveSection(hash);
        }
      }, 100);
    }
  }, [location.hash]);

  const handleSectionClick = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setActiveSection(sectionId);
    }
  };

  const handleScroll = () => {
    const sections = permissionCategories.map(category =>
      document.getElementById(category.id)
    );

    const currentSection = sections.find(section => {
      if (!section) return false;
      const rect = section.getBoundingClientRect();
      return rect.top >= 0 && rect.top <= window.innerHeight / 2;
    });

    if (currentSection) {
      setActiveSection(currentSection.id);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [permissionCategories]);

  const handlePermissionToggle = async (permissionId: number) => {
    const updatedPermissions = editablePermissions.map((p) =>
      p.id === permissionId ? { ...p, permission: !p.permission } : p
    );
    const updatedPermission = updatedPermissions.find(p => p.id === permissionId);

    // Update local state immediately for responsiveness
    setEditablePermissions(updatedPermissions);
    setPermissionCategories((prev) =>
      prev.map((category) => ({
        ...category,
        permissions: category.permissions.map((perm) =>
          perm.id === permissionId
            ? { ...perm, permission: !perm.permission }
            : perm
        ),
      }))
    );

    // Check if all permissions are now true or false after the toggle
    const allAreNowTrue = updatedPermissions.every(p => p.permission);
    const allAreNowFalse = updatedPermissions.every(p => !p.permission);

    if (allAreNowTrue || allAreNowFalse) {
      setSelectAllToggle(allAreNowTrue);
    } else {
      setSelectAllToggle(false); // If some are true and some are false, uncheck master toggle
    }


    if (updatedPermission) {
      const payload = [{
        permission_id: updatedPermission.permissionid,
        permission: updatedPermission.permission
      }];

      try {
        toast.dismiss();
        await dispatch(ChangePermissions({ roleId: Number(roleId), data: payload })).unwrap();
        // getPermissionById(); // Re-fetch all permissions to ensure consistency, or rely on optimistic update
        toast.success("Permission updated");
      } catch (error) {
        toast.dismiss();
        toast.error("Failed to update permission", {
          description: error?.error || "An unexpected error occurred."
        });
        // Revert local state if API call fails
        setEditablePermissions((prev) =>
          prev.map((p) =>
            p.id === permissionId ? { ...p, permission: !p.permission } : p
          )
        );
        setPermissionCategories((prev) =>
          prev.map((category) => ({
            ...category,
            permissions: category.permissions.map((perm) =>
              perm.id === permissionId
                ? { ...perm, permission: !perm.permission }
                : perm
            ),
          }))
        );
        // Also revert the master toggle if individual toggle fails
        const currentPermissionsAfterRevert = editablePermissions.map((p) =>
          p.id === permissionId ? { ...p, permission: !p.permission } : p
        );
        setSelectAllToggle(currentPermissionsAfterRevert.every(p => p.permission));
      }
    }
  };

  const flattenPermissions = (data: Record<string, RolePermission[]>): RolePermission[] => {
    return Object.values(data).flat();
  };

  const handleSave = async () => {
    // rolePermissions from Redux store represents the original state
    const originalPermissions = flattenPermissions(rolePermissions);

    const changedPermissions = editablePermissions.filter((edited) => {
      const original = originalPermissions.find((p) => p.id === edited.id);
      // Compare based on permissionid and its permission status
      return original && original.permission !== edited.permission && original.permissionid === edited.permissionid;
    });

    if (changedPermissions.length === 0) {
      toast.info("No changes to save.");
      return;
    }

    const updateData = changedPermissions.map((perm) => ({
      permission_id: Number(perm.permissionid), // Ensure permission_id is used, not perm.id
      permission: perm.permission,
    }));

    try {
      await dispatch(ChangePermissions({ roleId: Number(roleId), data: updateData })).unwrap();
      toast.success("Role permissions updated successfully");
      getPermissionById(); // Refresh permissions after saving to ensure state is synchronized with backend
    } catch (error) {

      console.error("Failed to save permissions:", error);
      toast.error("Failed to save permissions.", {
        description: error || "An unexpected error occurred."
      });
    }
  };


  const handleToggleAllPermissions = async () => {
    const newToggleState = !selectAllToggle;
    setSelectAllToggle(newToggleState);

    // Update local state immediately for responsiveness
    const updatedPermissions = editablePermissions.map(p => ({
      ...p,
      permission: newToggleState,
    }));

    setEditablePermissions(updatedPermissions);
    setPermissionCategories((prev) =>
      prev.map((category) => ({
        ...category,
        permissions: category.permissions.map((perm) => ({
          ...perm,
          permission: newToggleState,
        })),
      }))
    );

    try {
      await dispatch(updateAllPermissions({roleId: roleId, permission: newToggleState})).unwrap()
      toast.success(newToggleState ? "All permissions granted" : "All permissions revoked");
      getPermissionById(); // Refresh permissions after saving to ensure state is synchronized with backend

    } catch (error) {
      toast.dismiss();
      toast.error("Failed to update all permissions", {
        description: error?.message || "An unexpected error occurred."
      });
      // Revert local state if API call fails
      setEditablePermissions((prev) => prev.map(p => ({ ...p, permission: !newToggleState })));
      setPermissionCategories((prev) =>
        prev.map((category) => ({
          ...category,
          permissions: category.permissions.map((perm) => ({
            ...perm,
            permission: !newToggleState,
          })),
        }))
      );
      setSelectAllToggle(!newToggleState); // Revert the master toggle
    }
  };


  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1">
          <Header />
          <div className="flex-1 min-h-screen bg-background p-8">
            <div className="flex items-center space-x-2 mb-4 text-sm">
              <div className="flex items-center">
                <Link to="/departments" className="text-gray-600 hover:text-primary">
                  Departments & Roles
                </Link>
                <ChevronRight className="h-4 w-4 mx-2 text-gray-500" />
                <span className="text-primary hover:cursor-pointer font-medium">Role Permissions </span>
              </div>
            </div>

            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex items-center gap-4 mb-8">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate("/departments")}
                  className="h-8 w-8"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                  Role Permissions - <span className="">{roleData.find((role)=>role?.id==Number(roleId))?.name}</span>
                </h1>
              </div>

              {loading ? (
                <div className="grid gap-6">
                  {[...Array(3)].map((_, index) => ( // Show 3 skeleton cards
                    <Card key={index} className="p-6">
                      <Skeleton className="h-6 w-1/2 mb-4" />
                      <div className="space-y-4">
                        {[...Array(4)].map((_, itemIndex) => ( // Show 4 skeleton permission items per card
                          <div key={itemIndex} className="flex items-center justify-between">
                            <div className="space-y-1">
                              <Skeleton className="h-4 w-3/4" />
                              <Skeleton className="h-3 w-1/2" />
                            </div>
                            <Skeleton className="h-6 w-10 rounded-full" />
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (permissionCategories.length === 0 && !Object.keys(rolePermissions).length) ? (
                <div className="flex justify-center items-center h-64">
                  <p>No permissions available for this role.</p>
                </div>
              ) : (
                <>
                   {/* Select All/Unselect All Toggle */}
                   <Card className="p-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="selectAllPermissions">
                          {selectAllToggle ? "Unselect All Permissions" : "Select All Permissions"}
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          {selectAllToggle ? "Revoke all permissions for this role." : "Grant all permissions for this role."}
                        </p>
                      </div>
                      <Switch
                        id="selectAllPermissions"
                        checked={selectAllToggle}
                        onCheckedChange={handleToggleAllPermissions}
                        disabled={!canChangePermission || Number(roleId) === 1} // Disable for Role ID 1 (e.g., Super Admin)
                      />
                    </div>
                  </Card>

                  <div className="grid gap-6">
                    {permissionCategories.map((category) => (
                      <Card key={category.id} id={category.id} className="p-6 scroll-mt-6">
                        <h2 className="text-xl font-semibold mb-4">{category.title}</h2>
                        <div className="space-y-4">
                          {category.permissions.map((permission) => (
                            <div key={permission.id} className="flex items-center justify-between">
                              <div className="space-y-1">
                                <Label htmlFor={`permission-${permission.id}`}>
                                  {permission.Permissions.name.replace(/^can /i, '')}
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                  {permission.Permissions.description}
                                </p>
                              </div>
                              <Switch
                                id={`permission-${permission.id}`}
                                checked={permission.permission}
                                onCheckedChange={() => handlePermissionToggle(permission.id)}
                                disabled={!canChangePermission||Number(roleId) == 1}
                              />
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Add a Save button if you intend to save all changes at once */}
                  {/* <div className="flex justify-end mt-6">
                    <Button onClick={handleSave}>Save Changes</Button>
                  </div> */}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default RoleSettings;