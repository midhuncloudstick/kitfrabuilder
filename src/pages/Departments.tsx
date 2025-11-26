import { useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Plus, Building2, Layers, Users } from "lucide-react"; // Changed icon for Roles
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { Role } from "@/types/role";
import { Department } from "@/types/department";
import RoleHierarchyVisual from "@/components/RoleHierarchyVisual";
import DepartmentsList from "@/components/departments/DepartmentsList";
import RolesList from "@/components/departments/RolesList";
import CreateDepartmentDialog from "@/components/departments/CreateDepartmentDialog";
import CreateRoleDialog from "@/components/departments/CreateRoleDialog";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { CreateDepartment, CreateRoles, deleteDepartmentById, deleteRoleById, getDepartment, getRoles } from "@/redux/slices/deparmentSlice";
import { useAppSelector } from "@/redux/hooks"
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"; // Ensuring all Card sub-components are available
import AdminLayout from "@/layout/pages/AdminMainLayout";

// --- Reused and Simplified Skeleton Components for Minimal Aesthetic ---

// Skeleton component for the Role Hierarchy Visual (Matches the layered design)
const RoleHierarchyVisualSkeleton = () => (
  <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-inner animate-pulse min-h-[300px] border border-gray-200 dark:border-gray-700">
    <div className="w-[280px] h-12 bg-primary/20 dark:bg-primary/30 rounded-md mb-4"></div>
    <div className="w-0.5 h-6 bg-gray-300 dark:bg-gray-700"></div>
    <div className="flex justify-center w-full mt-4 gap-8">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex flex-col items-center">
            <div className="h-6 w-0.5 bg-gray-300 dark:bg-gray-700 mb-2"></div>
            <div className="w-[180px] h-10 bg-gray-200 dark:bg-gray-700 rounded-md shadow-sm"></div>
        </div>
      ))}
    </div>
    <p className="mt-8 text-gray-500 text-sm font-medium">Loading Organization Blueprint...</p>
  </div>
);


// Skeleton component for a single list item (clean card look)
const ListItemSkeleton = () => (
  <div className="bg-white dark:bg-gray-700 p-4 flex items-center justify-between rounded-lg shadow-sm border border-gray-100 dark:border-gray-600 animate-pulse">
    <div className="flex items-center gap-4">
      <div className="h-10 w-10 bg-gray-200 dark:bg-gray-600 rounded-lg"></div> {/* Placeholder Icon */}
      <div className="flex flex-col gap-2">
        <div className="h-4 bg-gray-300 rounded w-32"></div> {/* Name */}
        <div className="h-3 bg-gray-200 rounded w-48"></div> {/* Detail */}
      </div>
    </div>
    <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded-full"></div> {/* Action Button */}
  </div>
);

// Skeleton component for the Departments/Roles Lists (single column list)
const ListSectionSkeleton = () => (
  <div className="flex flex-col gap-4"> {/* Vertical list for better use of column space */}
    {[...Array(4)].map((_, i) => ( // Show 4 skeleton items
      <ListItemSkeleton key={i} />
    ))}
  </div>
);


const Departments = () => {
  const dispatch = useDispatch<AppDispatch>();

  const departmentsData = useAppSelector(state => state.departments.departments);
  const roleData = useAppSelector(state => state.departments.roles);

  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [uploadFile, setUploadFile] = useState(null);

  const [isDepartmentDialogOpen, setIsDepartmentDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
    const permissions = useAppSelector((state)=>state.permission?.permissions)
  const canAccessRole = permissions["Role Management"]?.find((permission) => permission?.Permissions.name === "can access roles")?.permission
  const canCreateRole = permissions["Role Management"]?.find((permission) => permission?.Permissions.name === "can create role")?.permission
  const canEditRole = permissions["Role Management"]?.find((permission) => permission?.Permissions.name === "can edit roles")?.permission

  useEffect(() => {
    const fetchDepartments = async () => {
      setLoadingDepartments(true);
      try {
        await dispatch(getDepartment()).unwrap();
      } catch (error) {
        console.error("Failed to fetch departments:", error);
      } finally {
        setLoadingDepartments(false);
      }
    };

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

    fetchDepartments();
    fetchRoles();
  }, [dispatch]);


  const handleCreateDepartment = async (newDepartment) => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(newDepartment));

    if (uploadFile) {
      formData.append("image", uploadFile);
    }

    try {
      await dispatch(CreateDepartment(formData)).unwrap();
      await dispatch(getDepartment()).unwrap();
      setIsDepartmentDialogOpen(false);
      toast.success("Department created successfully");
    } catch (error) {
      console.error("Create Department Error:", error);
      let errorMessage = "Failed to create department";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
      toast.error(errorMessage);
    }
  };

  const handleCreateRole = async (newRole) => {
    if (!newRole || !newRole?.name || !newRole?.type || !newRole?.access_control) {
      toast.error("Please fill in all required fields");
      return;
    }

    const payload = {
      userId: newRole.userId,
      role: {
        name: newRole.name,
        description: newRole.description,
        type: newRole.type,
        access_control: newRole.access_control
      },
    };

    try {
      await dispatch(CreateRoles(payload)).unwrap();
      await dispatch(getRoles()).unwrap();
      setIsRoleDialogOpen(false);
      toast.success("Role created successfully");
    } catch (err) {
      console.error("Error creating role:", err);
      let errorMessage = "Failed to create role";
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (typeof err === "string") {
        errorMessage = err;
      }
      toast.error(errorMessage);
    }
  };

  const handleDeleteDepartment = async (id: number) => {
    try {
      await dispatch(deleteDepartmentById(id)).unwrap();
      await dispatch(getDepartment()).unwrap();
      toast.success("Department deleted successfully");
    } catch (error: any) {
      toast.error(error?.error || "Failed to delete department");
      console.error("Delete department failed:", error);
    }
  };

  const handleDeleteRole = async (id: number) => {
    try {
      await dispatch(deleteRoleById(id)).unwrap();
      await dispatch(getRoles()).unwrap();
      toast.success("Role deleted successfully");
    } catch (error: any) {
      let errorMessage = "Failed to delete role";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
      toast.error(errorMessage);
      console.error("Delete role failed:", error);
    }
  };

  const handleRoleReorder = () => {
    dispatch(getRoles());
    toast.success("Role hierarchy updated");
  };

  return (
    <AdminLayout>
          <main className="flex-1 p-6 sm:p-10 overflow-y-auto "> {/* Soft background for main content */}
            
            {/* Page Header */}
            <div className="mb-10 pb-4 border-b border-gray-200 dark:border-gray-800">
           <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">
                Organization Management
              </h1>
            <p className="text-sm text-muted-foreground mt-1">
                Manage all teams, roles, and the organizational hierarchy.
              </p>
            </div>

            {/* Role Hierarchy Visual (Kept in its own prominent section) */}
            <div className="mb-12 hidden lg:block border rounded-2xl p-6 bg-white dark:bg-gray-800 shadow-xl">
              <h2 className="flex items-center text-xl font-semibold mb-6 text-gray-800 dark:text-white">
                <Layers className="w-5 h-5 mr-3 text-primary" /> Role Hierarchy Blueprint
              </h2>
              <div className="w-full overflow-x-auto">
                {loadingRoles ? (
                  <RoleHierarchyVisualSkeleton />
                ) : (
                  // NOTE: This component is assumed to be the enhanced Layered Top-Down design
                  <RoleHierarchyVisual roles={roleData} onReorder={handleRoleReorder} />
                )}
              </div>
            </div>

            {/* --- NEW: Two-Column Management Cards --- */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">

              {/* 1. Departments Card */}
              <Card className="shadow-2xl border border-gray-100 dark:border-gray-800">
                <CardHeader className="flex flex-row items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
                  <CardTitle className="flex items-center text-xl font-bold">
                    <Building2 className="w-5 h-5 mr-3 text-primary" /> Departments
                  </CardTitle>
                  {permissions['Department Management']?.find((permission)=>permission?.Permissions?.name=="can create department")?.permission && (
                    <Button
                      className="bg-primary hover:bg-primary/90 text-white font-semibold h-9 px-4 rounded-full transition-colors shadow-md"
                      onClick={() => setIsDepartmentDialogOpen(true)}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="p-6">
                  {loadingDepartments ? (
                    <ListSectionSkeleton />
                  ) : (
                    <DepartmentsList
                      departments={departmentsData}
                      onDeleteDepartment={handleDeleteDepartment}
                    />
                  )}
                </CardContent>
              </Card>

              {/* 2. Roles Card */}
              {canAccessRole && (
                <Card className="shadow-2xl border border-gray-100 dark:border-gray-800">
                  <CardHeader className="flex flex-row items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
                    <CardTitle className="flex items-center text-xl font-bold">
                      <Users className="w-5 h-5 mr-3 text-secondary" /> Roles
                    </CardTitle>
                    {canCreateRole && (
                      <Button
                        className="bg-secondary hover:bg-secondary/90 text-white font-semibold h-9 px-4 rounded-full transition-colors shadow-md" // Different color for roles button
                        onClick={() => setIsRoleDialogOpen(true)}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="p-6">
                    {loadingRoles ? (
                      <ListSectionSkeleton />
                    ) : (
                      <RolesList
                        roles={roleData}
                        onDeleteRole={handleDeleteRole}
                      />
                    )}
                  </CardContent>
                </Card>
              )}
            </section>


            <CreateDepartmentDialog
              open={isDepartmentDialogOpen}
              onOpenChange={setIsDepartmentDialogOpen}
              onSubmit={handleCreateDepartment}
              setUploadFile={setUploadFile}
              uploadFile={uploadFile}
            />

            <CreateRoleDialog
              open={isRoleDialogOpen}
              onOpenChange={setIsRoleDialogOpen}
              onSubmit={handleCreateRole}
            />
          </main>
        </AdminLayout>
  );
};

export default Departments;