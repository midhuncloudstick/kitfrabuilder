import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  CalendarIcon,
  ChevronDown,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  UserMinus
} from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import LocationPicker from "@/components/LocationPicker";
import { countries, getStatesByCountry } from "@/utils/locationData";
import Header from "@/components/Header";
import FileUploadBox, { CustomFile } from "@/components/FileUploadBox";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import FileUploadProject from "@/components/FileUploadProject";
import { useDispatch } from "react-redux";
import {
  cancelProject,
  CreatenewProject,
  getContractors,
  getFieldEngineers,
  saveAsDraft,
  saveProjectData,
  updateProject
} from "@/redux/slices/projectSlice";
import { AppDispatch } from "@/redux/store";
import { useAppSelector } from "@/redux/hooks";
import { CreatenewAgency, getAllAgencies } from "@/redux/slices/agenciesSlice";

const CreateProject = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [agencies, setAgencies] = useState([]);
  const [newAgency, setNewAgency] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("IN");
  const [availableStates, setAvailableStates] = useState<
    { name: string; code: string }[]
  >([]);
  const [darkMode, setDarkMode] = useState(false);
  const fundingAgencies = useAppSelector((state) => state.agencies?.agencies);
  const ContactorList = useAppSelector((state) => state.project?.contractors);
  const [loading, setLoading] = useState(false);
  const FieldEngineerList = useAppSelector(
    (state) => state.project?.FieldEngineer
  );

  const [error, setError] = useState({
    name: ""
  })


  const Storedprojectfiles = useAppSelector(
    (state) => state.project?.projectFiles
  );
  const storedprojectfilePreview = useAppSelector(
    (state) => state.project?.previewprojectFiles
  );
  const savedproject = useAppSelector(
    (state) => state?.project?.savedProject?.project
  );
  const draftedproject = useAppSelector((state) => state?.project?.drafted);

  // const storedProject = localStorage.getItem("projectData")
  // let savedproject;

  // if (storedProject) {
  //    savedproject = (JSON.parse(storedProject)).project;
  // }
  const [postalSetByCode, setPostalSetByCode] = useState(false);
  const [files, setFiles] = useState<CustomFile[]>(
    storedprojectfilePreview || []
  );
  const [Uploadfiles, setUploadfiles] = useState<File[]>(
    Storedprojectfiles || []
  );

  const savedEngineers =
    savedproject?.siteEngineerIDs?.map((engineerId: number) => {
      const engineer = FieldEngineerList?.find((e) => e.ID === engineerId);
      return engineer ? { id: engineer.ID, username: engineer.username } : null;
    }) || [];

  const [selectedEngineers, setSelectedEngineers] = useState<
    { id: number; username: string }[]
  >(savedEngineers || []);

  // const [contractors, setContractors] = useState<number[]>([null]); // Start with one contractor field

  // const addContractor = () => {
  //   setContractors((prev) => [...prev, null]); // Add a new contractor slot
  // };

  // const updateContractor = (index: number, value: number) => {
  //   const updatedContractors = [...contractors];
  //   updatedContractors[index] = value; // Update the contractor at the given index
  //   setContractors(updatedContractors);
  // };

  // const removeContractor = (index: number) => {
  //   const updatedContractors = contractors.filter((_, i) => i !== index); // Remove contractor at the given index
  //   setContractors(updatedContractors);
  // };

  const getFundingAgencies = async () => {
    await dispatch(getAllAgencies()).unwrap();
  };
  const getContractorData = async () => {
    await dispatch(getContractors()).unwrap();
  };
  const getFieldEngineerData = async () => {
    await dispatch(getFieldEngineers()).unwrap();
  };
  useEffect(() => {
    getFundingAgencies();
    getContractorData();
    getFieldEngineerData();
  }, [dispatch]);

  const form = useForm({
    defaultValues: {
      name: savedproject?.name || "",
      description: savedproject?.description || "",
      startDate: savedproject?.startDate || null,
      endDate: savedproject?.endDate || null, // 6 months from now
      priority: savedproject?.priority || "",
      status: savedproject?.status || "",
      contractorID: savedproject?.contractorID?.toString() || "",
      siteEngineerIDs: savedproject?.siteEngineerIDs || [],
      country: savedproject?.country || "",
      state: savedproject?.state || "",
      latitude: savedproject?.latitude || "",
      longitude: savedproject?.longitude || "",
      address: savedproject?.address || "",
      city: savedproject?.city || "",
      district: savedproject?.district || "",
      postalCode: savedproject?.postalCode || "",
      fundAllocation: savedproject?.fundAllocation || "",
      fundingAgency: savedproject?.fundingAgency || ""
    }
  });

  const values = form.getValues()


  useEffect(() => {
    if (selectedCountry) {
      const states = getStatesByCountry(selectedCountry);
      setAvailableStates(states);
      form.setValue("state", ""); // Reset state when country changes
    }
  }, [selectedCountry, form]);

  const handleLocationSelect = useCallback((location) => {
    
    form.setValue("latitude", location?.lngLat[1].toString());
    form.setValue("longitude", location?.lngLat[0].toString());
    form.setValue("address", location?.address || "");
    form.setValue("city", location?.city || "");
    form.setValue("district", location?.district || "");
    form.setValue("state", location?.state || "");
    form.setValue("country", location?.country || "");

    form.setValue("postalCode", location?.postalCode || "");

    if (location?.postalCode) {
      setPostalSetByCode(true);
    } else {
      setPostalSetByCode(false);
    }
  }, [form]);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setThumbnail(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: any) => {

    if (!values.name) {
      setError((prev) => ({
        ...prev,
        name: "Project Name cannot be Empty"
      }));
    }
    // if (data?.postalCode) {
    //   const pincodeRegex = /^[1-9][0-9]{5}$/;

    //   if (!pincodeRegex.test(data.postalCode)) {
    //     toast.error("Invalid pincode format");
    //     // Show error using toast or form.setError
    //     return;
    //   }
    // }

    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(
        ([_, value]) => value !== "" && value !== null && value !== undefined
      )
    );

    // Include contractors in newData
    let updatedData;

    if (cleanedData?.contractorID) {
      updatedData = {
        ...cleanedData,
        contractorID: Number(cleanedData?.contractorID)
      };
    } else {
      updatedData = {
        ...cleanedData
      };
    }


    if (selectedEngineers?.length > 0) {
      updatedData = {
        ...updatedData,
        siteEngineerIDs: selectedEngineers.map((engineer) => engineer?.id)
      };
    } else {
      updatedData = {
        ...updatedData
      };
    }

    const newData = { project: { ...updatedData } };

    const uploadFormData = new FormData();

    Uploadfiles.forEach((file) => {
      uploadFormData.append("project_files", file);
    });

    if (newData?.project?.name) {

      await dispatch(
        saveProjectData({
          data: newData,
          files: Uploadfiles,
          previewFiles: files,
          formData: uploadFormData
        })
      )
        .unwrap()
        .then((res) => {
          navigate("/projects/create/milestone");
        });
    } else {
      toast.error("please Enter a Project Name");
    }

    // navigate("/projects/create/milestone"); // Uncomment if navigation is needed
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newUploadFiles = Array.from(selectedFiles);
    setUploadfiles((prev) => [...prev, ...newUploadFiles]);

    const newFiles: CustomFile[] = newUploadFiles.map((file, index) => ({
      ID: Date.now() + index, // Unique numeric ID for now
      file_name: file.name,
      fileSize: file.size.toString(), // Format size if desired
      fileType: file.type,
      CreatedAt: new Date().toISOString(),
      UpdatedAt: new Date().toISOString(),
      fileStatus: "requested"
    }));

    setFiles((prev) => [...prev, ...newFiles]);
    toast.success("Files uploaded successfully");
  };

  const removeFile = (id: string) => {
    const matchedFile = files.find((f) => f?.ID?.toString() === id);

    setFiles((prev) => prev.filter((file) => file?.ID?.toString() !== id));

    setUploadfiles((prev) =>
      prev.filter((file) => {
        return !(matchedFile && file.name === matchedFile.fileName);
      })
    );

    toast.success("File deleted successfully");
  };

  const handlesaveAsDraft = async () => {
    try {

      if (!values.name) {
        setError((prev) => ({
          ...prev,
          name: "Project Name cannot be Empty"
        }));
      }

      const data = form?.getValues();
      const cleanedData = Object.fromEntries(
        Object.entries(data)?.filter(
          ([_, value]) => value !== "" && value !== null && value !== undefined
        )
      );

      // Include contractors in newData
      let updatedData;

      if (cleanedData?.contractorID) {
        updatedData = {
          ...cleanedData,
          contractorID: Number(cleanedData?.contractorID),
          status: "Draft"
        };
      } else {
        updatedData = {
          ...cleanedData,
          status: "Draft"
        };
      }

      if (selectedEngineers?.length > 0) {
        updatedData = {
          ...updatedData,
          siteEngineerIDs: selectedEngineers.map((engineer) => engineer?.id)
        };
      } else {
        updatedData = {
          ...updatedData
        };
      }

      const newData = { project: { ...updatedData } };

      const uploadFormData = new FormData();

      Uploadfiles?.forEach((file) => {
        uploadFormData?.append("project_files", file);
      });

      uploadFormData?.append("data", JSON.stringify(newData));
      setLoading(true);
      if (draftedproject) {
        if (newData?.project?.name) {
          await dispatch(updateProject(uploadFormData))
            .unwrap()
            .then((res) => {
              toast.success("Project Changes Saved");
            });

          setTimeout(() => {
            setLoading(false);
          }, 2000);
        } else {
          toast.error("please Enter a Project Name");
        }
      } else {
        if (newData?.project?.name) {
          const response=await dispatch(saveAsDraft(uploadFormData))
            .unwrap()
            // dispatch(cancelProject());
            
            toast.success("Project saved as draft successfully");
            // navigate(`/projects/${response?.message?.project?.ID}`);
          setLoading(false);
        } else {
          toast.error("please Enter a Project Name");
        }
      }
    } catch (error) {
      console.error(`Failed to Save Project`, error);
      setLoading(false);
      toast.error("Failed to save project as draft",{description:error.error});
      // Optional: if you want to show the error toast here instead of in onDragEnd
      
    }
  };

  const handleAddAgency = async () => {
    const trimmedAgency = newAgency.trim();

    if (trimmedAgency && trimmedAgency?.length >= 2) {
      try {
        const data = await dispatch(
          CreatenewAgency({ name: trimmedAgency })
        ).unwrap();


        // Re-fetch the agency list to include the newly added agency
        await dispatch(getAllAgencies()).unwrap();

        // Set the fundingAgency field in the form to the newly added agency
        form.setValue("fundingAgency", data?.message?.agency?.name);

        // Clear the newAgency input field
        setNewAgency("");

        toast.success("Funding agency added and selected successfully!");
      } catch (error) {
        console.error("Error creating funding agency", error);
        toast.error("Failed to add funding agency",{description:error.error});
      }
    } else {
      toast.error("Agency name must be at least 2 characters long");
    }
  };

  const handleCancel = async () => {
    await dispatch(cancelProject());
    navigate("/");
    toast.success("project cancel sucessfully");
  };

  const handleEngineerAdd = (value: string) => {
    const parsed = JSON.parse(value); // { id: number, username: string }

    const alreadyExists = selectedEngineers.find((a) => a?.id === parsed.id);

    if (alreadyExists) {
      toast("Engineer already added", {
        description: `${parsed.username} is already in the list.`,
        style: { backgroundColor: "#facc15", color: "#000" }, // Tailwind yellow-400
        duration: 3000
      });
      form.setValue("siteEngineerIDs", "");
    } else {
      setSelectedEngineers((prev) => [...prev, parsed]);
      toast.success("Engineer added", {
        description: `${parsed.username} has been added.`
      });
    }
    form.setValue("siteEngineerIDs", "");
  };

  const handleengineerRemove = (engineerId: number) => {
    setSelectedEngineers((prev) => prev.filter((a) => a.id !== engineerId));
    toast.success("engineer removed");
  };

  function formatDate(input) {
    const [month, day, year] = input.split('/');
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />

          <div className="flex-1 p-8">
            <ProjectBreadcrumb />
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                  Create New Project
                </h1>
                <div className="flex gap-2 mt-4">
                  <div className="h-2 w-1/2 bg-primary rounded-full"></div>
                  <div className="h-2 w-1/2 bg-gray-200 rounded-full"></div>
                  {/* <div className="h-2 w-1/3 bg-gray-200 rounded-full"></div> */}
                </div>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
<FormField
  control={form?.control}
  name="name"
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        Project Name<span className="text-red-600 ml-1">*</span>
      </FormLabel>
      <FormControl>
        <Input
        placeholder="Enter Project Name"
          {...field}
          onChange={(e) => {
            field.onChange(e); // React Hook Form's internal state update
            if (error.name) {
              setError((prev) => ({ ...prev, name: "" })); // Clear error if exists
            }
          }}
          className={`${error.name ? "border-red-500 !outline-none !ring-0" : ""}`}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
{error.name && (
  <p className="text-red-500 text-xs p-0 !m-0">{error.name}</p>
)}                  <FormField
                    control={form?.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Enter Project Description" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form?.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select
                            onValueChange={field?.onChange}
                            defaultValue={field?.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Draft">Draft</SelectItem>
                              <SelectItem value="InProgress">
                                In Progress
                              </SelectItem>
                              <SelectItem value="Completed">
                                Completed
                              </SelectItem>
                              <SelectItem value="OnHold">On Hold</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form?.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Priority</FormLabel>
                          <Select
                            onValueChange={field?.onChange}
                            defaultValue={field?.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select priority" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Start Date */}
                    <FormField
                      control={form?.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Start Date</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              className="dark:text-white"
                              value={
                                field?.value
                                  ? new Date(field?.value).toISOString().split("T")[0]
                                  : ""
                              }
                              onChange={(e) => {
                                const selectedDate = e.target.value
                                  ? new Date(e.target.value)
                                  : undefined;
                                field?.onChange(selectedDate);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* End Date */}
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>End Date</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              disabled={!form.getValues().startDate}
                              value={
                                field?.value
                                  ? new Date(field?.value).toISOString().split("T")[0]
                                  : ""
                              }
                              onChange={(e) => {
                                const selectedDate = e.target.value
                                  ? new Date(e.target.value)
                                  : undefined;
                                field?.onChange(selectedDate);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>


                  {/* <div className="space-y-4">
                    <FormLabel>Contractors</FormLabel>
                    {contractors.map((contractor, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <Select
                          onValueChange={(value) => updateContractor(index, Number(value))}
                          value={contractor?.toString() || ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={`Select Contractor ${index + 1}`} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">Contractor 1</SelectItem>
                            <SelectItem value="2">Contractor 2</SelectItem>
                            <SelectItem value="3">Contractor 3</SelectItem>
                          </SelectContent>
                        </Select>
                        {index > 0 && ( // Show "Remove" button only for additional contractor fields
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => removeContractor(index)}
                            className="remove-button"
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addContractor}
                      className="add-button"
                    >
                      Add Contractor
                    </Button>
                  </div> */}

                  <div>
                    <FormLabel>Kitfra Engineers</FormLabel>
                    <div className="flex flex-col flex-wrap gap-2 mt-2">
                      <Select onValueChange={handleEngineerAdd}>
                        <SelectTrigger className="w-[200px]">
                          <SelectValue placeholder="Add Engineer" />
                        </SelectTrigger>
                        <SelectContent>
                          {FieldEngineerList?.map((engineer, index) => (
                            <SelectItem
                              key={index}
                              value={JSON.stringify({
                                id: engineer?.ID,
                                username: engineer?.username
                              })}
                            >
                              {engineer?.username}
                            </SelectItem>
                          ))}
                          {
                            FieldEngineerList?.length === 0 && (
                              <div className="pl-4">
                                No engineers available
                              </div>
                            )
                          }
                        </SelectContent>
                      </Select>
                      <div className="flex  flex-wrap gap-2 mt-2">
                        {selectedEngineers.map((engineer) => (
                          <div
                            key={engineer?.id}
                            className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                          >
                            <span className="text-sm">
                              {engineer?.username}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5"
                              onClick={() => handleengineerRemove(engineer?.id)}
                            >
                              <UserMinus className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form?.control}
                      name="contractorID"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contractor</FormLabel>
                          <Select
                            onValueChange={field?.onChange}
                            defaultValue={field?.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select contractor" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {ContactorList?.map((agency, index) => (
                                <SelectItem
                                  key={index}
                                  value={agency?.ID?.toString()}
                                >
                                  {agency?.username}
                                </SelectItem>
                              ))}
                              {ContactorList?.length === 0 && (
                                <div className="pl-4">
                                  No contractors available
                                </div>
                              )}

                              {/* <SelectItem value="contractor1">
                                Contractor 1
                              </SelectItem>
                              <SelectItem value="contractor2">
                                Contractor 2
                              </SelectItem>
                              <SelectItem value="contractor3">
                                Contractor 3
                              </SelectItem> */}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="fundAllocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Fund allocation</FormLabel>
                          <div className="relative">
                            <FormControl>
                              <Input
                                type="number"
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
                                    (field.value === "" || field.value === "0")
                                  ) {
                                    event.preventDefault();
                                  }
                                }}
                                className=""
                                {...field}
                              />
                            </FormControl>
                            <div className="absolute right-0 bottom-0 border-l border-gray-300 rounded-r-md w-[10%] h-full flex items-center justify-center">
                              <IndianRupee size={16} />
                            </div>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <FormLabel className="py-2">Funding Agency</FormLabel>
                    <div className="flex items-center w-full gap-4 mt-2">
                      <FormField
                        control={form.control}
                        name="fundingAgency"
                        render={({ field }) => (
                          <FormItem className="w-[50%]">
                            <Select
                              onValueChange={field.onChange}
                              value={field.value} // Bind to form state
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a funding agency" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {fundingAgencies?.map((agency, index) => (
                                  <SelectItem key={index} value={agency?.name}>
                                    {agency?.name}
                                  </SelectItem>
                                ))}
                                {fundingAgencies?.length==0 && (
                                  <div className="pl-4">
                                    No funding agencies available
                                  </div>
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-2 w-[50%]">
                        <Input
                          placeholder="Add new funding agency"
                          value={newAgency}
                          onChange={(e) => setNewAgency(e.target.value)}
                          className="flex-1"
                        />
                        <Button type="button" onClick={handleAddAgency}>
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <FormLabel>Project Location</FormLabel>
                    <LocationPicker onLocationSelect={handleLocationSelect} />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country</FormLabel>
                            <FormControl>
                              <Input {...field} readOnly />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>State</FormLabel>
                            <FormControl>
                              <Input {...field} readOnly />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="latitude"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Latitude</FormLabel>
                            <FormControl>
                              <Input {...field} readOnly />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="longitude"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Longitude</FormLabel>
                            <FormControl>
                              <Input {...field} readOnly />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Input {...field} readOnly />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City</FormLabel>
                            <FormControl>
                              <Input {...field} readOnly />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="district"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>District</FormLabel>
                            <FormControl>
                              <Input {...field} readOnly />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="postalCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Postal Code</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                readOnly={!!postalSetByCode}
                                onKeyDown={(e) => {
                                  const allowedKeys = [
                                    "Backspace",
                                    "ArrowLeft",
                                    "ArrowRight",
                                    "Tab",
                                    "Delete"
                                  ];
                                  if (
                                    !/[0-9]/.test(e.key) &&
                                    !allowedKeys.includes(e.key)
                                  ) {
                                    e.preventDefault();
                                  }
                                }}
                                maxLength={6} // Optional: restrict to 6 digits
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* <div>
                      <FormLabel>Project Thumbnail</FormLabel>
                      <div className="mt-2 space-y-4">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleThumbnailChange}
                          className="cursor-pointer"
                        />
                        {thumbnailPreview && (
                          <div className="relative w-full h-64 rounded-lg overflow-hidden">
                            <img
                              src={thumbnailPreview}
                              alt="Project thumbnail preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div> */}

                    <FileUploadProject
                      forfile="Project"
                      files={files}
                      uploadfiles={Uploadfiles}
                      onUpload={handleFileChange}
                      onDelete={removeFile}
                    />
                  </div>
                  <div className="flex justify-between pt-6">
                    <div className="space-x-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        className="cancel-button"
                      >
                        Cancel
                      </Button>
                      {!draftedproject ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handlesaveAsDraft}
                        >
                          {!loading ? (
                            "Save as Draft"
                          ) : (
                            <span className="flex gap-2 items-center">
                              Saving...
                              <span className="animate-spin ml-2">
                                <Loader2 />
                              </span>
                            </span>
                          )}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handlesaveAsDraft}
                        >
                          {!loading ? (
                            "Save Changes"
                          ) : (
                            <span className="flex gap-2 items-center">
                              Saving...
                              <span className="animate-spin ml-2">
                                <Loader2 />
                              </span>
                            </span>
                          )}
                        </Button>
                      )}
                    </div>
                    <Button type="submit" className="highlight-button">
                      Next
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default CreateProject;
