import { Department } from "@/types/department";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trash2, Pencil } from "lucide-react";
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
import { useState, useEffect } from "react";
import { useAppSelector } from "@/redux/hooks";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { toast } from "sonner";
import { getDepartment, updateDepartmentData } from "@/redux/slices/deparmentSlice";

interface DepartmentCardProps {
  department: Department;
  onDelete: (id: number) => void;
}

const DepartmentCard = ({ department, onDelete }: DepartmentCardProps) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editName, setEditName] = useState(department.name);
  const [editDescription, setEditDescription] = useState(department.description || "");
  const [editImage, setEditImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const dispatch = useDispatch<AppDispatch>();

  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;

  useEffect(() => {
    setEditName(department.name);
    setEditDescription(department.description || "");
    setPreviewImage(department.image ? `${apiBaseUrl}/files/${department.image}` : null);
  }, [department, apiBaseUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEditImage(file);
      setPreviewImage(URL.createObjectURL(file)); // New preview
    } else {
      setEditImage(null);
      setPreviewImage(department.image ? `${apiBaseUrl}/files/${department.image}` : null); // Revert to existing if cancelled
    }
  };

  const onUpdate = async () => {
    const data = {
      name: editName,
      description: editDescription,
    }
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(data));
      if (editImage) {
        formData.append("image", editImage);
      } else if (!department.image && previewImage === null) {
        // Option to handle image removal if a separate control was added, but keeping simple for now
      }

      await dispatch(updateDepartmentData({Id:department.id.toString(),data:formData})).unwrap();
      toast.success("Department updated successfully");
      dispatch(getDepartment());
      setShowEditDialog(false);
    } catch (error: any) {
      console.error("Error updating department:", error);
      toast.error("Error updating department: " + (error.error || error));
    }
  };

  const canEditDepartment = permissions['Department Management']?.find((permission) => permission?.Permissions?.name === "can edit department")?.permission;
  const canDeleteDepartment = permissions['Department Management']?.find((permission) => permission?.Permissions?.name === "can delete department")?.permission;


  return (
    // Minimal, aesthetic card style: Compact, subtle shadow, light background
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg hover:border-primary dark:hover:border-primary min-h-[100px]">
      <div className="flex items-center justify-between w-full">
        
        {/* Department Info */}
        <div className="flex items-center gap-3 flex-grow min-w-0">
          {/* Avatar size slightly adjusted for a refined look */}
          <Avatar className="h-10 w-10 flex-shrink-0"> 
            <AvatarImage src={previewImage || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium">{department.name[0]}</AvatarFallback>
          </Avatar>
          
          <div className="flex flex-col min-w-0">
            {/* Title is bold and truncated for compactness */}
            <h3 className="font-bold text-sm text-gray-900 dark:text-white truncate" title={department.name}>
                {department.name}
            </h3>
            {/* Description is small and muted, clamped to 1 line */}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1" title={department.description || "No description provided."}>
                {department.description || "No description provided."}
            </p>
          </div>
        </div>
        
        {/* Action Buttons: Tucked away elegantly */}
        <div className="flex flex-shrink-0 gap-1 ml-4"> 
          {canEditDepartment && (
            <AlertDialog open={showEditDialog} onOpenChange={setShowEditDialog}>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 text-green-600 hover:bg-green-100 dark:hover:bg-green-700/20"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-2xl font-bold">Edit Department</AlertDialogTitle>
                  <AlertDialogDescription>
                    Update the details for the department.
                  </AlertDialogDescription>
                  <div className="flex flex-col gap-4 py-4">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="department-name" className="text-sm font-medium">Department Name</label>
                      <Input
                        id="department-name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Enter department name"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="department-description" className="text-sm font-medium">Description</label>
                      <Textarea
                        id="department-description"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Enter department description"
                        rows={3}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="department-image" className="text-sm font-medium">Department Image</label>
                      <Input
                        id="department-image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      {(previewImage) && (
                        <div className="mt-2">
                          <img 
                            src={previewImage} 
                            alt="Image Preview" 
                            className="w-20 h-20 object-cover rounded-md border border-gray-200" 
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onUpdate}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Save Changes
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {canDeleteDepartment && (
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 text-red-500 hover:bg-red-100 dark:hover:bg-red-700/20"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to permanently delete the **{department.name}** department? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-500 hover:bg-red-600"
                    onClick={() => onDelete(department.id)}
                  >
                    Delete Department
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepartmentCard;