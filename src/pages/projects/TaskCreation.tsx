import { useForm } from "react-hook-form";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import Header from "@/components/Header";
import { IndianRupee, UserMinus } from "lucide-react";
import FileUploadProject, { CustomFile } from "@/components/FileUploadProject";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { cancelProject, CreatenewProject, getAsignees, saveTaskData, updateProject } from "@/redux/slices/projectSlice";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// Zod validation schema for a single task
const taskSchema = z.object({
  name: z.string().min(1, "Task Name is required"),
  description: z.string().optional(),
  status: z.string().optional(),
  taskCost: z.string().optional(),
  priority: z.string().min(1, "Priority is required"),
  startDate: z.string().nullable().refine(val => val !== null && val !== "", {
    message: "Start Date is required",
  }),
  endDate: z.string().nullable().refine(val => val !== null && val !== "", {
    message: "End Date is required",
  }),
  assignees_ids: z.array(z.number()).optional(),
}).superRefine((data, ctx) => {
  if (data.startDate && data.endDate) {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    if (start > end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End Date cannot be before Start Date",
        path: ["endDate"],
      });
    }
  }
  if (data.taskCost) {
    const cost = Number(data.taskCost);
    if (isNaN(cost)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Task Cost must be a valid number",
        path: ["taskCost"],
      });
    } else if (cost < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Task Cost cannot be negative",
        path: ["taskCost"],
      });
    }
  }
});


export default function TaskCreation() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const StoredTaskfiles = useAppSelector((state) => state.project?.TaskFiles);
  const storedTaskfilePreview = useAppSelector((state) => state.project?.previewTaskFiles);
  const projectFiles = useAppSelector((state) => state.project?.projectFiles);
  const savedProject = useAppSelector((state) => state.project?.savedProject);
  const savedMilestone = useAppSelector((state) => state.project?.savedMilestone);
  const savedTask = useAppSelector((state) => state.project?.savedTask?.tasks[0]);
  const draftedProject = useAppSelector((state) => state.project?.drafted);
  const AsigneesList = useAppSelector((state) => state.project.assignees);

  const savedAssigneesList = savedTask?.assignees_ids?.map((asigneeId) => {
    const foundAsignee = AsigneesList?.find((a) => a.ID === asigneeId);
    return foundAsignee ? { id: foundAsignee.ID, username: foundAsignee.username } : null;
  }).filter(Boolean) as { id: number; username: string }[] || [];


  const [selectedAssignees, setSelectedAssignees] = useState<{ id: number; username: string }[]>(savedAssigneesList);
  const [uploadFiles, setUploadFiles] = useState<File[]>(StoredTaskfiles || []);
  const [files, setFiles] = useState<CustomFile[]>(storedTaskfilePreview || []);

  // Use a ref to store the initial loaded task data for comparison
  const initialTaskDataRef = useRef<z.infer<typeof taskSchema> | null>(null);

  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      name: savedTask?.name || "",
      description: savedTask?.description || "",
      status: savedTask?.status || "",
      taskCost: savedTask?.taskCost ? String(savedTask.taskCost) : "",
      priority: savedTask?.priority || "",
      startDate: savedTask?.startDate || null,
      endDate: savedTask?.endDate || null,
      assignees_ids: savedTask?.assignees_ids || [],
    },
    mode: "onBlur"
  });

  const watchedFormFields = form.watch(); // Watch all fields to determine if there are edits

  // Initialize initialTaskDataRef once on component mount with the loaded savedTask values
  useEffect(() => {
    if (!initialTaskDataRef.current) {
      initialTaskDataRef.current = {
        name: savedTask?.name || "",
        description: savedTask?.description || "",
        status: savedTask?.status || "",
        taskCost: savedTask?.taskCost ? String(savedTask.taskCost) : "",
        priority: savedTask?.priority || "",
        startDate: savedTask?.startDate || null,
        endDate: savedTask?.endDate || null,
        assignees_ids: savedTask?.assignees_ids || [],
      };
    }
  }, [savedTask]); // Dependency array: run once after savedTask is available

  useEffect(() => {
    if (!savedProject) {
      navigate("/projects/create");
    }
  }, [savedProject, navigate]);

  useEffect(() => {
    // Update react-hook-form values when selectedAssignees changes
    form.setValue("assignees_ids", selectedAssignees.map(a => a.id));
  }, [selectedAssignees, form]);


  const getAsigneesData = async () => {
    const contractorId = savedProject?.project?.contractorID;
    if (contractorId) {
      await dispatch(getAsignees(contractorId.toString())).unwrap();
    }
  };

  useEffect(() => {
    getAsigneesData();
  }, [dispatch, savedProject?.project?.contractorID]);


  const formatToDateInput = (date: string | null | Date): string => {
    if (!date) return "";
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  function formatDate(input: string): string {
    const [month, day, year] = input.split('/');
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
  }


  const handlePrevious = async () => {
    const currentTaskData = form.getValues();

    // Create a task object that includes all fields from the form.
    // Explicitly set empty strings for text fields and null for dates/numbers if cleared.
    const taskDataToSave = {
      name: currentTaskData.name || "", // Ensure empty string if cleared
      description: currentTaskData.description || "", // Ensure empty string if cleared
      status: currentTaskData.status || "", // Ensure empty string if cleared
      taskCost: currentTaskData.taskCost || "", // Ensure empty string if cleared
      priority: currentTaskData.priority || "", // Ensure empty string if cleared
      startDate: currentTaskData.startDate || null, // Ensure null if cleared
      endDate: currentTaskData.endDate || null, // Ensure null if cleared
      assignees_ids: selectedAssignees.map((asignee) => asignee?.id) // This will be [] if all assignees removed
    };

    // Check if ALL relevant task fields are empty AND no files are uploaded
    const allTaskFieldsAreEmpty = Object.keys(taskDataToSave).every(key => {
        const value = taskDataToSave[key as keyof typeof taskDataToSave];
        if (Array.isArray(value)) return value.length === 0;
        if (typeof value === 'string') return value.trim() === '';
        return value === null || value === undefined;
    });

    if (allTaskFieldsAreEmpty && uploadFiles.length === 0) {
      // If everything is truly empty, clear the savedTask data in Redux and navigate back.
      // This ensures when returning, the fields are empty.
      await dispatch(saveTaskData({
        data: { tasks: [] }, // Explicitly send an empty tasks array to clear it
        files: [],
        previewFiles: [],
      })).unwrap();
      navigate("/projects/create/milestone");
    } else {
      let SaveProjectData = {
        tasks: [taskDataToSave] // Always send the current, explicit state
      };

      await dispatch(saveTaskData({
        data: SaveProjectData,
        files: uploadFiles,
        previewFiles: files,
      }))
        .unwrap()
        .then(() => {
          navigate("/projects/create/milestone");
        })
        .catch((error) => {
          toast.error("Failed to save task data before navigating back", {
            description: error?.error || "An unexpected error occurred.",
          });
        });
    }
  };


  const onSubmit = async (data: z.infer<typeof taskSchema>) => {
    try{
    // This function is for the "Publish" scenario (when hasFormBeenEdited is true or it's a drafted project).
    // Validation is handled by form.handleSubmit before this is called.

    const taskDataArray = [{
      name: data.name,
      description: data.description,
      status: data.status,
      taskCost: data.taskCost,
      priority: data.priority,
      startDate: data.startDate,
      endDate: data.endDate,
      assignees_ids: selectedAssignees.map((asignee) => asignee?.id)
    }];

    // Filtering for API submission: remove truly empty/default optional fields
    const cleanedTaskData = taskDataArray.map(task =>
      Object.fromEntries(
        Object.entries(task).filter(([key, value]) => {
          // Keep if value is not empty string/null for required fields,
          // or if it's an optional field that has a value.
          // Explicitly include empty strings for fields that were potentially cleared by user if they are part of the schema.
          if (['name', 'priority', 'startDate', 'endDate'].includes(key)) {
              return value !== null && value !== ""; // For required fields, ensure they're not null/empty
          }
          if (Array.isArray(value)) {
            return value.length > 0; // Keep array if not empty
          }
          return value !== "" && value !== null && value !== undefined; // For optional fields, filter out empty/null/undefined
        })
      )
    );
    // If a task object ends up completely empty after cleaning, it means no meaningful task data was provided
    // In this case, ensure we handle it as if no task was created/updated.
    const finalTasks = cleanedTaskData.filter(task => Object.keys(task).length > 0);


    let completeProjectData;
    if (draftedProject) {
      completeProjectData = {
        tasks: finalTasks // Use finalTasks (empty array if all cleared)
      };

      const formData = new FormData();
      formData.append("data", JSON.stringify(completeProjectData));
      if (uploadFiles && finalTasks.length > 0) { // Only append task files if there are actual tasks
        uploadFiles?.forEach((file) => {
          formData.append("task_files", file);
        });
      }

      await dispatch(updateProject(formData)).unwrap().then(() => {
        toast.success("Project updated successfully");
        navigate("/projects");
      });

    } else { // Not a drafted project, creating a new one
      if (savedProject && savedMilestone) {
        completeProjectData = {
          ...savedProject,
          ...savedMilestone,
          tasks: finalTasks // Use finalTasks (empty array if all cleared)
        };
      } else if (savedProject && !savedMilestone) {
        completeProjectData = {
          ...savedProject,
          tasks: finalTasks // Use finalTasks (empty array if all cleared)
        };
      } else if (!savedProject) {
        navigate("/projects/create");
        return;
      }

      localStorage.setItem(
        "completeProjectData",
        JSON.stringify(completeProjectData)
      );

      const formData = new FormData();
      if (projectFiles) {
        projectFiles?.forEach((file) => {
          formData.append("project_files", file);
        });
      }
      if (uploadFiles && finalTasks.length > 0) { // Only append task files if there are actual tasks
        uploadFiles?.forEach((file) => {
          formData.append("task_files", file);
        });
      }

      formData?.append("data", JSON.stringify(completeProjectData));

      await dispatch(CreatenewProject(formData)).unwrap().then(async () => {
        toast.success("Project published successfully");
        await dispatch(cancelProject());
        localStorage.removeItem("projectData");
        navigate("/projects");
      });
    }}
    catch (error: any) {
      console.error(`Failed to publish project:`, error);
      toast.error("Failed to publish project", {
        description: error?.error || "An unexpected error occurred.",
      });
    }
  };


  const handleSkipAndPublish = async () => {
    try{
    // This function is for the "Skip & Publish" scenario.
    // It bypasses task-specific validation entirely.

    let completeProjectData;
    if (draftedProject) {
      // If it's a drafted project and "Skip & Publish" implies no *new* edits,
      // just publish the existing draft. No task data changes.
      completeProjectData = {
        ...savedProject,
      };

      const formData = new FormData();
      formData.append("data", JSON.stringify(completeProjectData));
      // No task files or data appended here, as we are skipping task details

      await dispatch(updateProject(formData)).unwrap().then(async () => {
        await dispatch(cancelProject()); // Clear Redux state after successful creation
        toast.success("Draft project published successfully");
        navigate("/projects");
      });

    } else { // Not a drafted project, creating a new one and skipping task details
      if (savedProject && savedMilestone) {
        completeProjectData = {
          ...savedProject,
          ...savedMilestone,
        };
      } else if (savedProject && !savedMilestone) {
        completeProjectData = {
          ...savedProject,
        };
      } else if (!savedProject) {
        navigate("/projects/create");
        return;
      }

      localStorage.setItem(
        "completeProjectData",
        JSON.stringify(completeProjectData)
      );

      const formData = new FormData();
      if (projectFiles) {
        projectFiles.forEach((file) => {
          formData.append("project_files", file);
        });
      }
      // No task files are appended if skipping, as no task data is explicitly provided

      formData.append("data", JSON.stringify(completeProjectData));

      await dispatch(CreatenewProject(formData)).unwrap().then(async () => {
        toast.success("Project published successfully (skipped task details)");
        await dispatch(cancelProject());
        localStorage.removeItem("projectData");
        navigate("/projects");
      });
    }
  }catch (error: any) {
    console.error(`Failed to skip and publish project:`, error);
    toast.error("Failed to publish project", {
      description: error?.error || "An unexpected error occurred.",
    });}
  };


  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newUploadFiles = Array.from(selectedFiles);
    setUploadFiles((prev) => [...prev, ...newUploadFiles]);

    const newFiles: CustomFile[] = newUploadFiles.map((file, index) => ({
      ID: Date.now() + index, // Unique numeric ID for now
      fileName: file.name,
      fileSize: file.size.toString(), // Format size if desired
      fileType: file.type,
      CreatedAt: new Date().toISOString(),
      UpdatedAt: new Date().toISOString(),
      fileStatus: 'requested',
    }));

    setFiles((prev) => [...prev, ...newFiles]);
    toast.success("Files uploaded successfully");
  };

  const handleFileDelete = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.ID?.toString() !== id));

    // Remove the file from uploadFiles by matching name and size
    setUploadFiles((prev) =>
      prev.filter((file) => {
        const matchedFile = files.find((f) => f.ID?.toString() === id);
        return !(matchedFile && file.name === matchedFile.fileName && file?.size === Number(matchedFile?.fileSize));
      })
    );
    toast.success("File deleted successfully");
  };

  const saveAsDraft = async () => {
    try {
      const currentTaskData = form.getValues();

      // Check if any field has a non-empty value (after trimming for strings) OR files are uploaded
      const isCurrentTaskMeaningfullyEdited = Object.keys(currentTaskData).some(key => {
        const value = currentTaskData[key as keyof typeof currentTaskData];
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === "string") return value.trim() !== "";
        return value !== null && value !== undefined;
      }) || uploadFiles.length > 0;

      // Manually trigger validation only if there's meaningful data or it was a draft being modified
      if (isCurrentTaskMeaningfullyEdited) {
        const isValid = await form.trigger();
        if (!isValid) {
          toast.error("Please fill in all required fields or correct errors before saving as draft.");
          return;
        }
      }

      const updatedProjectStatus = {
        ...savedProject?.project,
        status: "Draft",
      };
      const taskDataArray = [{
        name: currentTaskData.name || "",
        description: currentTaskData.description || "",
        status: currentTaskData.status || "",
        taskCost: currentTaskData.taskCost || "",
        priority: currentTaskData.priority || "",
        startDate: currentTaskData.startDate || null,
        endDate: currentTaskData.endDate || null,
        assignees_ids: selectedAssignees.map((asignee) => asignee?.id)
      }];

      // Filter out truly empty/null/undefined for draft saving if not explicitly set
      const cleanedTaskDataForDraft = taskDataArray.map(task =>
        Object.fromEntries(
          Object.entries(task).filter(([_, value]) =>
            value !== "" && value !== null && value !== undefined && (!Array.isArray(value) || value.length > 0)
          )
        )
      );
      const finalTasksForDraft = cleanedTaskDataForDraft.filter(task => Object.keys(task).length > 0);


      let completeProjectData;
      if (draftedProject) {
        if (isCurrentTaskMeaningfullyEdited) { // Only update if there are meaningful edits
          completeProjectData = {
            tasks: finalTasksForDraft
          };

          const formData = new FormData();
          formData.append("data", JSON.stringify(completeProjectData));
          if (uploadFiles && finalTasksForDraft.length > 0) {
            uploadFiles?.forEach((file) => {
              formData.append("task_files", file);
            });
          }

          await dispatch(updateProject(formData)).unwrap().then(() => {
            toast.success("Changes saved successfully");
            navigate("/projects");
          });
        } else {
          // If nothing is meaningfully edited but already a draft, just navigate
          toast.info("No changes to save.");
          navigate("/projects");
        }

      } else { // Not a drafted project, saving a new one as draft
        if (savedProject && savedMilestone) {
          completeProjectData = {
            project:{...updatedProjectStatus},
            ...savedMilestone,
            tasks: finalTasksForDraft // Include tasks only if meaningful data exists
          };
        } else if (savedProject && !savedMilestone) {
          completeProjectData = {
            project:{...updatedProjectStatus},
            tasks: finalTasksForDraft // Include tasks only if meaningful data exists
          };
        } else if (!savedProject) {
          navigate("/projects/create");
          return;
        } else if (savedProject && savedMilestone && !isCurrentTaskMeaningfullyEdited) {
          
             completeProjectData = {
                ...savedProject, // Keep original project data, no changes
                ...savedMilestone,
                status: "Draft" // Ensure status is set to Draft
            };
        } else if (savedProject && !savedMilestone && !isCurrentTaskMeaningfullyEdited) {
            completeProjectData = {
                project:{...updatedProjectStatus},
            };
        }

        
        localStorage.setItem(
          "completeProjectData",
          JSON.stringify(completeProjectData)
        );

        const formData = new FormData();
        if (projectFiles) {
          projectFiles?.forEach((file) => {
            formData.append("project_files", file);
          });
        }
        if (uploadFiles && finalTasksForDraft.length > 0) { // Only append task files if there are actual tasks
          uploadFiles?.forEach((file) => {
            formData.append("task_files", file);
          });
        }

        formData?.append("data", JSON.stringify(completeProjectData));

        await dispatch(CreatenewProject(formData)).unwrap().then(() => {
          toast.success("Project saved as Draft successfully");
          localStorage.removeItem("projectData");
          navigate("/projects");
        });
      }
    } catch (error: any) {
      console.error(`Failed to save as draft:`, error);
      toast.error("Failed to save as Draft", {
        description: error?.error || "An unexpected error occurred.",
      });
    }
  };

  const handleAssigneeAdd = (value: string) => {
    const parsed = JSON.parse(value);
    if (!selectedAssignees.find((a) => a?.id === parsed.id)) {
      setSelectedAssignees((prev) => [...prev, parsed]);
      toast.success("Assignee added successfully");
    }
  };

  const handleAssigneeRemove = (assigneeId: number) => {
    setSelectedAssignees((prev) => prev.filter((a) => a.id !== assigneeId));
    toast.success("Assignee removed successfully");
  };

  // Determine if any task fields have been changed from their initially loaded state
  // OR if any fields now contain data (even if initial was empty) OR if files are uploaded.
  const hasFormBeenEdited = (() => {
    if (!initialTaskDataRef.current) return false; // Initial load not complete

    const initialData = initialTaskDataRef.current;
    const currentData = form.getValues();

    // Check for any changes in form fields or if a field that was initially empty now has a value
    const formFieldsChanged = Object.keys(initialData).some(key => {
      const initialValue = initialData[key as keyof typeof initialData];
      const currentValue = currentData[key as keyof typeof currentData];

      // Special handling for dates (ISO string comparison or null/empty check)
      if (key === 'startDate' || key === 'endDate') {
        const initialDateISO = initialValue ? new Date(initialValue as string).toISOString() : null;
        const currentDateISO = currentValue ? new Date(currentValue as string).toISOString() : null;
        return initialDateISO !== currentDateISO;
      }
      // Special handling for arrays (assignees_ids)
      if (key === 'assignees_ids') {
        const initialAssignees = Array.isArray(initialValue) ? [...initialValue].sort() : [];
        const currentAssignees = Array.isArray(currentValue) ? [...currentValue].sort() : [];
        return JSON.stringify(initialAssignees) !== JSON.stringify(currentAssignees);
      }
      // For other fields, compare values. Treat undefined/null/empty string as equivalent for initial comparison
      const normalizedInitial = typeof initialValue === 'string' ? initialValue.trim() : initialValue;
      const normalizedCurrent = typeof currentValue === 'string' ? currentValue.trim() : currentValue;

      // If initial was empty, check if current is NOT empty (meaning user typed something)
      if (normalizedInitial === null || normalizedInitial === undefined || normalizedInitial === '') {
        return !(normalizedCurrent === null || normalizedCurrent === undefined || normalizedCurrent === '');
      }
      // If initial was not empty, check for any change (including clearing it)
      return normalizedInitial !== normalizedCurrent;
    });

    // Also consider if any files have been uploaded (StoredTaskfiles or new uploadFiles)
    const filesChanged = uploadFiles?.length > 0 || StoredTaskfiles?.length > 0;

    // This determines if the form should be considered "edited" or "filled" for the button text
    // It's true if any field has a value OR any files are present OR any field has been explicitly changed.
    const hasAnyFieldAValue = Object.keys(currentData).some(key => {
        const value = currentData[key as keyof typeof currentData];
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === "string") return value.trim() !== "";
        return value !== null && value !== undefined;
    });

    return hasAnyFieldAValue || filesChanged || formFieldsChanged;
  })();


  // Determine if all task fields are currently empty (for button text and conditional submission)
  const isFormCurrentlyEmpty = Object.keys(watchedFormFields).every(key => {
      const value = watchedFormFields[key as keyof typeof watchedFormFields];
      if (Array.isArray(value)) return value.length === 0;
      if (typeof value === "string") return value.trim() === "";
      return value === null || value === undefined;
  }) && uploadFiles.length === 0;


  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1 p-8">
            <ProjectBreadcrumb />
            <div className="mb-8">
              <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                Create New Task
              </h1>
              <div className="flex gap-2 mt-4">
                <div className="h-2 w-1/3 bg-primary rounded-full"></div>
                <div className="h-2 w-1/3 bg-primary rounded-full"></div>
                <div className="h-2 w-1/3 bg-primary rounded-full"></div>
              </div>
            </div>

            <Card className=" mx-auto p-6">
              <Form {...form}>
                <form
                  // Remove onSubmit from form tag. We'll use onClick on the button.
                  // The form submission will now be explicitly tied to the buttons.
                  className="space-y-6"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel>Task Name<span className="text-red-600 ml-1">*</span></FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter task name"
                            {...field}
                            className={fieldState.error ? "border-red-500" : ""}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter task description"
                            {...field}
                            className={fieldState.error ? "border-red-500" : ""}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    {/* Start Date */}
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>
                            Start Date<span className="text-red-600 ml-1">*</span>
                          </FormLabel>
                          <p className="text-xs text-gray-400">
                            {(savedProject?.project?.startDate && savedProject?.project?.endDate)
                              ? `* select a date between ${formatDate(new Date(savedProject?.project?.startDate).toLocaleDateString())} and ${formatDate(new Date(savedProject?.project?.endDate).toLocaleDateString())}`
                              : savedProject?.project?.startDate
                                ? `* select a date after ${formatDate(new Date(savedProject?.project?.startDate).toLocaleDateString())}`
                                : '* select Project Start Date and End Date First'}
                          </p>
                          <FormControl>
                            <Input
                              type="date"
                              disabled={!(savedProject?.project?.startDate)}
                              value={field.value ? formatToDateInput(new Date(field.value)) : ""}
                              onChange={(e) => {
                                const selectedDate = e.target.value
                                  ? new Date(e.target.value).toISOString()
                                  : null;
                                field.onChange(selectedDate);
                              }}
                              min={
                                savedProject?.project?.startDate
                                  ? formatToDateInput(new Date(savedProject.project.startDate))
                                  : undefined
                              }
                              max={
                                savedProject?.project?.endDate
                                  ? formatToDateInput(new Date(savedProject.project.endDate))
                                  : undefined
                              }
                              className={fieldState.error ? "border-red-500" : ""}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    {/* End Date */}
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>
                            End Date<span className="text-red-600 ml-1">*</span>
                          </FormLabel>
                          <p className="text-xs text-gray-400">
                            {(savedProject?.project?.startDate && savedProject?.project?.endDate)
                              ? `* select a date between ${formatDate(new Date(savedProject?.project?.startDate).toLocaleDateString())} and ${formatDate(new Date(savedProject?.project?.endDate).toLocaleDateString())}`
                              : savedProject?.project?.startDate
                                ? `* select a date after ${formatDate(new Date(savedProject?.project?.startDate).toLocaleDateString())}`
                                : '* select Project Start Date and End Date First'}
                          </p>
                          <FormControl>
                            <Input
                              type="date"
                              disabled={!(savedProject?.project?.startDate)}
                              value={field.value ? formatToDateInput(new Date(field.value)) : ""}
                              onChange={(e) => {
                                const selectedDate = e.target.value
                                  ? new Date(e.target.value).toISOString()
                                  : null;
                                field.onChange(selectedDate);
                              }}
                              min={
                                savedProject?.project?.startDate
                                  ? formatToDateInput(new Date(savedProject.project.startDate))
                                  : undefined
                              }
                              max={
                                savedProject?.project?.endDate
                                  ? formatToDateInput(new Date(savedProject.project.endDate))
                                  : undefined
                              }
                              className={fieldState.error ? "border-red-500" : ""}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="priority"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>Priority<span className="text-red-600 ml-1">*</span></FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className={fieldState.error ? "border-red-500" : ""}>
                                <SelectValue placeholder="Select priority" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className={fieldState.error ? "border-red-500" : ""}>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="NotStarted">
                                Not Started
                              </SelectItem>
                              <SelectItem value="InProgress">
                                In Progress
                              </SelectItem>
                              <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="taskCost"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>Task Cost</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type="number"
                                {...field}
                                className={`appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${fieldState.error ? "border-red-500" : ""}`}
                                placeholder="Enter Task Cost"
                                onKeyDown={(event) => {
                                  // Allow numbers, backspace, delete, tab, arrow keys
                                  if (
                                    !/[0-9]/.test(event.key) &&
                                    event.key !== "Backspace" &&
                                    event.key !== "Delete" &&
                                    event.key !== "Tab" &&
                                    event.key !== "ArrowLeft" &&
                                    event.key !== "ArrowRight"
                                  ) {
                                    event.preventDefault();
                                  }
                                  // Prevent multiple leading zeros
                                  if (
                                    event.key === "0" &&
                                    (field.value === "" || field.value === "0")
                                  ) {
                                    event.preventDefault();
                                  }
                                  // Prevent negative sign
                                  if (event.key === "-") {
                                    event.preventDefault();
                                  }
                                }}
                                onChange={(e) => {
                                  // Ensure only numbers are passed to the field
                                  let value = e.target.value;
                                  value = value.replace(/[^0-9]/g, "");
                                  field.onChange(value);
                                }}
                              />
                              <div className="absolute right-0 bottom-0 border-l border-gray-300 rounded-r-md w-[10%] h-full flex items-center justify-center">
                                <IndianRupee size={14} />
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  {savedProject?.project?.contractorID && (
                    <div>
                      <FormLabel>Assignees</FormLabel>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedAssignees.map((assignee) => (
                          <div
                            key={assignee?.id}
                            className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full"
                          >
                            <span className="text-sm">{assignee?.username}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5"
                              onClick={() => handleAssigneeRemove(assignee?.id)}
                            >
                              <UserMinus className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                        <Select onValueChange={handleAssigneeAdd}>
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
                            {AsigneesList?.length === 0 && (
                              <div className="pl-4">No assignees available</div>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  <FileUploadProject
                    forfile="Task"
                    files={files}
                    uploadfiles={uploadFiles}
                    onUpload={handleFileUpload}
                    onDelete={handleFileDelete}
                  />

                  <div className="flex justify-between pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      className="cancel-button"
                    >
                      Previous
                    </Button>
                    <div className="space-x-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={saveAsDraft}
                      >
                        Save as Draft
                      </Button>
                      {/* Conditional rendering of buttons based on hasFormBeenEdited and isFormCurrentlyEmpty */}
                      {(hasFormBeenEdited || (draftedProject && !isFormCurrentlyEmpty)) ? (
                        <Button
                          type="submit" // This button will trigger form.handleSubmit and validation
                          onClick={form.handleSubmit(onSubmit)}
                        >
                          Publish
                        </Button>
                      ) : (
                        <Button
                          type="button" // This button will NOT trigger form.handleSubmit or validation
                          onClick={handleSkipAndPublish}
                        >
                          Skip & Publish
                        </Button>
                      )}
                    </div>
                  </div>
                </form>
              </Form>
            </Card>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}