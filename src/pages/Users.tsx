import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, CheckCircle, Circle, Loader2, MoreVertical, Search, Filter, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
// Removed useToast import as 'sonner' toast is used later
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
// Removed DialogOverlay as it's not strictly necessary for this design
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  getDepartment,
  getRoleExternalAndInternal,
  getRoles, // Not used in original, keeping just in case
  ListAllRegions,
  ListOfManager
} from "@/redux/slices/deparmentSlice";
import { getDistricts } from "@/redux/slices/regionSlice"; // Not used in original, keeping just in case
import {
  CreateUser,
  deleteUser,
  getUser,
  updateUserById,
  VerifyUserById
} from "@/redux/slices/userSlice";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { User } from "@/types/user";
import { useNavigate } from "react-router-dom";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu";
import AdminLayout from "@/layout/pages/AdminMainLayout";
  
// --- DATA TABLE COMPONENTS (Simulated using basic HTML/Tailwind) ---

// Simulated Table Component
// In a real application, you would replace this with a library component (e.g., from shadcn/ui or TanStack Table)
const DataTable = ({ children }: { children: React.ReactNode }) => (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm">
                {children}
            </table>
        </div>
    </div>
);

// Simulated Table Header Component
const DataTableHeader = ({ children }: { children: React.ReactNode }) => (
    <thead className="[&_tr]:border-b">
        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
            {children}
        </tr>
    </thead>
);

// Simulated Table Header Cell Component
const DataTableHead = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <th className={cn("h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0", className)}>
        {children}
    </th>
);

// Simulated Table Body Component
const DataTableBody = ({ children }: { children: React.ReactNode }) => (
    <tbody className="[&_tr:last-child]:border-0">
        {children}
    </tbody>
);

// Simulated Table Row Component
const DataTableRow = ({ children, onClick, isClickable }: { children: React.ReactNode, onClick?: () => void, isClickable?: boolean }) => (
    <tr 
        className={cn("border-b transition-colors data-[state=selected]:bg-muted", isClickable && "cursor-pointer hover:bg-muted/50")}
        onClick={isClickable ? onClick : undefined}
    >
        {children}
    </tr>
);

// Simulated Table Cell Component
const DataTableCell = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: (e: React.MouseEvent) => void }) => (
    <td onClick={onClick} className={cn("p-4 align-middle [&:has([role=checkbox])]:pr-0", className)}>
        {children}
    </td>
);


// --- EXISTING COMPONENTS (Modified/Repurposed for new UI) ---

type GroupedUsers = {
  [department: string]: User[];
};

// UserForm component remains entirely UNCHANGED
const UserForm = ({
  user,
  setIsCreateDialogOpen,
  setIsEditDialogOpen,
  getUserList,
  setEditingUser
}: {
  user?: User;
  setIsCreateDialogOpen?: (open: boolean) => void;
  setIsEditDialogOpen?: (open: boolean) => void;
  getUserList: () => void;
  setEditingUser?: (user: User | null) => void;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const departments = useAppSelector((state) => state.departments?.departments);
  const internal = useAppSelector((state) => state.roles.internalRoles);
  const external = useAppSelector((state) => state.roles.externalRoles);
  const Manager = useAppSelector((state) => state.roles.manager);
  const regionOptions = useAppSelector((state) => state.roles.regions);
  const[localLoading, setLocalLoading] = useState(false);
  // Form state
  const [formData, setFormData] = useState({
    firstname: user?.firstname || "",
    lastname: user?.lastname || "",
    department_id: user?.department_id?.toString() || "",
    role_id: user?.role_id?.toString() || "",
    email: user?.email || "",
    phone_number: user?.phone_number || "",
    purpose: user?.purpose || "",
    user_type: user?.user_type || "internal",
    zone_id: user?.zoneId?.toString() || "",
    manager: user?.manager?.toString() || "",
    district: user?.district || ""
  });


  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [type, setType] = useState<"internal" | "external">(
    (formData.user_type as "internal" | "external") || "internal"
  );
  const [showManager, setShowManager] = useState(false);
  const [showZone, setShowZone] = useState(false);
  const [roleId, setRoleId] = useState(user?.role_id || 0);
  const [selectedRegion, setSelectedRegion] = useState<string>("");

  // Validation state
  const [errors, setErrors] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone_number: "",
    user_type: "",
    role_id: "",
    department_id: "",
    zone_id: "",
  });

  const getdepartmentsList = () => {
    dispatch(getDepartment());
  };

  const getRole = (type: "internal" | "external") => {
    dispatch(getRoleExternalAndInternal(type));
  };

  const getListOfZone = () => {
    dispatch(ListAllRegions()).unwrap();
  };

  useEffect(() => {
    getdepartmentsList();
    getUserList();
    getListOfZone();
  }, []);

  useEffect(() => {
    getRole(type);
  }, [type]);

  // Initialize form data when user prop changes
  useEffect(() => {
    if (user) {
      setFormData({
        firstname: user.firstname || "",
        lastname: user.lastname || "",
        department_id: user.department_id?.toString() || "",
        role_id: user.role_id?.toString() || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
        purpose: user.purpose || "",
        user_type: user.user_type || "internal",
        zone_id: user.zoneId || "",
        manager: user.manager || "",
        district: user.district || ""
      });
      setType(user.user_type as "internal" | "external");
      setPreviewImage(user.profile_image || null);
      setRoleId(user.role_id || 0);
      setSelectedRegion(user.zoneId?.toString() || ""); // Set selected region for existing user
    }
  }, [user]);

  useEffect(() => {
    if (roleId > 0) {
      const roleData = (type === "internal" ? internal : external).find(
        (role) => role.id === roleId
      );
      if (roleData) {
        setShowManager(!!roleData.reports_to);
        setShowZone(roleData.access_control === "Zonal_level");
        if (roleData.reports_to) {
          dispatch(ListOfManager(roleId));
        }
      }
    } else {
      setShowManager(false);
      setShowZone(false);
    }
  }, [roleId, type, internal, external]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" })); // Clear error on change
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" })); // Clear error on change
    if (name === "role_id") {
      setRoleId(Number(value));
    }
  };

  const handleProfileImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const imageUrl = URL.createObjectURL(file);
      setPreviewImage(imageUrl);
    }
  };

  const validateForm = () => {
    let newErrors = {
      firstname: "",
      lastname: "",
      email: "",
      phone_number: "",
      user_type: "",
      role_id: "",
      department_id: "",
      zone_id: "",
    };
    let isValid = true;

    if (!formData.firstname.trim()) {
      newErrors.firstname = "First Name is required";
      isValid = false;
    }
    if (!formData.lastname.trim()) {
      newErrors.lastname = "Last Name is required";
      isValid = false;
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
      isValid = false;
    }
    if (!formData.phone_number.trim()) {
      newErrors.phone_number = "Contact Number is required";
      isValid = false;
    } else if (!/^\+91[0-9]{10}$/.test(formData.phone_number)) {
      newErrors.phone_number = "Phone number must start with +91 and be followed by 10 digits";
      isValid = false;
    }
    if (!formData.user_type) {
      newErrors.user_type = "User Type is required";
      isValid = false;
    }
    if (!formData.role_id) {
      newErrors.role_id = "Role is required";
      isValid = false;
    }
    if (type === "internal" && !formData.department_id) {
      newErrors.department_id = "Department is required for internal users";
      isValid = false;
    }

    const selectedRole = (type === "internal" ? internal : external).find(
      (role) => role.id === Number(formData.role_id)
    );

    if (selectedRole && selectedRole.access_control === "Zonal_level" && !selectedRegion) {
      newErrors.zone_id = "Region is required for Zonal level roles";
      isValid = false;
    }


    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    try {
      const formDataToSend = new FormData();
      const userData = {
        ...formData,
        department_id: formData.department_id ? Number(formData.department_id) : undefined,
        role_id: Number(formData.role_id),
        zoneId: selectedRegion ? Number(selectedRegion) : undefined,
        manager: formData.manager ? Number(formData.manager) : undefined,
      };

      formDataToSend.append("data", JSON.stringify(userData));
      if (profileImage) {
        formDataToSend.append("profile_pic", profileImage);
      }

      if (user) {
        setLocalLoading(true);
        // Update user logic
        await dispatch(
          updateUserById({
            user: formDataToSend,
            userid: user?.ID.toString()
          })
        ).unwrap();

        toast.success("User Updated Successfully");
        if (setIsEditDialogOpen) setIsEditDialogOpen(false);
        if (setEditingUser) setEditingUser(null);
      } else {
        setLocalLoading(true);
        // Create user logic
        await dispatch(CreateUser(formDataToSend)).unwrap();
        toast.success("User Created Successfully");
        if (setIsCreateDialogOpen) setIsCreateDialogOpen(false);
      }

      // Reset form and refresh user list
      setProfileImage(null);
      setPreviewImage(null);
      getUserList();
    } catch (error: any) {
      toast.error("Operation Failed", {
        description: error.error || "An unexpected error occurred."
      });
    }
    finally {
      setLocalLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstname">First Name<span className="text-red-600 ml-1">*</span></Label>
          <Input
            id="firstname"
            name="firstname"
            value={formData.firstname}
            onChange={handleInputChange}
            className={errors.firstname ? "border-red-500" : ""}
          />
          {errors.firstname && <p className="text-red-500 text-xs mt-1">{errors.firstname}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastname">Last Name<span className="text-red-600 ml-1">*</span></Label>
          <Input
            id="lastname"
            name="lastname"
            value={formData.lastname}
            onChange={handleInputChange}
            className={errors.lastname ? "border-red-500" : ""}
          />
          {errors.lastname && <p className="text-red-500 text-xs mt-1">{errors.lastname}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile_image">Profile Picture</Label>
        <Input
          id="profile_image"
          name="profile_image"
          type="file"
          accept="image/*"
          onChange={handleProfileImageChange}
        />
        {previewImage && (
          <div className="mt-2">
            <Avatar className="w-20 h-20">
              <AvatarImage src={previewImage} alt="Profile preview" />
              <AvatarFallback>
                {formData.firstname[0]}
                {formData.lastname[0]}
              </AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>User Type<span className="text-red-600 ml-1">*</span></Label>
        <div className="flex gap-4">
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              name="user_type"
              value="internal"
              checked={type === "internal"}
              onChange={(e) => {
                const value = e.target.value as "internal" | "external";
                setType(value);
                handleSelectChange("user_type", value);
                dispatch(getRoleExternalAndInternal(value));
              }}
              className="form-radio"
            />
            <span>Internal</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              name="user_type"
              value="external"
              checked={type === "external"}
              onChange={(e) => {
                const value = e.target.value as "internal" | "external";
                setType(value);
                handleSelectChange("user_type", value);
                dispatch(getRoleExternalAndInternal(value));
              }}
              className="form-radio"
            />
            <span>External</span>
          </label>
        </div>
        {errors.user_type && <p className="text-red-500 text-xs mt-1">{errors.user_type}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {type === "internal" && (
          <div className="space-y-2">
            <Label htmlFor="department_id">Department<span className="text-red-600 ml-1">*</span></Label>
            <Select
              name="department_id"
              value={formData.department_id}
              onValueChange={(value) =>
                handleSelectChange("department_id", value)
              }
            >
              <SelectTrigger className={errors.department_id ? "border-red-500" : ""}>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments?.map((dept) => (
                  <SelectItem key={dept?.id} value={dept?.id.toString()}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department_id && <p className="text-red-500 text-xs mt-1">{errors.department_id}</p>}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="role_id">Role<span className="text-red-600 ml-1">*</span></Label>
          <Select
            name="role_id"
            value={formData.role_id}
            onValueChange={(value) => handleSelectChange("role_id", value)}
          >
            <SelectTrigger className={errors.role_id ? "border-red-500" : ""}>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {(type === "internal" ? internal : external)?.map((role) => (
                <SelectItem key={role.id} value={role.id.toString()}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.role_id && <p className="text-red-500 text-xs mt-1">{errors.role_id}</p>}

          {showManager && (
            <div className="space-y-2">
              <Label htmlFor="manager">Reports To</Label>
              <Select
                name="manager"
                value={formData.manager.toString()}
                onValueChange={(value) => handleSelectChange("manager", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select manager" />
                </SelectTrigger>
                <SelectContent>
                  {Manager?.map((manager) => (
                    <SelectItem
                      key={manager.ID}
                      value={manager?.ID?.toString()}
                    >
                      {manager.firstname} {manager.lastname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showZone && (
            <div className="space-y-2">
              <Label htmlFor="zone_id">Region<span className="text-red-600 ml-1">*</span></Label>
              <Select
                name="zone_id"
                value={selectedRegion?.toString() ?? ""}
                onValueChange={(value) => {
                  setSelectedRegion(value);
                  setErrors((prev) => ({ ...prev, zone_id: "" })); // Clear error on change
                }}
              >
                <SelectTrigger className={errors.zone_id ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select Region" />
                </SelectTrigger>
                <SelectContent>
                  {regionOptions?.map((region) => (
                    <SelectItem
                      key={region?.regionID}
                      value={region?.regionID?.toString()}
                    >
                      {region.regionName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.zone_id && <p className="text-red-500 text-xs mt-1">{errors.zone_id}</p>}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email<span className="text-red-600 ml-1">*</span></Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange}
          className={errors.email ? "border-red-500" : ""}
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone_number">Contact Number<span className="text-red-600 ml-1">*</span></Label>
        <Input
          id="phone_number"
          name="phone_number"
          value={formData.phone_number}
          onChange={handleInputChange}
          placeholder="+91XXXXXXXXXX"
          className={errors.phone_number ? "border-red-500" : ""}
        />
        {errors.phone_number && <p className="text-red-500 text-xs mt-1">{errors.phone_number}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="purpose">Purpose</Label>
        <Textarea
          name="purpose"
          id="purpose"
          placeholder="Describe Purpose"
          value={formData.purpose}
          onChange={handleInputChange}
        />
      </div>

      <Button type="submit" className="w-full" disabled={localLoading}>
        {user ? (!localLoading?"Update User":<span className="flex items-center gap-1">Updating <span className="animate-spin"><Loader2/></span></span>) : (!localLoading?"Create User":<span className="flex items-center gap-1">Creating <span className="animate-spin"><Loader2/></span></span>)}
      </Button>
    </form>
  );
};

// UserDetailsSheet component - Replaces the original UserCard's detailed display
const UserDetailsSheet = ({ 
    user, 
    apiBaseUrl, 
    canApprove, 
    getUserList 
}: {
    user: User | null;
    apiBaseUrl: string;
    canApprove: boolean;
    getUserList: () => void;
}) => {
    const dispatch = useDispatch<AppDispatch>();

    if (!user) return null;

    const handleVerify = async () => {
        try {
            await dispatch(VerifyUserById(user?.ID?.toString()));
            toast.success("User verified successfully!");
            getUserList();
        } catch (error) {
            console.error("Failed to verify user:", error);
            toast.error("Failed to verify user.");
        }
    };

    const isVerified = user?.is_admin_verified || user?.user_type === "internal";

    return (
        <div className="space-y-6 p-4">
            <div className="flex flex-col items-center space-y-4 border-b pb-4">
                <Avatar className="h-24 w-24 border-4 border-primary/10 ring-4 ring-primary/10">
                    <AvatarImage
                        src={`${apiBaseUrl}/files/${user.profile_image}`}
                        alt={`${user.firstname} ${user.lastname}`}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary text-3xl font-semibold">
                        {user.firstname[0]}
                        {user.lastname[0]}
                    </AvatarFallback>
                </Avatar>
                <div className="text-center">
                    <h3 className="font-bold text-2xl text-foreground">
                        {user.firstname} {user.lastname}
                    </h3>
                    <p className="text-md text-muted-foreground">{user?.role?.name}</p>
                    <span className={cn("text-xs font-medium mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full",
                        isVerified ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                    )}>
                        {isVerified ? <CheckCircle size={12} /> : <Circle size={12} />}
                        {isVerified ? "Verified" : "Unverified"}
                    </span>
                </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-lg font-semibold text-primary/90 border-b pb-2">Contact & Role</h4>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <dt className="font-medium text-muted-foreground">Email</dt>
                    <dd className="text-foreground truncate">{user.email}</dd>
                    
                    <dt className="font-medium text-muted-foreground">Contact Number</dt>
                    <dd className="text-foreground">{user.phone_number || "N/A"}</dd>

                    <dt className="font-medium text-muted-foreground">User Type</dt>
                    <dd className="text-foreground capitalize">{user.user_type}</dd>
                    
                    {user.user_type === "internal" && (
                        <>
                            <dt className="font-medium text-muted-foreground">Department</dt>
                            <dd className="text-foreground">{user?.department?.name || "N/A"}</dd>
                        </>
                    )}
                </dl>
            </div>

            {user.purpose && (
                <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-primary/90 border-b pb-2">Purpose</h4>
                    <p className="text-sm text-foreground/80 italic bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                        {user.purpose}
                    </p>
                </div>
            )}

            {canApprove && !isVerified && user?.user_type === "external" && (
                <Button 
                    onClick={handleVerify} 
                    className="w-full highlight-button mt-6"
                >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Verify User
                </Button>
            )}
        </div>
    );
}


// --- Main Users Component (Redesigned) ---

export default function Users() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailsSheetOpen, setIsDetailsSheetOpen] = useState(false); // New state for details sheet
  const navigate = useNavigate();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null); // New state for viewing details
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const permissions = useAppSelector((state) => state.permission?.permissions);
  const canCreate = permissions["User Management"]?.find((permission) => permission?.Permissions.name === "can create user")?.permission
  const canEdit = permissions["User Management"]?.find((permission) => permission?.Permissions.name === "can edit user")?.permission
  const canApprove = permissions["User Management"]?.find((permission) => permission?.Permissions.name === "can approve user")?.permission
  const canDelete = permissions["User Management"]?.find((permission) => permission?.Permissions.name === "can delete user")?.permission
  const canAccess = permissions["User Management"]?.find((permission) => permission?.Permissions.name === "can access users")?.permission
  
  const [adminUser, setAdminUser] = useState<User | null>(null); // State for the admin user
  const [type, setType] = useState<"internal" | "external" | null>(null); // Keeping this for the form logic
  const [userToDelete, setUserToDelete] = useState<Number | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const departments = useAppSelector((state) => state.departments?.departments);
  const UserList = useAppSelector((state) => state.user?.user);
  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;

  const [isLoading, setIsLoading] = useState(true); // New loading state

  useEffect(()=>{
    if(!canAccess) {
      toast.error("You do not have permission to access this page.");
      navigate("/")// Redirect to home or another page
    }
  },[canAccess])

  const getUserList = async () => {
    setIsLoading(true); // Set loading to true before fetching
    try {
      const response = await dispatch(getUser()).unwrap();
      const adminUserData = response?.message?.users.find((user: User) => user.ID === 1); // Assuming admin user has ID 1
      setAdminUser(adminUserData);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users.");
    } finally {
      setIsLoading(false); // Set loading to false after fetch (success or error)
    }
  };

  useEffect(() => {
    setType(editingUser?.user_type);
  }, [editingUser]);

  useEffect(() => {
    getUserList();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    try{
    await dispatch(deleteUser(userId)).unwrap();
    toast.success("User deleted successfully");
    getUserList();
    } catch (error: any) {
      toast.error("Failed to delete user", {
        description: error.error || "An unexpected error occurred."
      });
    }
  };

  // Combining filtered list, grouping is no longer needed for the table view
  const filteredUsers = useMemo(() => {
    let list = UserList?.filter(user => user.ID !== 1) || [];

    // Apply Department/External Filter
    if (departmentFilter !== "all") {
        list = list.filter(user => 
            departmentFilter === "External" 
                ? !user.department_id 
                : user.department_id?.toString() === departmentFilter
        );
    }

    // Apply Internal/External Type Filter
    if (typeFilter !== "all") {
        list = list.filter(user => user.user_type === typeFilter);
    }

    // Apply Search Term
    if (searchTerm.trim()) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      list = list.filter(user => 
        user.firstname.toLowerCase().includes(lowerCaseSearch) ||
        user.lastname.toLowerCase().includes(lowerCaseSearch) ||
        user.email.toLowerCase().includes(lowerCaseSearch) ||
        user.role?.name.toLowerCase().includes(lowerCaseSearch) ||
        user.department?.name.toLowerCase().includes(lowerCaseSearch)
      );
    }

    return list;
  }, [UserList, searchTerm, departmentFilter, typeFilter]);

  const allDepartments = departments?.map(dept => ({
    id: dept.id.toString(),
    name: dept.name,
  })) || [];

  return (
  <AdminLayout>
          <main className="flex-1 md:p-8 mt-8 md:mt-0">
            <div className="container mx-auto !p-2">
              
              {/* --- HEADER & ACTIONS --- */}
              <div className="flex justify-between items-center mb-6">
           <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">
                  User Management
                </h1>
                {canCreate && <Button
                  onClick={() => {
                    setEditingUser(null);
                    setIsCreateDialogOpen(true);
                  }}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground transition-colors shadow-lg shadow-primary/30"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New User
                </Button>}
              </div>

              {/* --- FILTERS & SEARCH BAR --- */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, email, or role..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 h-10 border-gray-300 dark:border-gray-700 focus-visible:ring-primary"
                    />
                </div>
                
                {/* Department Filter */}
                <Select
                    value={departmentFilter}
                    onValueChange={setDepartmentFilter}
                >
                    <SelectTrigger className="w-[180px] h-10 border-gray-300 dark:border-gray-700 focus-visible:ring-primary">
                        <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder="Filter Department" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        <SelectItem value="External">External Users</SelectItem>
                        {allDepartments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* User Type Filter */}
                <Select
                    value={typeFilter}
                    onValueChange={setTypeFilter}
                >
                    <SelectTrigger className="w-[150px] h-10 border-gray-300 dark:border-gray-700 focus-visible:ring-primary">
                        <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder="Filter Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="internal">Internal</SelectItem>
                        <SelectItem value="external">External</SelectItem>
                    </SelectContent>
                </Select>

              </div>
              
              {/* --- ADMIN USER CARD (Retained for special visibility) --- */}
              {adminUser && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mb-6 p-4 border border-blue-400/50 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Avatar className="h-10 w-10 border-2 border-blue-500">
                                <AvatarImage
                                  src={`${apiBaseUrl}/files/${adminUser.profile_image}`}
                                  alt={`${adminUser.firstname} ${adminUser.lastname}`}
                                />
                                <AvatarFallback className="bg-blue-500/10 text-blue-600 font-semibold">
                                  {adminUser.firstname[0]}{adminUser.lastname[0]}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-bold text-blue-700 dark:text-blue-300">
                                    {adminUser.firstname} {adminUser.lastname} (Admin)
                                </p>
                                <p className="text-sm text-blue-500 dark:text-blue-400">{adminUser?.role?.name}</p>
                            </div>
                        </div>
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-300">System Administrator</span>
                    </div>
                  </motion.div>
              )}


              {/* --- USER DATA TABLE --- */}
              <div className="space-y-4">
                {isLoading ? (
                  // Simple Loading State for the table
                  <div className="w-full h-40 flex items-center justify-center border rounded-lg bg-white dark:bg-gray-800">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-primary">Loading Users...</span>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <p className="text-center text-muted-foreground p-8 border rounded-lg bg-white dark:bg-gray-800">
                    {UserList?.length === 0 ? "No users found in the system." : "No users match your current filters."}
                  </p>
                ) : (
                  <DataTable>
                    <DataTableHeader>
                        <DataTableHead>User</DataTableHead>
                        <DataTableHead>Role</DataTableHead>
                        <DataTableHead className="hidden md:table-cell">Department</DataTableHead>
                        <DataTableHead className="hidden sm:table-cell">Type</DataTableHead>
                        <DataTableHead className="text-center">Status</DataTableHead>
                        <DataTableHead className="w-[50px]">Actions</DataTableHead>
                    </DataTableHeader>
                    <DataTableBody>
                        {filteredUsers.map((user) => (
                            <DataTableRow key={user.ID} isClickable onClick={() => {
                                setSelectedUser(user);
                                setIsDetailsSheetOpen(true);
                            }}>
                                <DataTableCell className="font-medium flex items-center space-x-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage
                                          src={`${apiBaseUrl}/files/${user.profile_image}`}
                                          alt={`${user.firstname} ${user.lastname}`}
                                        />
                                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                          {user.firstname[0]}{user.lastname[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-semibold">{user.firstname} {user.lastname}</div>
                                        <div className="text-xs text-muted-foreground">{user.email}</div>
                                    </div>
                                </DataTableCell>
                                <DataTableCell className="text-muted-foreground">
                                    {user?.role?.name}
                                </DataTableCell>
                                <DataTableCell className="hidden md:table-cell text-muted-foreground">
                                    {user?.department?.name || "External"}
                                </DataTableCell>
                                <DataTableCell className="hidden sm:table-cell">
                                    <span className={cn(
                                        "px-2 py-1 text-xs font-medium rounded-full capitalize",
                                        user.user_type === 'internal' 
                                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300' 
                                            : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300'
                                    )}>
                                        {user.user_type}
                                    </span>
                                </DataTableCell>
                                <DataTableCell className="text-center">
                                    {(user?.is_admin_verified || user?.user_type === "internal") ? (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <CheckCircle size={16} className="text-green-600 mx-auto" />
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Verified</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ) : (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Circle size={16} className="text-yellow-500 mx-auto fill-yellow-500/20" />
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Pending Verification</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}
                                </DataTableCell>
                                {/* FIX: Add onClick={(e) => e.stopPropagation()} to the DataTableCell to prevent clicks from bubbling to the row. */}
                                <DataTableCell onClick={(e) => e.stopPropagation()} className="w-10"> 
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            {/* Clicking 'View Details' should open the sheet, no need to stop prop for the row, as the sheet is a separate component */}
                                            <DropdownMenuItem onClick={() => {
                                                setSelectedUser(user);
                                                setIsDetailsSheetOpen(true);
                                            }}>
                                                <Eye className="mr-2 h-4 w-4" /> View Details
                                            </DropdownMenuItem>
                                            {canEdit && <DropdownMenuItem onClick={(e) => { // ADDED e.stopPropagation() for robustness
                                                e.stopPropagation(); 
                                                setEditingUser(user);
                                                setIsEditDialogOpen(true);
                                            }}>
                                                <Pencil className="mr-2 h-4 w-4" /> Edit User
                                            </DropdownMenuItem>}
                                            {canApprove && !user?.is_admin_verified && user?.user_type === "external" && (
                                                <DropdownMenuItem onClick={async (e) => { // ADDED e.stopPropagation()
                                                    e.stopPropagation(); 
                                                    try {
                                                        await dispatch(VerifyUserById(user?.ID?.toString()));
                                                        toast.success("User verified successfully");
                                                        getUserList();
                                                    } catch (error) {
                                                        console.error(error);
                                                        toast.error("Failed to verify user.");
                                                    }
                                                }}>
                                                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" /> Verify User
                                                </DropdownMenuItem>
                                            )}
                                            {canDelete && (
                                                <>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem 
                                                        onClick={(e) => { // ADDED e.stopPropagation()
                                                            e.stopPropagation(); 
                                                            setUserToDelete(user.ID)
                                                        }} 
                                                        className="text-red-600 focus:text-red-700"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete User
                                                    </DropdownMenuItem>
                                                </>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </DataTableCell>
                            </DataTableRow>
                        ))}
                    </DataTableBody>
                  </DataTable>
                )}
              </div>
            </div>
          </main>
          
          {/* Create User Sheet (Dialog for forms) */}
          <Sheet
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <SheetContent className="sm:max-w-[500px] overflow-y-auto max-h-screen">
              <SheetHeader>
                <SheetTitle className="text-2xl font-bold">Create New User</SheetTitle>
              </SheetHeader>
              <div className="pt-6">
                <UserForm
                    setIsCreateDialogOpen={setIsCreateDialogOpen}
                    getUserList={getUserList}
                />
              </div>
            </SheetContent>
          </Sheet>

          {/* Edit User Sheet (Dialog for forms) */}
          <Sheet open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <SheetContent className="sm:max-w-[500px] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="text-2xl font-bold">Edit User</SheetTitle>
              </SheetHeader>
              <div className="pt-6">
                <UserForm
                    user={editingUser}
                    setIsEditDialogOpen={setIsEditDialogOpen}
                    getUserList={getUserList}
                    setEditingUser={setEditingUser}
                />
              </div>
            </SheetContent>
          </Sheet>
          
          {/* User Details Sheet (New component for viewing details) */}
          <Sheet open={isDetailsSheetOpen} onOpenChange={setIsDetailsSheetOpen}>
            <SheetContent className="sm:max-w-[400px] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="text-2xl font-bold">User Details</SheetTitle>
              </SheetHeader>
              <div className="pt-6">
                <UserDetailsSheet
                    user={selectedUser}
                    apiBaseUrl={apiBaseUrl}
                    canApprove={canApprove}
                    getUserList={getUserList}
                />
              </div>
            </SheetContent>
          </Sheet>


          {/* Delete User Confirmation Dialog (global) */}
          <AlertDialog
            open={userToDelete !== null}
            onOpenChange={(open) => !open && setUserToDelete(null)}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you absolutely sure?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete{" "}
                  <span className="font-semibold text-foreground">
                      {UserList?.find(u => u.ID === userToDelete)?.firstname}{" "}
                      {UserList?.find(u => u.ID === userToDelete)?.lastname}
                  </span>'s
                  account and all associated data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  onClick={() => {
                    if (userToDelete) {
                      handleDeleteUser(userToDelete.toString());
                      setUserToDelete(null);
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
       </AdminLayout>
  );
}