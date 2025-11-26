import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Upload } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../ui/sheet";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { CreateDepartment } from "@/redux/slices/deparmentSlice";
import { useAppSelector } from "@/redux/hooks";
import { Dispatch, SetStateAction } from 'react';
import { Textarea } from "@/components/ui/textarea";
import { set } from "date-fns";
import { toast } from "sonner"; // Import toast for error messages

interface CreateDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (newDepartment: { name: string; description: string }) => void;
  setUploadFile: Dispatch<SetStateAction<File | undefined>>;
  uploadFile: File | undefined;
}

const CreateDepartmentDialog = ({ open, onOpenChange, onSubmit, setUploadFile, uploadFile }: CreateDepartmentDialogProps) => {
  const [profile, setProfile] = useState<string | null>(null); // Changed to allow null for no image

  const [newDepartment, setNewDepartment] = useState({
    name: "",
    description: "",
  });

  const [errors, setErrors] = useState({
    name: "",
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    let isValid = true;
    let newErrors = { name: "" };

    if (!newDepartment.name.trim()) {
      newErrors.name = "Department Name is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(newDepartment);
      setNewDepartment({ name: "", description: "" });
      setProfile(null); // Reset profile image preview
      setUploadFile(undefined);
      onOpenChange(false); // Close dialog on successful submission
    } else {
      toast.error("Please fill in all required fields.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[425px]">
        <SheetHeader>
          <SheetTitle>Create New Department</SheetTitle>
        </SheetHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="deptName">Department Name<span className="text-red-600 ml-1">*</span></Label>
            <Input
              id="deptName"
              value={newDepartment.name}
              onChange={(e) => {
                setNewDepartment((prev) => ({
                  ...prev,
                  name: e.target.value,
                }));
                setErrors((prev) => ({ ...prev, name: "" })); // Clear error on change
              }}
              placeholder="Enter Department name"
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="deptDescription">Description</Label>
            <Textarea
              id="deptDescription"
              value={newDepartment.description}
              onChange={(e) =>
                setNewDepartment((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Enter Department description"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="profilePicture">Profile Picture</Label>
            <div className="flex items-center gap-4">
              <label
                htmlFor="profilePicture"
                className="flex items-center justify-center w-full gap-2 p-2 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary"
              >
                <Upload className="h-4 w-4" />
                <span className="text-sm">Upload Picture</span>
                <input
                  type="file"
                  id="profilePicture"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {profile && (
              <div className="w-full h-[300px] flex justify-center items-center">
                <div className="relative group">
                  <Avatar className="h-[16rem] w-[16rem] border border-primary">
                    <AvatarImage src={profile} />
                    <AvatarFallback>{newDepartment.name[0]}</AvatarFallback>
                  </Avatar>

                  <button
                    onClick={() => setProfile(null)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove profile image"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setNewDepartment({ name: "", description: "" });
              setErrors({ name: "" }); // Clear errors on cancel
              setProfile(null); // Clear profile image preview
              setUploadFile(undefined);
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
          >
            Add Department
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CreateDepartmentDialog;