import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { format, set } from "date-fns";
import mapboxgl from "mapbox-gl";
import { Popover } from "@headlessui/react";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Trash2,
  Upload,
  FileText,
  Edit2,
  Check,
  UserMinus,
  Loader2
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import FileActions from "@/components/FileActions";
import FileUploadBox from "@/components/FileUploadBox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import Carousel from "@/components/carousel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose
} from "@/components/ui/dialog";
import { Project } from "@/types/project";
import { useAppSelector } from "@/redux/hooks";
import { AppDispatch } from "@/redux/store";
import {
  Contractor,
  getAsignees,
  getContractors,
  getFieldEngineers,
  getProjectAffectingEnd,
  getProjectAffectingStart,
  getProjectsByid,
  getStaffs,
  updateProjectDetails,
  UploadProjectFile
} from "@/redux/slices/projectSlice";
import { CreatenewAgency, getAllAgencies } from "@/redux/slices/agenciesSlice";
import { log, profile } from "node:console";
import { User } from "@/types/user";
import userTemp from "@/assets/User.png"

import DatePicker from "react-datepicker"; // Import react-datepicker
import "react-datepicker/dist/react-datepicker.css"; // Import react-datepicker CSS
import { u } from "node_modules/framer-motion/dist/types.d-6pKw1mTI";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";


interface staffs {
  name: string;
  Email: string;
  Contact: string;
}

interface ProjectDetailsTableProps {
  project: Project;
  setShowDeleteDialog?: (value: boolean) => void;
}

export function ProjectDetailsTable({ project,setShowDeleteDialog}: ProjectDetailsTableProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const permissions = useAppSelector((state) => state.permission?.permissions);
  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
  const [loading, setLoading] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false); // For Regional Manager
  const [isContractorPopoverOpen, setIsContractorPopoverOpen] = useState(false); // For Contractor
  const [isStaffPopoverOpen, setIsStaffsPopoverOpen] = useState<string>("");
  const [isFieldEngineerOpen, SetIsFieldEngineerOpen] = useState<string>("");
  const [isAffectDialogOpen, setIsAffectDialogOpen] = useState(false);
  const [isAffectendDialogOpen, setIsAffectendDialogOpen] = useState(false);
const [newAgency, setNewAgency] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const [files, setFiles] = useState(
    project.projectFiles || [
      { id: "1", name: "Project_Plan.pdf", size: 2500000 },
      { id: "2", name: "Site_Survey.pdf", size: 1800000 },
      { id: "3", name: "Budget_Estimation.xlsx", size: 500000 }
    ]
  );
  // const images = [
  //   "https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a",
  //   "https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a",
  //   "https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a",
  //   "https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a",
  //   "https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a"
  // ];
  const projectUpdates = useAppSelector((state) => state?.project?.updates);
  const stafflist = useAppSelector((state) => state?.project?.staffs);
  // //console.log("stafflist",stafflist);
  
  const AffectStart = useAppSelector((state) => state.project.AffectedStart)
  const Affectend = useAppSelector((state) => state.project.AffectedEnd)

  const AsigneesList = useAppSelector((state) => state.project.assignees);
  const engineerList = useAppSelector((state) => state.project.FieldEngineer);
  const fundingAgencies = useAppSelector((state) => state.agencies?.agencies);
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null)
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null)

  const ContactorList = useAppSelector((state) => state.project?.contractors);

  const images = projectUpdates?.flatMap(
    (update) => update?.files?.filter((file) => file?.file_type?.split("/")[0] === "image")?.map((file) => `${apiBaseUrl}/files/${file?.file_path}`) || []
  );



  const [image, setImage] = useState<string>("");
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");
  const [editedTotalFund, setEditedTotalFund] = useState<number | ''>(0);


  const [editedProject, setEditedProject] = useState<Project | null>(null);
  const [contractor, setContracor] = useState<User | null>(
    editedProject?.contractor || null
  );
  const [selectedStaffs, setSelectedStaffs] = useState<
    { id: number; username: string; email: string; phone_number: string,profileImage:string}[]
  >([]);
  
  const [selectedEngineers, setSelectedEngineers] = useState<
    { id: number; username: string; email: string; phone_number: string;profileImage:string;role:string }[]
  >([]);
 //console.log("project", project,"address",project.address,"city",project.city,"district",project.district,"state",project.state,"country",project.country,"postalCode",project.postalCode,"longitude",project.longitude,"latitude",project.latitude);
  
  const form = useForm({
    defaultValues: {
      address: project.address || "",
      city: project.city || "",
      district: project.district || "",
      state: project.state || "",
      country: project.country || "",
      postalCode: project.postalCode || "",
      longitude: project.longitude || "",
      latitude: project.latitude || ""
    }
  });

  // Effect to update form values when project prop changes
  useEffect(() => {
    form.reset({
      address: project.address || "",
      city: project.city || "",
      district: project.district || "",
      state: project.state || "",
      country: project.country || "",
      postalCode: project.postalCode || "",
      longitude: project.longitude || "",
      latitude: project.latitude || ""
    });
  }, [project, form.reset]);


  const projectWithDefaults = {
    ...project,
    status: "On Hold",
    priority: "Medium",
    contractor: "XYZ Builders",
    regionalHead: "John Smith", // Default value for Regional Head
    FieldEngineer: "Chris Evens",
    staffs: [
      {
        name: "Betty Mary",
        Email: "bettymary@gmail.com",
        Contact: "+91 9945445400"
      },
      {
        name: "Nirmal Kumar",
        Email: "nirmalkumar@gmail.com",
        Contact: "+91 9945445400"
      },
      {
        name: "kiran Kurian",
        Email: "kirankurian@gmail.com",
        Contact: "+91 9945445400"
      },
      {
        name: "Andria Wilson",
        Email: "andirawilson@gmail.com",
        Contact: "+91 9945445400"
      }
    ]
  };

  const toggleStaffPopover = async (setValue: string) => {
    if (!isStaffPopoverOpen) {
      setIsPopoverOpen(false);
      setIsContractorPopoverOpen(false); // Close contractor popover
      SetIsFieldEngineerOpen(""); // Close field engineer popover
      setIsStaffsPopoverOpen(setValue);
    } else {
      if (isStaffPopoverOpen === setValue) {
        setIsStaffsPopoverOpen("");
      } else {
        await setIsStaffsPopoverOpen("");
        setIsStaffsPopoverOpen(setValue);
      }
    }
  };

  const toggleEngineerPopover = async (setValue: string) => {
    if (!isFieldEngineerOpen) {
      setIsPopoverOpen(false);
      setIsContractorPopoverOpen(false); // Close contractor popover
      setIsStaffsPopoverOpen(""); // Close staff popover
      SetIsFieldEngineerOpen(setValue);
    } else {
      if (isFieldEngineerOpen === setValue) {
        SetIsFieldEngineerOpen("");
      } else {
        await SetIsFieldEngineerOpen("");
        SetIsFieldEngineerOpen(setValue);
      }
    }
  };

  // Function to toggle contractor popover
  const toggleContractorPopover = () => {
    setIsPopoverOpen(false); // Close regional manager popover
    SetIsFieldEngineerOpen(""); // Close field engineer popover
    setIsStaffsPopoverOpen(""); // Close staff popover
    setIsContractorPopoverOpen((prev) => !prev);
  };

  const handleAddAgency = async () => {
    const trimmedAgency = newAgency.trim();

    // Check if the trimmed agency name is not empty and meets the minimum length requirement
    if (trimmedAgency && trimmedAgency.length >= 2) {
      try {
        // Dispatch action to create a new agency
        const data = await dispatch(
          CreatenewAgency({ name: trimmedAgency })
        ).unwrap();

        // Re-fetch the agency list to include the newly added agency
        // This is crucial for the Select to show the new option
        await dispatch(getAllAgencies()).unwrap();

        // Set the fundingAgency field in the form and in the component's state (via handleInputChange)
        // You should use handleInputChange to update editedProject state as well
        handleInputChange("fundingAgency", data?.message?.agency?.name); 

        // Clear the newAgency input field
        setNewAgency("");

        toast.success("Funding agency added and selected successfully! 🎉");
      } catch (error) {
        console.error("Error creating funding agency", error);
        // The error object structure might vary, adjust the toast description accordingly
        toast.error("Failed to add funding agency", { description: error.error || "An unknown error occurred" });
      }
    } else {
      toast.error("Agency name must be at least 2 characters long ⚠️");
    }
  };


  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken =
      "pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ";

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [Number(project?.longitude || "76.10092353266987"), Number(project?.latitude || "10.360976906696507")], // Koratty coordinates
      zoom: 12,
      attributionControl: false
    });

    marker.current = new mapboxgl.Marker({
      color: "#fbbf24",
      draggable: isEditing
    })
      .setLngLat([Number(project?.longitude || "76.10092353266987"), Number(project?.latitude || "10.360976906696507")])
      .setPopup(new mapboxgl.Popup().setHTML(`<h3>${project.name}</h3>`))
      .addTo(map.current);

    map.current.addControl(new mapboxgl.NavigationControl(), "bottom-right");

    // Handle map clicks when in edit mode
    map.current.on("click", (e) => {
      if (isEditing && marker.current) {
        const { lng, lat } = e.lngLat;

        marker.current.setLngLat([lng, lat]);

        // Update form values with reverse geocoding
        fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`
        )
          .then((response) => response.json())
          .then((data) => {
            const features = data.features[0];
            if (features) {
              const context = features.context || [];
              const address = features.place_name;
              const city = context.find((c: any) =>
                c.id.includes("place")
              )?.text;
              const district = context.find((c: any) =>
                c.id.includes("district")
              )?.text;
              const state = context.find((c: any) =>
                c.id.includes("region")
              )?.text;
              const country = context.find((c: any) =>
                c.id.includes("country")
              )?.text;
              const postalCode = context.find((c: any) =>
                c.id.includes("postcode")
              )?.text;

              form.setValue("address", address || "");
              form.setValue("city", city || "");
              form.setValue("district", district || "");
              form.setValue("state", state || "");
              form.setValue("country", country || "");
              form.setValue("postalCode", postalCode || "");
              form.setValue("longitude", lng.toString());
              form.setValue("latitude", lat.toString());
            }
          })
          .catch((error) => {
            console.error("Error fetching location details:", error);
            toast.error("Failed to fetch location details");
          });
      }
    });

    // Enable/disable marker dragging based on edit mode
    if (marker.current) {
      marker.current.setDraggable(isEditing);
    }

    // Cleanup map on component unmount
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [project.name, isEditing, project.longitude, project.latitude, form]); // Added form to dependencies

  const [startDateInput, setStartDateInput] = useState<Date | null>(
    editedProject?.startDate && editedProject?.startDate !== "0001-01-01T00:00:00Z"
      ? new Date(editedProject.startDate)
      : null
  );


  const oldStartDate = editedProject?.startDate;
  const oldEndDate = editedProject?.endDate;
  useEffect(() => {
    if (editedProject?.startDate) {
      setStartDateInput(editedProject?.startDate !== "0001-01-01T00:00:00Z"
        ? new Date(editedProject.startDate)
        : null
      );
    }
  }, [editedProject?.startDate]);

  const [endDateInput, setEndDateInput] = useState<Date | null>(
    editedProject?.endDate && editedProject?.endDate !== "0001-01-01T00:00:00Z"
      ? new Date(editedProject.endDate)
      : null
  );

  useEffect(() => {
    if (editedProject?.endDate) {
      setEndDateInput(editedProject?.endDate !== "0001-01-01T00:00:00Z"
        ? new Date(editedProject.endDate)
        : null
      );
    }
  }, [editedProject?.endDate]);


  const ProjectDateChanged = () => {

  }

  const handleEditToggle = async () => {
    try {
      if (isEditing) {
        // Save changes
        setLoading(true);
        const updatedFields: Record<string, any> = {};

        if (editedDescription !== project.description) {
          updatedFields.description = editedDescription;
        }
        if (editedProject?.fundingAgency !== project.fundingAgency) {
          updatedFields.fundingAgency = editedProject?.fundingAgency;
        }
        if (editedProject?.status !== project.status) {
          updatedFields.status = editedProject?.status;
        }
        if (editedProject?.priority !== project.priority) {
          updatedFields.priority = editedProject?.priority;
        }
        if (Number(editedTotalFund) !== Number(project.fundAllocation)) {
          updatedFields.fundAllocation = editedTotalFund.toString();
        }
        if (startDateInput && startDateInput.toISOString() !== project.startDate) {
          updatedFields.startDate = startDateInput.toISOString();
        }
        if (endDateInput && endDateInput.toISOString() !== project.endDate) {
          updatedFields.endDate = endDateInput.toISOString();
        }
        if (editedProject?.contractor?.ID !== project.contractor.ID) {

          updatedFields.contractorID = editedProject?.contractor?.ID ||project.contractor.ID; ;
        }

        const currentEngineerIds = project.siteEngineers?.map(eng => eng.ID).sort() || [];
        const selectedEngineerIds = selectedEngineers.map(eng => eng.id).sort();
        
        if (JSON.stringify(currentEngineerIds) !== JSON.stringify(selectedEngineerIds)) {
          updatedFields.siteEngineerIDs = selectedEngineerIds;
        }

        const currentAddressFields = {
          address: project.address,
          city: project.city,
          district: project.district,
          state: project.state,
          country: project.country,
          postalCode: project.postalCode,
          longitude: project.longitude,
          latitude: project.latitude
        };

        const formAddressFields = {
          address: form.getValues("address"),
          city: form.getValues("city"),
          district: form.getValues("district"),
          state: form.getValues("state"),
          country: form.getValues("country"),
          postalCode: form.getValues("postalCode"),
          longitude: form.getValues("longitude"),
          latitude: form.getValues("latitude")
        };

        let locationChanged = false;
        for (const key in formAddressFields) {
          if (formAddressFields[key] !== currentAddressFields[key]) {
            locationChanged = true;
            break;
          }
        }

        if (locationChanged) {
          updatedFields.address = formAddressFields.address;
          updatedFields.city = formAddressFields.city;
          updatedFields.district = formAddressFields.district;
          updatedFields.state = formAddressFields.state;
          updatedFields.country = formAddressFields.country;
          updatedFields.postalCode = formAddressFields.postalCode;
          updatedFields.longitude = formAddressFields.longitude;
          updatedFields.latitude = formAddressFields.latitude;
        }


        if (Object.keys(updatedFields).length > 0) {
          await dispatch(
            updateProjectDetails({
              data: updatedFields,
              projectId: project?.ID.toString()
            })
          ).unwrap();
          dispatch(getProjectsByid(project?.ID));
          setTimeout(() => {
            toast.success("Project Updated Successfully");
            setLoading(false);
          }, 2000);
        } else {
          toast("No changes detected", { description: "There are no changes to save." });
          setLoading(false);
        }
      }
      if (!isEditing) {
        setIsEditing(!isEditing);
      } else {
        setTimeout(() => {
          setIsEditing(!isEditing);
        }, 2000);
      }

    } catch (error: any) { // Explicitly type error
      setLoading(false);
      console.error("error", error);

      toast.error("Project Updation Failed",{description: error.error||"Unexpected error occurred"});
    }
  };

  const handleInputChange = (field: string, value: string | Date | number | undefined) => {
    setEditedProject((prev) => {
      if (prev) {
        return {
          ...prev,
          [field]: value
        };
      }
      return prev;
    });
  };

  const handleContractorChange = (field: string, value: string) => {
   
    
    setEditedProject((prev) => ({
      ...prev,
      [field]: ContactorList.find(
        (contractor) => contractor?.ID == Number(value)
      )
    }));
  };

  const handleUpdateDescription = () => {
    setIsEditing(false);
    toast.success("Project description updated successfully");
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    try {
      const fileList = event.target.files;

      if (fileList) {
        const formData = new FormData();

        // Add multiple files to the FormData object
        Array.from(fileList).forEach((file) => {
          formData.append("files", file); // Append files to formData with the same field name
        });

        await dispatch(
          UploadProjectFile({
            formData: formData,
            ProjectId: project?.ID.toString()
          })
        ).unwrap();
        await dispatch(getProjectsByid(project?.ID.toString())).unwrap();

        setTimeout(() => {
            setLoading(false);
            toast.success(
              `${
                fileList?.length > 1 ? "files" : "file"
              } Uploaded succesfully`
            );
          }, 2000);
      }
    } catch (error: any) { // Explicitly type error
      toast.error("Failed to Upload Files", {
        description: error.error
      });
    }
  };

  const removeFile = (id: string) => {
    setFiles(files.filter((file) => file.id !== id));
    toast.success("File deleted successfully");
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const milestoneProgress = 75;
  const taskProgress = 60;
  const overallProgress = Math.round((milestoneProgress + taskProgress) / 2);

  const shouldTruncate = project?.description.length > 500;
  const truncatedDescription = shouldTruncate
    ? project?.description.slice(0, 200) + "..."
    : project?.description;
  const handleUpdateLocation = (values: any) => {
    toast.success("Location details updated successfully");
    setIsEditing(false);
  };
  
  

  const handleThumbnailUpdate = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedProject((prev) => ({
          ...prev,
          thumbnail: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
      toast.success("Thumbnail updated successfully");
    }
  };

  const handleThumbnailDelete = () => {
    setEditedProject((prev) => ({
      ...prev,
      thumbnail: undefined
    }));
    toast.success("Thumbnail deleted successfully");
  };

  const handleStaffAdd = (value: string) => {
    const parsed = JSON.parse(value); // { id: number, username: string }

    const alreadyExists = selectedStaffs.find((a) => a?.id === parsed.id);

    if (alreadyExists) {
      toast("Staff already added", {
        description: `${parsed.username} is already in the list.`,
        style: { backgroundColor: "#facc15", color: "#000" }, // Tailwind yellow-400
        duration: 3000
      });
    } else {
      setSelectedStaffs((prev) => [...prev, parsed]);
      toast.success("Staff added", {
        description: `${parsed.username} has been added.`
      });
    }
  };

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedStaffs((prev) => prev.filter((a) => a.id !== assigneeId));
    toast.success("Staff removed successfully");
  };

  // Handle add engineer
  const handleEngineerAdd = (value: string) => {
    const parsed = JSON.parse(value); // { id, username }
    const alreadyExists = selectedEngineers.find((a) => a.id === parsed.id);

    if (alreadyExists) {
      toast("Engineer already added", {
        description: `${parsed.username} is already in the list.`,
        style: { backgroundColor: "#facc15", color: "#000" },
        duration: 3000
      });
    } else {
      setSelectedEngineers((prev) => [...prev, parsed]);
      toast.success("Engineer added", {
        description: `${parsed.username} has been added.`
      });
    }
  };

  // Handle remove engineer
  const handleEngineerRemove = (assigneeId: number) => {
    setSelectedEngineers((prev) => prev.filter((a) => a.id !== assigneeId));
    toast.success("Engineer removed successfully");
  };

  const getStaffsData = async () => {
    try {
      await dispatch(getStaffs(project?.ID.toString())).unwrap();
    } catch (error) {
      console.error("error", error);
    }
  };

  const getEngineerData = async () => {
    try {
      await dispatch(getFieldEngineers()).unwrap();
    } catch (error) {
      console.error("error", error);
    }
  };

  const getAsigneesData = async () => {
    if (project?.contractorID) {
      await dispatch(getAsignees(project?.contractorID.toString())).unwrap();
    }
  };
  const getFundingAgencies = async () => {
    await dispatch(getAllAgencies()).unwrap();
  };
  const getContractorData = async () => {
    await dispatch(getContractors()).unwrap();
  };

  useEffect(() => {
    setEditedProject(project);
    setEditedDescription(project.description);
    setEditedTotalFund(Number(project.fundAllocation) || '');
    getStaffsData();
    getEngineerData();
    getAsigneesData();
    getFundingAgencies();
    getContractorData();
  }, [project]);

  useEffect(() => {
    if (editedProject?.siteEngineers) {
      const engineers = editedProject.siteEngineers.map((user) => ({
        id: user.ID,
        username: user.username,
        email: user.email,
        phone_number: user.phone_number,
        profileImage:user?.profile_image?`${apiBaseUrl}/files/${user.profile_image}`:userTemp,
        role: user?.role?.name ||""
      }));
      setSelectedEngineers(engineers);
    }
  }, [editedProject, apiBaseUrl]); // Added apiBaseUrl to dependencies

  useEffect(() => {
    setEditedProject((pre) => ({
      ...pre,
      staffs: stafflist
    }));

    if (stafflist && stafflist.length > 0) {
      setSelectedStaffs(
        stafflist.map((user) => ({
          id: user?.ID,
          username: user?.username,
          email: user?.email,
          phone_number: user?.phone_number,
          profileImage:user?.profile_image ?`${apiBaseUrl}/files/${user?.profile_image}`: userTemp
        }))
      );
    }
  }, [stafflist, apiBaseUrl]); // Added apiBaseUrl to dependencies


  return (
    <div className="grid grid-cols-1 gap-6">
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} className="w-full max-w-[60vw] h-[60vh]">

          <div>
            <img
              className="w-full rounded h-[55vh] object-contain"
              src={image}
              alt=""
            />
          </div>

        </DialogContent>
      </Dialog>
      <Dialog open={isAffectDialogOpen} onOpenChange={setIsAffectDialogOpen}>
        <DialogContent
          className="w-full max-w-[45vw] h-auto [&>button.absolute]:hidden"
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <div className="p-6 space-y-5 text-sm">
            <div className="flex items-start gap-3 text-yellow-800 bg-yellow-100 border-l-4 border-yellow-500 p-4 rounded-md shadow-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mt-0.5 text-yellow-600 flex-shrink-0"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.68-1.36 3.445 0l6.518 11.593c.75 1.334-.213 2.984-1.723 2.984H3.462c-1.51 0-2.473-1.65-1.723-2.984L8.257 3.1zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-.25-5.25a.75.75 0 00-1.5 0v3.5a.75.75 0 001.5 0v-3.5z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <span className="font-semibold text-lg">Warning:</span>{" "}
                <p className="inline">{AffectStart?.message}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-3 text-base">Tasks:</h4>
                <ul className="space-y-2">
                  {AffectStart?.tasks?.map((task, index) => (<li key={index} className="flex items-center text-gray-700">
                    <span className="inline-block w-2 h-2 mr-2 bg-blue-500 rounded-full flex-shrink-0"></span>
                    <span>{task}</span>
                  </li>))}

                </ul>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-3 text-base">Milestones:</h4>
                <ul className="space-y-2">
                  {AffectStart?.milestones?.map((mileston, index) => (<li key={index} className="flex items-center text-gray-700">
                    <span className="inline-block w-2 h-2 mr-2 bg-green-500 rounded-full flex-shrink-0"></span>
                    <span>{mileston}</span>
                  </li>))}

                </ul>
              </div>
            </div>
            <div>*If changes are confirmed, please manually correct the Start Date and End Date of all affected tasks and milestones.</div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-4">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                onClick={() => {
                  handleInputChange("startDate", oldStartDate)
                  setStartDateInput(oldStartDate ? new Date(oldStartDate) : null)
                  setSelectedStartDate(null)
                  setIsAffectDialogOpen(false)
                }}

              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                onClick={() => {
                  const updateDate = selectedStartDate ? selectedStartDate.toISOString() : undefined
                  handleInputChange("startDate", updateDate)
                  setSelectedStartDate(null)
                  setIsAffectDialogOpen(false)
                }}
              >
                Confirm Changes
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAffectendDialogOpen} onOpenChange={setIsAffectendDialogOpen}>
        <DialogContent
          className="w-full max-w-[45vw] h-auto [&>button.absolute]:hidden"
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <div className="p-6 space-y-5 text-sm">
            <div className="flex items-start gap-3 text-yellow-800 bg-yellow-100 border-l-4 border-yellow-500 p-4 rounded-md shadow-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mt-0.5 text-yellow-600 flex-shrink-0"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.68-1.36 3.445 0l6.518 11.593c.75 1.334-.213 2.984-1.723 2.984H3.462c-1.51 0-2.473-1.65-1.723-2.984L8.257 3.1zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-.25-5.25a.75.75 0 00-1.5 0v3.5a.75.75 0 001.5 0v-3.5z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <span className="font-semibold text-lg">Warning:</span>{" "}
                <p className="inline">{Affectend?.message}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-3 text-base">Tasks:</h4>
                <ul className="space-y-2">
                  {Affectend?.tasks?.map((task, index) => (<li key={index} className="flex items-center text-gray-700">
                    <span className="inline-block w-2 h-2 mr-2 bg-blue-500 rounded-full flex-shrink-0"></span>
                    <span>{task}</span>
                  </li>))}

                </ul>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                <h4 className="font-semibold text-gray-800 mb-3 text-base">Milestones:</h4>
                <ul className="space-y-2">
                  {Affectend?.milestones?.map((mileston, index) => (<li key={index} className="flex items-center text-gray-700">
                    <span className="inline-block w-2 h-2 mr-2 bg-green-500 rounded-full flex-shrink-0"></span>
                    <span>{mileston}</span>
                  </li>))}

                </ul>
              </div>
            </div>
            <div>*If changes are confirmed, please manually correct the Start Date and End Date of all affected tasks and milestones.</div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-4">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                onClick={() => {
                  handleInputChange("endDate", oldEndDate)
                  setEndDateInput(oldEndDate ? new Date(oldEndDate) : null)
                  setSelectedEndDate(null)
                  setIsAffectendDialogOpen(false)
                }}

              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                onClick={() => {
                  const updateDate = selectedEndDate ? selectedEndDate.toISOString() : undefined
                  handleInputChange("endDate", updateDate)
                  setSelectedEndDate(null)
                  setIsAffectendDialogOpen(false)
                }}
              >
                Confirm Changes
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>


      {(isFieldEngineerOpen || isPopoverOpen || isStaffPopoverOpen || isContractorPopoverOpen) && (
        <div
          onClick={() => {
            SetIsFieldEngineerOpen("");
            setIsStaffsPopoverOpen("");
            setIsPopoverOpen(false);
            setIsContractorPopoverOpen(false); // Close contractor popover
          }}
          className=" z-1 fixed top-0 right-0 w-full h-full"
        ></div>
      )}
      <div className="flex justify-between">
        <h2 className="text-xl font-semibold mb-4">Project Information</h2>
        <div className="flex items-center gap-2">
          {!isEditing&&permissions["Project Management"]?.find(
                      (permission) => permission?.Permissions.name == "can delete project"
                    )?.permission &&
                      project?.isActive && (
                        <TooltipProvider delayDuration={1}>
                          <Tooltip >
                            <TooltipTrigger asChild>
                              <button
                                className="text-white bg-red-600/80 rounded-md p-1.5 hover:bg-red-800/90 "
                                onClick={() => setShowDeleteDialog(true)}
                              >
                                <div className="flex items-center gap-1 text-sm">
                                  <Trash2 className="h-4 w-4" />Delete
                                </div>
                                
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete Project</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
           {permissions["Project Management"]?.find(
          (permission) => permission?.Permissions.name == "can update project"
        )?.permission && (
            <div className="flex gap-2">
              {isEditing && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex items-center gap-1 h-8 px-3"
                  onClick={() => navigate(0)}
                >
                  Cancel
                </Button>
              )}
              {permissions["Project Management"]?.find((permission)=>permission?.Permissions?.name=="can update project")?.permission &&<Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1 highlight-button h-8 px-3"
                onClick={handleEditToggle}
              >
                {loading ? (
                  <>
                    Saving
                    <Loader2 className="w-3 h-3 animate-spin" />
                  </>
                ) : isEditing ? (
                  <>
                    <Check className="w-3 h-3" />
                    Save
                  </>
                ) : (
                  <>
                    <Edit2 className="w-3 h-3" />
                    Edit
                  </>
                )}
              </Button>}
            </div>
          )}
        </div>
       
      </div>
      {/* Progress Indicators */}
      <div className="grid  grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6  glass-card hover:shadow-lg transition-all duration-300">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-lg">Overall Progress</span>
              <span className="font-medium text-lg">
                {parseFloat(project?.projectProgress?.replace("%", ""))}%
              </span>
            </div>
            <div className="relative pt-1">
              <Progress
                value={parseFloat(project?.projectProgress?.replace("%", ""))}
                className="h-3 rounded-full "
              />
            </div>
          </div>
        </Card>
        <Card className="p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="space-y-4 ">
            <div className="flex justify-between items-center">
              <span className="font-medium text-lg">Milestones</span>
              <span className="font-medium text-lg">
                {parseFloat(project?.milestoneProgress)}%
              </span>
            </div>
            <Progress
              value={parseFloat(project?.milestoneProgress)}
              className="h-3 rounded-full "
            >
              <div
                className="bg-blue-500 h-full"
                style={{ width: `${milestoneProgress}%` }}
              />
            </Progress>
          </div>
        </Card>
        {/* <Card className="p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-lg">Tasks</span>
              <span className="font-medium text-lg">{taskProgress}%</span>
            </div>
            <div className="relative pt-1">
              <Progress
                value={taskProgress}
                className="h-3 rounded-full "
              />
            </div>
          </div>
        </Card> */}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Project Overview Card */}

        <div className="lg:col-span-7   p-6  duration-300">
          {(isFieldEngineerOpen || isPopoverOpen || isStaffPopoverOpen || isContractorPopoverOpen) && (
            <div
              onClick={() => {
                SetIsFieldEngineerOpen("");
                setIsStaffsPopoverOpen("");
                setIsPopoverOpen(false);
                setIsContractorPopoverOpen(false);
              }}
              className=" z-10 fixed top-0 right-0 w-full h-full"
            ></div>
          )}
          <div className="flex flex-col  space-y-6">
            {/* Thumbnail Section */}
            <div className="relative">
              {project?.projectThumbnail || editedProject?.projectThumbnail ? (
                <div className="relative w-full h-64 rounded-lg overflow-hidden">
                  <img
                    src={
                      editedProject?.projectThumbnail ||
                      project?.projectThumbnail
                    }
                    alt={`${project.name} thumbnail`}
                    className="w-full h-full object-cover"
                  />
                  {isEditing && (
                    <div className="absolute top-4 right-4 flex gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() =>
                                document
                                  .getElementById("thumbnail-upload")
                                  ?.click()
                              }
                              className="h-8 w-8 bg-white hover:bg-white/90"
                            >
                              <Upload className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Update thumbnail</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={handleThumbnailDelete}
                              className="h-8 w-8 bg-white hover:bg-white/90"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete thumbnail</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  )}
                </div>
              ) : (
                <div className=" w-full h-full dark:bg-gray-800 flex items-center justify-center rounded-lg overflow-hidden">
                  {/* <img
                    src="https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a"
                    alt="Default construction project thumbnail"
                    className="w-full h-full object-cover"
                  /> */}
                  <Carousel
                    height="256px"
                    setIsDialogOpen={setIsDialogOpen}
                    setImage={setImage}
                    images={images}
                  />
                  {/* <div className="absolute px-2 bg-black/20 rounded flex items-center justify-center">
                    <span className="text-white text-lg font-medium">
                      Construction in Progress
                    </span>
                  </div> */}
                </div>
              )}
              <input
                type="file"
                id="thumbnail-upload"
                className="hidden"
                accept="image/*"
                onChange={handleThumbnailUpdate}
              />
            </div>

            {/* Project Title and Description */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-3xl font-bold">{editedProject?.name}</h2>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex md:hidden items-center gap-1 highlight-button h-8 px-3"
                  onClick={handleEditToggle}
                >
                  {isEditing ? (
                    <>
                      <Check className="w-3 h-3" />
                      Save
                    </>
                  ) : (
                    <>
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </>
                  )}
                </Button>
              </div>
              <div className="relative">
                {isEditing ? (
                  <div className="space-y-4">
                    <Textarea
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      className="min-h-[200px] text-base leading-relaxed resize-none"
                      placeholder="Enter project description..."
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div className="flex-1">
                        <p className="text-base text-muted-foreground leading-relaxed">
                          {isDescriptionExpanded || !shouldTruncate
                            ? project?.description
                            : truncatedDescription}
                        </p>

                        {shouldTruncate && (
                          <Button
                            variant="link"
                            onClick={() =>
                              setIsDescriptionExpanded(!isDescriptionExpanded)
                            }
                            className="mt-2 h-auto p-0 text-sm font-medium text-primary hover:no-underline"
                          >
                            {isDescriptionExpanded ? "Show Less" : "Read More"}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">
                    Time Allocated
                  </span>

                  <p className="text-lg font-semibold mt-1">
                    {editedProject?.timeAllocated}
                  </p>
                </div>
             <div>
  <span className="text-sm font-medium text-muted-foreground">
    Funding Agency
  </span>
  {isEditing ? (
    <Select
      value={editedProject?.fundingAgency}
      onValueChange={(value) => {
        handleInputChange("fundingAgency", value);
      }}
    >
      <SelectTrigger className="mt-1">
        <SelectValue placeholder="Select Agency" />
      </SelectTrigger>
      <SelectContent>
        {/*
          SCROLLABLE CONTAINER:
          Set a max height (e.g., max-h-[250px]) and allow vertical scrolling (overflow-y-auto).
          This ensures the list scrolls while the input section below remains visible.
        */}
        <div className="max-h-[250px] overflow-y-auto">
          {fundingAgencies?.map((agency, index) => (
            <SelectItem key={index} value={agency.name}>
              {agency.name}
            </SelectItem>
          ))}
        </div>
        
        {/*
          FIXED INPUT/BUTTON SECTION:
          This div is outside the scrollable container, fixing it to the bottom
          of the Select menu's visible area.
        */}
        <div className="flex gap-2 p-2 border-t border-gray-100">
          <Input
            placeholder="Add new funding agency"
            value={newAgency}
            onChange={(e) => setNewAgency(e.target.value)}
            className="flex-1"
            
            // FIX: Stop keyboard events from propagating to the Select component
            onKeyDown={(e) => {
                e.stopPropagation();
            }}
          />
          <Button type="button" onClick={handleAddAgency} className="shrink-0">
            Add
          </Button>
        </div>
      </SelectContent>
    </Select>
  ) : (
    <p className="text-lg font-semibold">
      {editedProject?.fundingAgency || "N/A"}
    </p>
  )}
</div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">
                    Expected Completion
                  </span>
                  {editedProject?.endDate &&
                    editedProject?.endDate !== "0001-01-01T00:00:00Z" ? (
                    <p className="text-lg font-semibold mt-1">
                      {format(new Date(editedProject?.endDate), "PPP")}
                    </p>
                  ) : (
                    <p className="text-lg font-semibold">N/A</p>
                  )}
                </div>
              </div>
            </div>

            {/* Project Details Table */}
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium w-1/3">Status</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Select
                        value={editedProject?.status}
                        onValueChange={(value) =>
                          handleInputChange("status", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="InProgress">
                            In Progress
                          </SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                          <SelectItem value="OnHold">On Hold</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      editedProject?.status || "N/A"
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Priority</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Select
                        value={editedProject?.priority}
                        onValueChange={(value) =>
                          handleInputChange("priority", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      editedProject?.priority || "N/A"
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Total Fund Allocated</TableCell>
                  <TableCell>
                    {isEditing ? (
                       <Input
                       type="number"
                       value={editedTotalFund}
                       onChange={(e) => {
                         const value = e.target.value;
                         setEditedTotalFund(value === '' ? '' : Number(value));
                       }}
                       onKeyDown={(event) => {
                         // Allow digits (0-9), backspace, delete, tab, and arrow keys
                         // This ensures basic navigation and correction work
                         if (
                           !/[0-9]/.test(event.key) && // Not a digit
                           event.key !== "Backspace" && // Allow Backspace
                           event.key !== "Delete" && // Allow Delete
                           event.key !== "Tab" && // Allow Tab
                           !event.key.startsWith("Arrow") // Allow arrow keys
                         ) {
                           event.preventDefault();
                         }

                         // Prevent typing '0' as the first digit if the field is empty or only '0'
                         // And ensure the first digit is not 0 if there are other digits
                         if (
                           event.key === "0" &&
                           (event.currentTarget.value === "" || event.currentTarget.value === "0")
                         ) {
                           event.preventDefault();
                         }
                       }}
                       className="mt-1"
                     />
                    ) : (
                      editedProject?.totalFundAllocation?.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) || "N/A"
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Start Date</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <DatePicker
                      
                        selected={startDateInput}
                        onChange={(date: Date | null) => {
                          setStartDateInput(date);
                          setSelectedStartDate(date);
                        }}
                        onCalendarClose={async () => {
                          if (selectedStartDate) {
                            try {
                              const response = await dispatch(
                                getProjectAffectingStart({
                                  date: selectedStartDate.toISOString(),
                                  projectId: project?.ID?.toString(),
                                })
                              ).unwrap();

                              if (
                                response?.message?.message ===
                                "No tasks or milestones affected by new start date."
                              ) {
                                handleInputChange("startDate", selectedStartDate.toISOString());
                              } else {
                                setIsAffectDialogOpen(true);
                              }
                            } catch (error) {
                              console.error("Error checking date impact:", error);
                            }
                          }
                        }}
                        dateFormat="PPP"
                        className="w-full p-2 border rounded-md dark:bg-background"
                      />
                    ) : editedProject?.startDate &&
                      editedProject?.startDate !== "0001-01-01T00:00:00Z" ? (
                      format(new Date(editedProject?.startDate), "PPP")
                    ) : (
                      "N/A"
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">End Date</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <DatePicker
                        selected={endDateInput}
                        onChange={(date: Date | null) => {
                          setEndDateInput(date);
                          setSelectedEndDate(date);
                        }}
                        onCalendarClose={async () => {
                          if (selectedEndDate) {
                            try {
                              const response = await dispatch(
                                getProjectAffectingEnd({
                                  date: selectedEndDate.toISOString(),
                                  projectId: project?.ID?.toString(),
                                })
                              ).unwrap();

                              if (
                                response?.message?.message ===
                                "No tasks or milestones affected by new end date."
                              ) {
                                handleInputChange("endDate", selectedEndDate.toISOString());
                              } else {
                                setIsAffectendDialogOpen(true);
                              }
                            } catch (error) {
                              console.error("Error checking date impact:", error);
                            }
                          }
                        }}
                        dateFormat="PPP"
                        className="w-full p-2 border rounded-md dark:bg-background"
                      />
                    ) : editedProject?.endDate &&
                      editedProject?.endDate !== "0001-01-01T00:00:00Z" ? (
                      format(new Date(editedProject.endDate), "PPP")
                    ) : (
                      "N/A"
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Contractor</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Select
                        value={editedProject?.contractor?.ID?.toString()}
                        onValueChange={(value) => {
                          handleContractorChange("contractor", value);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Contractor" />
                        </SelectTrigger>
                        <SelectContent>
                          {ContactorList?.map((contractor, index) => (
                            <SelectItem
                              key={index}
                              value={contractor?.ID?.toString()}
                            >
                              {contractor.username}
                            </SelectItem>
                          ))}
                          {!ContactorList&&((
                            <div className="flex items-center justify-center text-sm">Contractors not Available</div>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="relative">
                        <Popover>
                          <Popover.Button
                            onClick={() => {
                              if (editedProject?.contractor?.username) {
                                setIsPopoverOpen(false);
                                SetIsFieldEngineerOpen("");
                                setIsStaffsPopoverOpen("");
                                toggleContractorPopover();
                              }
                            }}
                            className="cursor-pointer px-2 py-1 bg-blue-100 dark:text-gray-800 rounded-full"
                          >
                            {editedProject?.contractor?.username || "Contractor not Assigned"}
                          </Popover.Button>

                          {isContractorPopoverOpen && editedProject?.contractor?.username && (
                            <Popover.Panel
                              static
                              className="absolute z-40 bg-white border p-4 shadow-lg rounded-md min-w-64 right-0 mr-[5px] top-0 -translate-y-full"
                            >
                              <div className="flex items-center space-x-3">
                                {editedProject.contractor?.profile_image ? (
                                  <img
                                    src={`${apiBaseUrl}/files/${editedProject.contractor.profile_image}`}
                                    alt="Contractor"
                                    className="w-12 h-12 rounded-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = userTemp; // Fallback to userTemp
                                    }}
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-semibold text-lg uppercase">
                                    {editedProject.contractor?.username?.[0] || "?"}
                                  </div>
                                )}
                                <div>
                                  <p className="font-semibold">
                                    {editedProject?.contractor?.username}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {editedProject.contractor?.role?.name || "Contractor"}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Email: {editedProject.contractor?.email}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Contact :{" "}
                                    {editedProject.contractor?.phone_number}
                                  </p>
                                </div>
                              </div>
                            </Popover.Panel>
                          )}
                        </Popover>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">
                    Regional Manager
                  </TableCell>
                  <TableCell className="relative">
                    {" "}
                    {/* Make the parent container relative */}
                    <Popover>
                      <Popover.Button
                        onClick={() => {
                          SetIsFieldEngineerOpen("");
                          setIsStaffsPopoverOpen("");
                          setIsContractorPopoverOpen(false); // Close contractor popover
                          if(editedProject?.regionalHead?.username){
                          setIsPopoverOpen((prev) => !prev);
                          }
                        }}
                        className="cursor-pointer px-2 py-1 bg-blue-100 dark:text-gray-800 rounded-full"
                      >
                        {editedProject?.regionalHead?.username ||
                          "Regional Manager Not Assigned"}
                      </Popover.Button>

                      {/* Popover content - Positioned above with 5px right margin */}
                      {isPopoverOpen && (
                        <Popover.Panel
                          static
                          className="absolute z-40 bg-white border p-4 shadow-lg rounded-md w-64 right-0 mr-[5px] top-0 -translate-y-full"
                        >
                          <div className="flex items-center space-x-3">
                              {editedProject.regionalHead?.profile_image ? (
                                  <img
                                    src={`${apiBaseUrl}/files/${editedProject.regionalHead.profile_image}`}
                                    alt="regionalHead"
                                    className="w-12 h-12 rounded-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = userTemp; // Fallback to userTemp
                                    }}
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-semibold text-lg uppercase">
                                    {editedProject.contractor?.username?.[0] || "?"}
                                  </div>
                                )}
                            <div>
                              <p className="font-semibold">
                                {editedProject?.regionalHead?.username ||
                                  "John Smitefefh"}
                              </p>
                              <p className="text-sm text-gray-500">
                                Regional Manager
                              </p>
                              <p className="text-sm text-gray-500">
                                Email: {editedProject.regionalHead?.email}
                              </p>
                              <p className="text-sm text-gray-500">
                                Contact :{" "}
                                {editedProject.regionalHead?.phone_number}
                              </p>
                            </div>
                          </div>
                        </Popover.Panel>
                      )}
                    </Popover>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Kitfra Engineers</TableCell>
                  <TableCell className="relative flex">
                    {/* Make the parent container relative */}
                    <div className="flex  w-full gap-2 flex-wrap">
                      {isEditing && (
                        <Select onValueChange={handleEngineerAdd}>
                          <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Add assignee" />
                          </SelectTrigger>
                          <SelectContent>
                            {engineerList?.map((agency, index) => (
                              <SelectItem
                                key={index}
                                value={JSON.stringify({
                                  id: agency?.ID,
                                  username: agency?.username
                                })}
                              >
                                {agency?.username}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}

                      {selectedEngineers?.length == 0 ? (
                        <p>No Kitfra Engineers Assigned in this project</p>
                      ) : (
                        selectedEngineers.map((item, index) => (
                          <div key={item.id} className="mt-2">
                            <Popover className="w-full">
                              <Popover.Button
                                onClick={() => {
                                  if (!isEditing)
                                    toggleEngineerPopover(index.toString());
                                }}
                                className="cursor-pointer w-full flex"
                              >
                                <div className="w-full flex">
                                  {isEditing ? (
                                    <div className="flex items-center gap-2 bg-blue-100 dark:text-gray-800 px-3 py-1 rounded-full">
                                      <span className="text-sm">
                                        {item.username}
                                      </span>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-5 w-5"
                                        onClick={() =>
                                          handleEngineerRemove(item.id)
                                        }
                                      >
                                        <UserMinus className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <span
                                      className={`px-3 py-1 rounded-full text-nowrap ${isFieldEngineerOpen === index.toString()
                                        ? "bg-blue-100 dark:text-gray-800"
                                        : "bg-blue-100 text-foreground dark:text-gray-800"
                                        }`}
                                    >
                                      {item.username || "N/A"}
                                    </span>
                                  )}
                                </div>
                              </Popover.Button>

                              {isFieldEngineerOpen === index.toString() && (
                                <Popover.Panel
                                  static
                                  className="absolute z-40 bg-card border p-4 shadow-lg rounded-md w-64 right-0 mr-[5px] top-0 -translate-y-full"
                                >
                                  <div className="flex items-center space-x-3">
                                    <img
                                      src={item.profileImage}
                                      alt="Engineer Avatar"
                                      className="w-12 h-12 rounded-full"
                                    />
                                    <div>
                                      <p className="font-semibold">
                                        {item.username}
                                      </p>
                                      <p className="text-sm text-gray-500">
                                        {item?.role|| "Site Engineer"}
                                      </p>
                                      <p className="text-sm text-gray-500">
                                        {item.email}
                                      </p>
                                      <p className="text-sm text-gray-500">
                                        {item.phone_number}
                                      </p>
                                    </div>
                                  </div>
                                </Popover.Panel>
                              )}
                            </Popover>
                          </div>
                        ))
                      )}
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Staffs</TableCell>
                  <TableCell className="relative flex">
                    {" "}
                    {/* Make the parent container relative */}
                    <div className="flex  w-full gap-2 flex-wrap">
                      {/* {isEditing&&<Select onValueChange={handleStaffAdd}>
                        <SelectTrigger className="w-[200px]">
                          <SelectValue placeholder="Add assignee" />
                        </SelectTrigger>
                        <SelectContent>
                          {AsigneesList?.map((agency, index) => (
                            <SelectItem
                              key={index}
                              value={JSON.stringify({
                                id: agency?.ID,
                                username: agency?.username
                              })}
                            >
                              {agency?.username}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>} */}
                      {selectedStaffs?.length == 0 ? (
                        <p>No staffs Assigned in this project</p>
                      ) : (
                        selectedStaffs.map((item, index) => {
                          return (
                            <div key={index} className="">
                              <Popover className="w-full">
                                <Popover.Button
                                  onClick={() => {
                                    if (!isEditing) {
                                      toggleStaffPopover(index.toString());
                                    }
                                  }}
                                  className="cursor-pointer w-full flex"
                                >
                                  <div className="w-full flex">
                                    {/* {isEditing ? (
                                    <div
                                      key={item?.id}
                                      className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                                    >
                                      <span className="text-sm">
                                        {item?.username}
                                      </span>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-5 w-5"
                                        onClick={() =>
                                          handleAssigneeRemove(item?.id)
                                        }
                                      >
                                        <UserMinus className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ) : ( */}
                                    <span
                                      className={`  ${isStaffPopoverOpen.toString() ==
                                        index.toString()
                                        ? "bg-blue-100 dark:text-gray-800"
                                        : "bg-blue-100 text-foreground dark:text-gray-800"
                                        } px-3 py-1 text-nowrap rounded-full`}
                                    >
                                      {item?.username || "N/A"}
                                    </span>
                                    {/* )} */}
                                  </div>
                                </Popover.Button>

                                {/* Popover content - Positioned above with 5px right margin */}
                                {isStaffPopoverOpen.toString() ==
                                  index.toString() && (
                                    <Popover.Panel
                                      static
                                      className="absolute z-40 bg-card border p-4 shadow-lg rounded-md w-64 right-0 mr-[5px] top-0 -translate-y-full"
                                    >
                                      <div className="flex items-center space-x-3">
                                        <img
                                          src={item.profileImage}
                                          alt="Regional Head"
                                          className="w-12 h-12 rounded-full"
                                          onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = userTemp; // Fallback to userTemp
                                          }}
                                        />
                                        <div>
                                          <p className="font-semibold">
                                            {item?.username}
                                          </p>
                                          <p className="text-sm text-gray-500">
                                            Staff
                                          </p>
                                          <p className="text-sm text-gray-500">
                                            {item?.email}
                                          </p>
                                          <p className="text-sm text-gray-500">
                                            {item.phone_number}
                                          </p>
                                        </div>
                                      </div>
                                    </Popover.Panel>
                                  )}
                              </Popover>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Location Card with Map */}
        <div className="lg:col-span-5 p-6 pt-2 duration-300">
          {(isFieldEngineerOpen || isPopoverOpen || isStaffPopoverOpen || isContractorPopoverOpen) && (
            <div
              onClick={() => {
                SetIsFieldEngineerOpen("");
                setIsStaffsPopoverOpen("");
                setIsPopoverOpen(false);
                setIsContractorPopoverOpen(false);
              }}
              className=" z-10 fixed top-0 right-0 w-full h-full"
            ></div>
          )}
          {/* <div className="flex justify-between items-center mb-4">
           
            <div className="flex gap-2">
              {isEditing && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex items-center gap-1 h-8 px-3"
                  onClick={() => navigate(0)}
                >
                  Cancel
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1 highlight-button h-8 px-3"
                onClick={handleEditToggle}
              >
                {isEditing ? (
                  <>
                    <Check className="w-3 h-3" />
                    Save
                  </>
                ) : (
                  <>
                    <Edit2 className="w-3 h-3" />
                    Edit
                  </>
                )}
              </Button>
            </div>
          </div> */}
          <div className="relative space-y-4 ">
            <div className="absolute left-0 bg-white/50 right-0  top-0 z-20 pl-5 rounded-t-xl p-2 ">
              <h3 className="text-xl text-gray-600 font-bold">
                Project Location
              </h3>
            </div>

            <div className="h-[500px] z-10 rounded-lg overflow-hidden mt-12">
              {" "}
              {/* Adjusted margin-top to make space for the header */}
              <div ref={mapContainer} className="w-full h-full" />
            </div>

            {isEditing ? (
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleUpdateLocation)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <Input {...field} placeholder="Enter address" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <Input {...field} placeholder="Enter city" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="district"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>District</FormLabel>
                        <Input {...field} placeholder="Enter district" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <Input {...field} placeholder="Enter state" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <Input {...field} placeholder="Enter country" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postal Code</FormLabel>
                        <Input {...field} placeholder="Enter postal code" />
                      </FormItem>
                    )}
                  />
                  {/* <Button type="submit" className="w-full">
                    Save Location
                  </Button> */}
                </form>
              </Form>
            ) : (
              <>
                <p>
                  <span className="font-medium">Address:</span>{" "}
                  {form.getValues().address || "N/A"}
                </p>
                <p>
                  <span className="font-medium">City:</span>{" "}
                  {form.getValues().city || "N/A"}
                </p>
                <p>
                  <span className="font-medium">District:</span>{" "}
                  {form.getValues().district || "N/A"}
                </p>
                <p>
                  <span className="font-medium">State:</span>{" "}
                  {form.getValues().state || "N/A"}
                </p>
                <p>
                  <span className="font-medium">Country:</span>{" "}
                  {form.getValues().country || "N/A"}
                </p>
                <p>
                  <span className="font-medium">Postal Code:</span>{" "}
                  {form.getValues().postalCode || "N/A"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className=" gap-6">
        <div className="lg:col-span-12">{/* Left column content if any */}</div>
        <div className="lg:col-span-5 space-y-6">
          {/* File Upload Section */}
          <Card
            id="project-files"
            className="p-6 bg-card border hover:shadow-lg transition-all duration-300"
          >
            {(isFieldEngineerOpen || isPopoverOpen || isStaffPopoverOpen || isContractorPopoverOpen) && (
              <div
                onClick={() => {
                  SetIsFieldEngineerOpen("");
                  setIsStaffsPopoverOpen("");
                  setIsPopoverOpen(false);
                  setIsContractorPopoverOpen(false);
                }}
                className=" z-10 fixed top-0 right-0 w-full h-full"
              ></div>
            )}
            <FileUploadBox
              files={project?.projectFiles}
              onUpload={handleFileUpload}
              onDelete={removeFile}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}