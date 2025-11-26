import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../ui/sheet";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { CreateRoles } from "@/redux/slices/deparmentSlice";
import { useAppSelector } from "@/redux/hooks";
import { toast } from "sonner";
import { access } from "fs";

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (newRole: { name: string; description: string; type: string; access_control: string }) => void;
}

const defaultDemoRole = {
  name: "",
  description: "",
  type: "",
  access_control: ""
};

const CreateRoleDialog = ({ open, onOpenChange, onSubmit }: CreateRoleDialogProps) => {
  const [newRole, setNewRole] = useState({
    name: defaultDemoRole.name,
    description: defaultDemoRole.description,
    type: defaultDemoRole.type,
    access_control: defaultDemoRole.access_control,
  });

  

  const [errors, setErrors] = useState({
    name: "",
    type: "",
    access_control: "",
  });

  const validateForm = () => {
    let isValid = true;
    let newErrors = { name: "", type: "", access_control: "" };
    
    if (!newRole.name.trim()) {
      newErrors.name = "Role Name is required";
      isValid = false;
    }
    if (!newRole.type) {
      newErrors.type = "Type is required";
      isValid = false;
    }
    if (!newRole.access_control) {
      newErrors.access_control = "Access Control is required";
      isValid = false;
    }
    
    setErrors(newErrors);
    return true;
  };

  const handleSubmit = () => {
    
    if (validateForm()) {
      onSubmit(newRole);
      setNewRole({ name: defaultDemoRole.name, description: defaultDemoRole.description, type: defaultDemoRole.type, access_control: defaultDemoRole.access_control });
      onOpenChange(false); // Close dialog on successful submission
    } else {
      toast.error("Please fill in all required fields.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[425px]">
        <SheetHeader>
          <SheetTitle>Create New Role</SheetTitle>
        </SheetHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="roleName">Role Name<span className="text-red-600 ml-1">*</span></Label>
            <Input
              id="roleName"
              value={newRole.name}
              onChange={(e) => {
                setNewRole((prev) => ({
                  ...prev,
                  name: e.target.value,
                }));
                setErrors((prev) => ({ ...prev, name: "" })); // Clear error on change
              }}
              placeholder="Enter role name"
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="roleDescription">Description</Label>
            <Textarea
              id="roleDescription"
              value={newRole.description}
              onChange={(e) =>
                setNewRole((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Enter role description"
            />
          </div>
        </div>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="type">Type<span className="text-red-600 ml-1">*</span></Label>
            <div>
              <Select
                value={newRole.type ?? ""}
                onValueChange={(value) => {
                  setNewRole((prev) => ({
                    ...prev,
                    type: value,
                  }));
                  setErrors((prev) => ({ ...prev, type: "" })); // Clear error on change
                }}
              >
                <SelectTrigger className={errors.type ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internal">Internal</SelectItem>
                  <SelectItem value="external">External</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="access_control">Access Control<span className="text-red-600 ml-1">*</span></Label>
            <div>
              <Select
                value={newRole.access_control ?? ""}
                onValueChange={(value) => {
                  setNewRole((prev) => ({
                    ...prev,
                    access_control: value,
                  }));
                  setErrors((prev) => ({ ...prev, access_control: "" })); // Clear error on change
                }}
              >
                <SelectTrigger className={errors.access_control ? "border-red-500" : ""}>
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
              {errors.access_control && <p className="text-red-500 text-xs mt-1">{errors.access_control}</p>}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setNewRole({ name: defaultDemoRole.name, description: defaultDemoRole.description, type: defaultDemoRole.type, access_control: defaultDemoRole.access_control });
              setErrors({ name: "", type: "", access_control: "" }); // Clear errors on cancel
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
          >
            Add Role
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CreateRoleDialog;