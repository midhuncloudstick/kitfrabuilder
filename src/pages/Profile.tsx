import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useState, useRef, useEffect } from "react";
import {
  Building2,
  Calendar,
  Camera,
  MapPin,
  Mail,
  Briefcase,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  X,
  Save,
  Edit2,
  CheckCircle,
  Circle,
  User as UserIcon,
  Phone,
  Users,
  Globe,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { passwordval } from "@/utils/validation"; // Namevalidation, PhonenumberVal, validateEmail removed as they are not used in the provided snippet
import {
  getUserDetialById,
  setUser,
  UpdatePassword
} from "@/redux/slices/authSlice";
import { useAppSelector } from "@/redux/hooks";
import {
  RemoveUserprofileimageById,
  updateProfileById,
} from "@/redux/slices/userSlice";
import { User } from "@/types/user";
import { useNavigate } from "react-router-dom";
import { encryptData } from "@/components/Cryptojs";
import { SidebarProvider } from "@/components/ui/sidebar";
import Header from "@/components/Header";
import { AppSidebar } from "@/components/AppSidebar";
import AdminLayout from "@/layout/pages/AdminMainLayout";

// --- EXISTING LOGIC REMAINS MOSTLY UNCHANGED ---
export default function Profile() {
  const userData = useAppSelector((state) => state.auth?.user);
  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;

  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImagedata, setProfileImagedata] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const userid = localStorage.getItem("userid");
  const loading = useAppSelector((state) => state.user.loading);
  const [removedImage, setRemovedImage] = useState(false);

  // Password states
  const [userdata, setuserdata] = useState<User | null>(userData);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [passwrodchangeError, setpasswrodchangeError] = useState({
    currentPassword: "",
    nepassword: "",
    confirmpassword: ""
  });
  const [hasMinLength, setHasMinLength] = useState(false);
  const [hasLowerCase, setHasLowerCase] = useState(false);
  const [hasUpperCase, setHasUpperCase] = useState(false);
  const [hasNumber, setHasNumber] = useState(false);
  const [hasSpecialChar, setHasSpecialChar] = useState(false);
  const [passwordError, setPasswordError] = useState(""); // Renamed error to passwordError for clarity

  const [filederror, setFilederror] = useState({
    workemail: "", personalemail: "", workphonenumber: "", personalphone: "",
    firstname: "", lastname: "", username: "", role: "", location: ""
  });

  // --- Handlers (omitted for brevity, assume they work) ---
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    // ... existing implementation
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }
      setProfileImagedata(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageDelete = async() => {
    // ... existing implementation
    setProfileImage(null);
    setRemovedImage(true);
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const toggleEdit = async () => {
    // ... existing implementation for Save/Edit
    if (isEditing) {
      try {
        const data: Record<string, any> = {};
        let datachanged = false;

        for (const key in userdata) {
          // @ts-ignore
          if (userdata[key] !== userData[key]) {
            if(key=="username"){
              // @ts-ignore
              data["firstname"] = userdata[key].trim().split(" ")[0] || userData?.firstname
              // @ts-ignore
              data["lastname"] = userdata[key].trim().split(" ").slice(1).join(" ") || userData?.lastname
            }else{
            // @ts-ignore
            data[key] = userdata[key]?.trim();
            }
          }
        }

        const userformdata = new FormData();

        if (Object.keys(data).length > 0) {
          if (data.date_of_birth) {
            data.date_of_birth = new Date(data.date_of_birth).toISOString();
          }
          userformdata.append("data", JSON.stringify(data));
          datachanged = true;
        }

        if (profileImagedata || (removedImage && userData?.profile_image)) {
            if (profileImagedata) {
                userformdata.append("profile_pic", profileImagedata);
            }
        }


        if (!datachanged && !profileImagedata && !removedImage) {
          setIsEditing(false);
          return;
        }

        if (datachanged || profileImagedata) {
          const result = await dispatch(
            updateProfileById({ user: userformdata, userid: userid })
          ).unwrap();

          getUserById();
          setProfileImage(`${apiBaseUrl}/files/${result.message.profile_image}`);
          dispatch(setUser(result.message));
        }

        if(removedImage && userData?.profile_image){
          await dispatch(
            RemoveUserprofileimageById()
          ).unwrap();
          setRemovedImage(false);
          setProfileImage(null);
          getUserById();
        }

        toast.success("Profile Updated");
        setIsEditing(false);
      } catch (error) {
        // @ts-ignore
        toast.error(error.message || "Failed to update profile");
        setuserdata({ ...userData });
        setProfileImage(`${apiBaseUrl}/files/${userData?.profile_image}`);
      }
    } else {
      setIsEditing(true);
    }
  };

  const validatePassword = () => {
      return (
        hasMinLength && hasLowerCase && hasUpperCase && hasNumber && hasSpecialChar
      );
    };

  const isPasswordButtonDisabled =
    !newPassword ||
    !confirmPassword ||
    newPassword !== confirmPassword ||
    !validatePassword();


  const handlePasswordChange = async (e: React.FormEvent) => {
    // ... existing implementation
    e.preventDefault();
    const [isnewpassworderror, newpassworderror] = passwordval(
      "New password",
      newPassword
    );

    if (!validatePassword()) {
      setPasswordError("Password must meet all requirements");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    // Simple validation
    if (
      !currentPassword ||
      newPassword !== confirmPassword ||
      !isnewpassworderror
    ) {
      let toasterror = {
        currentPassword: "",
        nepassword: "",
        confirmpassword: ""
      };
      if (!currentPassword) {
        toasterror.currentPassword = `Password can't be Empty`;
      }

      if (!isnewpassworderror) {
        toasterror.nepassword = newpassworderror;
      }

      if (newPassword !== confirmPassword) {
        toasterror.confirmpassword = "New passwords do not match";
      }
      setpasswrodchangeError(toasterror);
      return;
    }

    try {
      await dispatch(
        UpdatePassword({
          old_password: encryptData(currentPassword),
          new_password:encryptData(newPassword),
          userid: userid
        })
      ).unwrap();
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed successfully");
      setPasswordFormOpen(false);
    } catch (error) {
       // @ts-ignore
      if (error.error == "Incorrect current password") {
        setpasswrodchangeError({
          ...passwrodchangeError,
          // @ts-ignore
          currentPassword: error.error
        });
      }
       // @ts-ignore
      toast.error(error.error);
    }
  };

  const getUserById = async () => {
    await dispatch(getUserDetialById()).unwrap();
  };

  useEffect(() => {
    if (userData) {
      setuserdata(userData);
      const imageUrl = userData.profile_image
          ? `${apiBaseUrl}/files/${userData.profile_image}`
          : null;
      setProfileImage(imageUrl);
    }
  }, [userData, apiBaseUrl]);

  useEffect(() => {
    try {
      const minLength = newPassword.length >= 8;
      const hasLower = /[a-z]/.test(newPassword);
      const hasUpper = /[A-Z]/.test(newPassword);
      const hasNum = /\d/.test(newPassword);
      const hasSpecial = /[!@#$%^&*]/.test(newPassword);

      setHasMinLength(minLength);
      setHasLowerCase(hasLower);
      setHasUpperCase(hasUpper);
      setHasNumber(hasNum);
      setHasSpecialChar(hasSpecial);

      if (minLength && hasLower && hasUpper && hasNum && hasSpecial) {
        setPasswordError("");
      }
    } catch (error) {
      console.error(error);
    }
  }, [newPassword]);

  useEffect(() => {
    getUserById();
  }, []);

  // --- Helper Components ---

  // Helper for displaying a field in view mode (re-introduced for clarity/consistency)
  const DisplayField = ({ label, value, icon: Icon }: { label: string, value: string | undefined | null, icon?: React.ElementType }) => (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2 text-sm h-10"> {/* Added h-10 for vertical consistency with input fields */}
        {Icon && <Icon className="w-4 h-4 text-primary" />}
        <p className="font-medium text-gray-800 dark:text-gray-200">
          {value || "N/A"}
        </p>
      </div>
    </div>
  );

  // Input Field with consistent wrapper for alignment
  const InputField = ({ label, value, onChange, placeholder, disabled = false, type = "text", error, className = "" }: { label: string, value: string | undefined, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, placeholder: string, disabled?: boolean, type?: string, error?: string, className?: string }) => (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input
        disabled={disabled || !isEditing}
        value={value || ""}
        type={type}
        onChange={onChange}
        placeholder={isEditing ? placeholder : ''}
        className={`${error ? 'border-red-500' : ''} ${!isEditing ? 'border-none bg-muted/50 dark:bg-muted/30 focus-visible:ring-0 pointer-events-none' : 'bg-background'} ${className}`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );

  // Select Field with consistent wrapper for alignment
  const SelectField = ({ label, value, onValueChange, placeholder, options }: { label: string, value: string | undefined, onValueChange: (value: string) => void, placeholder: string, options: { value: string, label: string }[] }) => (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Select
        disabled={!isEditing}
        value={value || ""}
        onValueChange={onValueChange}
      >
        <SelectTrigger className={`bg-background ${!isEditing ? 'border-none bg-muted/50 dark:bg-muted/30 focus:ring-0 pointer-events-none' : 'bg-background'}`}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  // Dedicated Password Change Dialog (Modal)
  const PasswordChangeDialog = () => (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm transition-opacity duration-300">
      <Card className="w-full max-w-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <CardHeader className="flex flex-row items-center justify-between p-0 mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-primary" />
            <CardTitle className="font-bold text-xl">
              Change Password
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPasswordFormOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        <Separator className="mb-6" />
        <form onSubmit={handlePasswordChange} className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {/* Current Password */}
            <div className="space-y-1">
              <Label htmlFor="current-password" className="text-sm font-medium">Current Password</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => { setCurrentPassword(e.target.value); setpasswrodchangeError({ ...passwrodchangeError, currentPassword: "" }) }}
                  className={passwrodchangeError.currentPassword ? "border-red-500" : ""}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (<EyeOff className="h-4 w-4" />) : (<Eye className="h-4 w-4" />)}
                </button>
              </div>
              {passwrodchangeError.currentPassword && <p className="text-xs text-red-500 mt-1">*{passwrodchangeError.currentPassword}</p>}
            </div>

            {/* New Password */}
            <div className="space-y-1">
              <Label htmlFor="new-password" className="text-sm font-medium">New Password</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setpasswrodchangeError({ ...passwrodchangeError, nepassword: "" }); setPasswordError("") }}
                  className={passwordError && newPassword ? "border-red-500" : ""}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (<EyeOff className="h-4 w-4" />) : (<Eye className="h-4 w-4" />)}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <Label htmlFor="confirm-password" className="text-sm font-medium">Confirm New Password</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setpasswrodchangeError({ ...passwrodchangeError, confirmpassword: "" }); setPasswordError("") }}
                  className={newPassword !== confirmPassword && confirmPassword ? "border-red-500" : ""}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (<EyeOff className="h-4 w-4" />) : (<Eye className="h-4 w-4" />)}
                </button>
              </div>
              {newPassword !== confirmPassword && confirmPassword && <p className="text-xs text-red-500 mt-1">*Passwords do not match</p>}
            </div>
          </div>

          {/* Password Requirements */}
          <div className="space-y-4 md:border-l md:pl-6 pt-4 md:pt-0">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Password Requirements:</p>
            <div className="space-y-2 text-sm">
              {[
                { check: hasMinLength, text: "At least 8 characters" },
                { check: hasLowerCase, text: "One lowercase letter" },
                { check: hasUpperCase, text: "One uppercase letter" },
                { check: hasNumber, text: "One number" },
                { check: hasSpecialChar, text: "One special character (!@#$%^&*)" },
              ].map((req, index) => (
                <p key={index} className={`flex items-center gap-2 ${req.check ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}`}>
                  {req.check ? <CheckCircle size={14} className="min-w-[14px]" /> : <Circle size={14} className="min-w-[14px]" />}
                  {req.text}
                </p>
              ))}
            </div>
            {passwordError && <p className="text-xs text-red-500 mt-2">{passwordError}</p>}
            <div className="flex justify-end pt-4">
              <Button disabled={isPasswordButtonDisabled} type="submit">
                Update Password
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );


  // --- REDESIGNED RETURN BLOCK ---
  return (
   <AdminLayout>
      {/* Sticky Action Bar */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b ">
        <div className=" mx-auto py-3 px-4 flex justify-between items-center">
           <h1 className="text-3xl font-extrabold bg-gradient-background inline bg-clip-text text-transparent">
                Profile Settings
            </h1>
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPasswordFormOpen(true)}
                    className="hidden sm:flex highlight-button"
                >
                    <Lock className="w-4 h-4 mr-2" />
                    Change Password
                </Button>
                <Button
                    onClick={toggleEdit}
                    size="sm"
                    className={`flex items-center gap-2 text-xs transition-colors`}
                    disabled={loading}
                >
                    {isEditing ? (
                        <>
                            <Save className="w-4 h-4" />
                            {loading ? "Saving..." : "Save Changes"}
                        </>
                    ) : (
                        <>
                            <Edit2 className="w-4 h-4" />
                            Edit Profile
                        </>
                    )}
                </Button>
                {isEditing ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(0)}
                        className="text-sm"
                    >
                        Cancel
                    </Button>
                ) : (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(-1)}
                        className="hidden md:block text-sm"
                    >
                        Close
                    </Button>
                )}
            </div>
        </div>
      </div>


      <div className="container mx-auto py-8 px-4 ">
        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          {/* Left Column (Profile Card & Contact) */}
          <div className="space-y-8">
            {/* Profile Card */}
            <Card className="p-6 text-center shadow-md">
              <div className="relative mx-auto mb-6">
                <Avatar className="w-32 h-32 mx-auto border-4 border-primary/20 hover:border-primary transition-all duration-300">
                  <AvatarImage
                    src={profileImage || ""}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-primary text-5xl font-light text-white">
                    {userdata?.username?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <div className="absolute -bottom-3 right-1/2 transform translate-x-1/2 flex gap-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full w-8 h-8 p-0"
                      onClick={triggerImageUpload}
                      title="Upload Image"
                    >
                      <Camera className="w-4 h-4" />
                    </Button>
                    {(profileImage || profileImagedata) && (
                      <Button
                        size="sm"
                        variant="destructive"
                        className="rounded-full w-8 h-8 p-0"
                        onClick={handleImageDelete}
                        title="Remove Image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-4">
                {isEditing ? (
                    <>
                        <InputField
                            label="Full Name"
                            value={userdata?.username}
                            onChange={(e) =>
                                setuserdata({ ...userdata, username: e.target.value })
                            }
                            placeholder="Enter full name"
                            error={filederror.username}
                        />
                        <InputField
                            label="Job Role"
                            value={userdata?.role?.name}
                            onChange={(e) => {
                                const updatedRole = { ...userdata?.role, name: e.target.value };
                                setuserdata({ ...userdata, role: updatedRole });
                            }}
                            placeholder="Enter job role"
                            error={filederror.role}
                        />
                    </>
                ) : (
                    <>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                            {userdata?.username || "User Name"}
                        </h1>
                        <p className="text-base text-primary/80 mb-4">
                            {userdata?.role?.name || "Role Not Set"}
                        </p>
                    </>
                )}
                {/* Always show location below, regardless of edit mode */}
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500 pt-4">
                    {userdata?.address1 && <MapPin className="w-4 h-4" />}
                    <span>{userdata?.address1 || "Location N/A"}</span>
                </div>
              </div>
            </Card>

            {/* Contact Information Card */}
            <Card className="p-6 shadow-md">
              <CardHeader className="p-0 mb-6">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <CardTitle className="font-semibold text-sm uppercase tracking-wider text-gray-500">
                      Contact Information
                    </CardTitle>
                  </div>
              </CardHeader>
              <div className="space-y-4">
                <Separator />
                {/* Work Contact - Readonly */}
                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Work Details (Read-only)</h3>
                    <InputField
                        label="Work Email"
                        value={userdata?.email}
                        onChange={() => {}}
                        placeholder="Work email"
                        disabled={true}
                        error={filederror.workemail}
                    />
                    <InputField
                        label="Work Phone"
                        value={userdata?.phone_number}
                        onChange={() => {}}
                        placeholder="Work phone number"
                        disabled={true}
                        error={filederror.workphonenumber}
                    />
                </div>
                <Separator />

                {/* Personal Contact - Editable */}
                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Personal Details</h3>
                    <InputField
                        label="Personal Email"
                        value={userdata?.personal_email}
                        onChange={(e) => setuserdata({ ...userdata, personal_email: e.target.value })}
                        placeholder="Personal email"
                        disabled={!isEditing}
                        error={filederror.personalemail}
                    />
                    <InputField
                        label="Personal Phone"
                        value={userdata?.personal_phone_number}
                        onChange={(e) => setuserdata({ ...userdata, personal_phone_number: e.target.value })}
                        placeholder="Personal phone number"
                        disabled={!isEditing}
                        error={filederror.personalphone}
                    />
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column (Work & Personal Info) */}
          <div className="space-y-8">

            {/* Work Information Card */}
            <Card className="p-6 shadow-md">
              <CardHeader className="p-0 mb-6">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-gray-500" />
                  <CardTitle className="font-semibold text-sm uppercase tracking-wider text-gray-500">
                    Work Information
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Using a 2-column grid for consistent alignment */}
                {isEditing ? (
                  <>
                    <InputField label="Manager" value={userdata?.manager_details?.username} onChange={() => {}} placeholder="Manager Name" disabled={true} />
                    <InputField label="Department" value={userdata?.department?.name} onChange={() => {}} placeholder="Department Name" disabled={true} />

                    <div className="space-y-1">
                      <Label className="text-xs">Join Date</Label>
                      <Input
                        type="date"
                        disabled={!isEditing}
                        value={
                          userdata?.join_date &&
                          userdata.join_date !== "0001-01-01T00:00:00Z"
                            ? userdata.join_date.split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          setuserdata({ ...userdata, join_date: new Date(e.target.value).toISOString() })
                        }
                        className="bg-background"
                      />
                    </div>
                    <InputField label="Employment Type" value={userdata?.user_type} onChange={() => {}} placeholder="Not assigned" disabled={true} />
                  </>
                ) : (
                  <>
                    <DisplayField label="Manager" value={userdata?.manager_details?.username} icon={Users} />
                    <DisplayField label="Department" value={userdata?.department?.name} icon={Building2} />
                    <DisplayField label="Join Date" value={
                        userdata?.join_date && userdata.join_date !== "0001-01-01T00:00:00Z"
                          ? new Date(userdata.join_date).toLocaleDateString()
                          : "N/A"
                      } icon={Calendar} />
                    <DisplayField label="Employment Type" value={userdata?.user_type} icon={Briefcase} />
                  </>
                )}
              </CardContent>
            </Card>

            {/* Personal Information Card */}
            <Card className="p-6 shadow-md">
              <CardHeader className="p-0 mb-6">
                <div className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-gray-500" />
                  <CardTitle className="font-semibold text-sm uppercase tracking-wider text-gray-500">
                    Personal Information
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 space-y-6">
                {/* Primary Personal Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1">
                      <Label className="text-xs">Date of Birth</Label>
                      <Input
                          type="date"
                          disabled={!isEditing}
                          value={
                            userdata?.date_of_birth &&
                            userdata.date_of_birth !== "0001-01-01T00:00:00Z"
                              ? userdata.date_of_birth.split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            setuserdata({
                              ...userdata,
                              date_of_birth: new Date(e.target.value).toISOString()
                            })
                          }
                          className="bg-background"
                      />
                  </div>
                  <InputField
                      label="Blood Group"
                      value={userdata?.blood_group}
                      onChange={(e) => setuserdata({ ...userdata, blood_group: e.target.value })}
                      placeholder="e.g., A+"
                      disabled={!isEditing}
                  />
                  <SelectField
                      label="Gender"
                      value={userdata?.gender}
                      onValueChange={(value) => setuserdata({ ...userdata, gender: value })}
                      placeholder="Select Gender"
                      options={[
                          { value: "male", label: "Male" },
                          { value: "female", label: "Female" },
                          { value: "other", label: "Other" },
                      ]}
                  />
                  <SelectField
                      label="Marital Status"
                      value={userdata?.marital_status}
                      onValueChange={(value) => setuserdata({ ...userdata, marital_status: value })}
                      placeholder="Select Status"
                      options={[
                          { value: "single", label: "Single" },
                          { value: "married", label: "Married" },
                      ]}
                  />
                </div>

                {/* Address Section */}
                <Separator />
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Current Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <InputField
                          label="Street Address"
                          value={userdata?.address1}
                          onChange={(e) => setuserdata({ ...userdata, address1: e.target.value })}
                          placeholder="Street/Building"
                          disabled={!isEditing}
                          className="sm:col-span-2" // Allow Street Address to span both columns for more space
                      />
                      <InputField
                          label="District/City"
                          value={userdata?.district}
                          onChange={(e) => setuserdata({ ...userdata, district: e.target.value })}
                          placeholder="District/City"
                          disabled={!isEditing}
                      />
                      <InputField
                          label="State/Region"
                          value={userdata?.state}
                          onChange={(e) => setuserdata({ ...userdata, state: e.target.value })}
                          placeholder="State/Region"
                          disabled={!isEditing}
                      />
                      <InputField
                          label="Pincode/Zip"
                          value={userdata?.postal_code}
                          onChange={(e) => setuserdata({ ...userdata, postal_code: e.target.value })}
                          placeholder="Pincode"
                          disabled={!isEditing}
                      />
                      <InputField
                          label="Country"
                          value={userdata?.country}
                          onChange={(e) => setuserdata({ ...userdata, country: e.target.value })}
                          placeholder="Country"
                          disabled={!isEditing}
                      />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
        {/* Render the dedicated Dialog Box outside the main layout flow */}
        {passwordFormOpen && <PasswordChangeDialog />}
   </AdminLayout>
  );
}