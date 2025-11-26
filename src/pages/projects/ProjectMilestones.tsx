import { Button } from "@/components/ui/button";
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
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  cancelProject,
  ClearMilestoneData,
  saveAsDraft,
  saveMilestoneData,
  updateProject
} from "@/redux/slices/projectSlice";
import { Milestone } from "@/samples/SampleDatas";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const ProjectMilestones = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const reducerDispatch = useDispatch()
  const projectData = useAppSelector((state) => state?.project?.savedProject);
   const projectFiles = useAppSelector((state) => state.project?.projectFiles);
  const savedMilestone = useAppSelector(
    (state) => state?.project?.savedMilestone?.milestones
  );
  const draftedProject = useAppSelector((state) => state?.project?.drafted);

  const [isEdited, setIsEdited] = useState(false);

  useEffect(() => {
    if (!projectData) {
      navigate("/projects/create");
    }
  }, [projectData, navigate]);

// Zod validation schema with conditional validation
const milestoneSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  startDate: z.date().nullable().optional(), // Changed from dueDate to startDate
  endDate: z.date().nullable().optional(),   // Added endDate
  fundAllocation: z.string().optional(),
  status: z.string().optional(),
}).superRefine((data, ctx) => {
  // Only validate if at least one field has value
  const hasValue = Object.values(data).some(
    val => val !== "" && val !== null && val !== undefined
  );

  if (hasValue) {
    if (!data.title || data.title.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Title is required",
        path: ["title"]
      });
    }
    if (!data.description || data.description.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Description is required",
        path: ["description"]
      });
    }
    if (!data.startDate) { // Changed from dueDate to startDate
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Start date is required",
        path: ["startDate"]
      });
    }

    if (data.startDate && projectData?.project?.startDate && new Date(data.startDate) < new Date(projectData.project.startDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Start date cannot be before project start date (${formatDate(new Date(projectData.project.startDate).toLocaleDateString())})`,
        path: ["startDate"]
      });
    }

    if (data.startDate && projectData?.project?.endDate && new Date(data.startDate) > new Date(projectData.project.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Start date cannot be after project end date (${formatDate(new Date(projectData.project.endDate).toLocaleDateString())})`,
        path: ["startDate"]
      });
    }

    if (!data.endDate) { // Added validation for endDate
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date is required",
        path: ["endDate"]
      });
    } else if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date cannot be before start date",
        path: ["endDate"]
      });
    } else if (projectData?.project?.endDate && new Date(data.endDate) > new Date(projectData.project.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `End date cannot be after project end date (${formatDate(new Date(projectData.project.endDate).toLocaleDateString())})`,
        path: ["endDate"]
      });
    }


    if (!data.fundAllocation || data.fundAllocation.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Fund allocation is required",
        path: ["fundAllocation"]
      });
    } else if (isNaN(Number(data.fundAllocation))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Must be a valid number",
        path: ["fundAllocation"]
      });
    } else if (Number(data.fundAllocation) <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Amount must be at least ₹1",
        path: ["fundAllocation"]
      });
    }
  }
});

  const formSchema = z.object({
    milestones: z.array(milestoneSchema),
  });

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      milestones: savedMilestone || [
        {
          title: "",
          description: "",
          startDate: null, // Changed from dueDate to startDate
          endDate: null,   // Added endDate
          status: "",
          fundAllocation: ""
        }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "milestones"
  });

  const formatToDateInput = (date: Date | null): string => {
    if (!date) return "";
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const watchedForm = useWatch({ control: form.control });

  useEffect(() => {
    const milestones = watchedForm?.milestones;

    if (Array.isArray(milestones)) {
      const hasAnyValue = milestones.some((m) =>
        Object.values(m).some((val) => {
          if (Array.isArray(val)) return val.length > 0;
          return val !== "" && val !== null && val !== undefined;
        })
      );
      setIsEdited(hasAnyValue);
    } else {
      setIsEdited(false);
    }
  }, [watchedForm]);

  const onSubmit = async (data: FormValues) => {
    // Check if all milestones are completely empty
    const allEmpty = data.milestones.every(milestone =>
      Object.values(milestone).every(
        val => val === "" || val === null || val === undefined
      )
    );

    if (allEmpty) {
      dispatch(ClearMilestoneData());
      navigate("/projects/create/task");
      return;
    }

    // Validate only milestones that have at least one field filled
    const validationErrors = [];

    data.milestones.forEach((milestone, index) => {
      const hasValue = Object.values(milestone).some(
        val => val !== "" && val !== null && val !== undefined
      );

      if (hasValue) {
        if (!milestone.title?.trim()) {
          validationErrors.push(`Milestone ${index + 1}: Title is required`);
          form.setError(`milestones.${index}.title`, {
            type: "manual",
            message: "Title is required"
          });
        }
        if (!milestone.description?.trim()) {
          validationErrors.push(`Milestone ${index + 1}: Description is required`);
          form.setError(`milestones.${index}.description`, {
            type: "manual",
            message: "Description is required"
          });
        }
        if (!milestone.startDate) { // Changed from dueDate to startDate
          validationErrors.push(`Milestone ${index + 1}: Start date is required`);
          form.setError(`milestones.${index}.startDate`, {
            type: "manual",
            message: "Start date is required"
          });
        }

        if (milestone.startDate && projectData?.project?.startDate && new Date(milestone.startDate) < new Date(projectData.project.startDate)) {
          validationErrors.push(`Milestone ${index + 1}: Start date cannot be before project start date`);
          form.setError(`milestones.${index}.startDate`, {
            type: "manual",
            message: "Start date cannot be before project start date"
          });
        }

        if (milestone.startDate && projectData?.project?.endDate && new Date(milestone.startDate) > new Date(projectData.project.endDate)) {
          validationErrors.push(`Milestone ${index + 1}: Start date cannot be after project end date`);
          form.setError(`milestones.${index}.startDate`, {
            type: "manual",
            message: "Start date cannot be after project end date"
          });
        }

        if (!milestone.endDate) { // Added validation for endDate
          validationErrors.push(`Milestone ${index + 1}: End date is required`);
          form.setError(`milestones.${index}.endDate`, {
            type: "manual",
            message: "End date is required"
          });
        } else if (milestone.startDate && milestone.endDate && new Date(milestone.endDate) < new Date(milestone.startDate)) {
          validationErrors.push(`Milestone ${index + 1}: End date cannot be before start date`);
          form.setError(`milestones.${index}.endDate`, {
            type: "manual",
            message: "End date cannot be before start date"
          });
        } else if (projectData?.project?.endDate && new Date(milestone.endDate) > new Date(projectData.project.endDate)) {
          validationErrors.push(`Milestone ${index + 1}: End date cannot be after project end date`);
          form.setError(`milestones.${index}.endDate`, {
            type: "manual",
            message: "End date cannot be after project end date"
          });
        }


        if (!milestone.fundAllocation?.trim()) {
          validationErrors.push(`Milestone ${index + 1}: Fund allocation is required`);
          form.setError(`milestones.${index}.fundAllocation`, {
            type: "manual",
            message: "Fund allocation is required"
          });
        } else if (isNaN(Number(milestone.fundAllocation))) {
          validationErrors.push(`Milestone ${index + 1}: Must be a valid number`);
          form.setError(`milestones.${index}.fundAllocation`, {
            type: "manual",
            message: "Must be a valid number"
          });
        } else if (Number(milestone.fundAllocation) <= 0) {
          validationErrors.push(`Milestone ${index + 1}: Amount must be at least ₹1`);
          form.setError(`milestones.${index}.fundAllocation`, {
            type: "manual",
            message: "Amount must be at least ₹1"
          });
        }
      }
    });

    if (validationErrors.length > 0) {
      toast.error(validationErrors.join('\n'));
      return;
    }

    // Proceed with saving data
    const cleanedMilestones = data.milestones.map(milestone =>
      Object.fromEntries(
        Object.entries(milestone).filter(
          ([_, value]) => value !== "" && value !== null && value !== undefined
        )
      )
    );

    await dispatch(saveMilestoneData({ milestones: cleanedMilestones }))
      .unwrap()
      .then(() => {
        navigate("/projects/create/task");
      });
  };

  const saveAsDraftMilestone = async () => {
    try{
    const data = form.getValues();

    const cleanedMilestones = data.milestones.map((milestone) =>
      Object.fromEntries(
        Object.entries(milestone).filter(
          ([_, value]) => value !== "" && value !== null && value !== undefined
        )
      )
    );

    //   const cleanedMilestones = data.milestones.map(milestone => {
    //     const newMilestone: { [key: string]: any } = {}; // Use index signature for dynamic keys
    //     if (milestone.title !== "" && milestone.title !== null && milestone.title !== undefined) newMilestone.title = milestone.title;
    //     if (milestone.description !== "" && milestone.description !== null && milestone.description !== undefined) newMilestone.description = milestone.description;
    //     if (milestone.startDate !== null && milestone.startDate !== undefined) newMilestone.start_date = milestone.startDate; // Renamed to start_date
    //     if (milestone.endDate !== null && milestone.endDate !== undefined) newMilestone.end_date = milestone.endDate;     // Renamed to end_date
    //     if (milestone.fundAllocation !== "" && milestone.fundAllocation !== null && milestone.fundAllocation !== undefined) newMilestone.fundAllocation = milestone.fundAllocation;
    //     if (milestone.status !== "" && milestone.status !== null && milestone.status !== undefined) newMilestone.status = milestone.status;
    //     return newMilestone;
    // }).filter(milestone => Object.keys(milestone).length > 0); // Filter out completely empty objects

    const cleanedData = {
      milestones: cleanedMilestones
    };

    if (draftedProject) {

      const updatedProjectData = {
        ...projectData,
        ...cleanedData
      };

      const formData = new FormData();
      formData.append("data", JSON.stringify(updatedProjectData));

     const response = await dispatch(updateProject(formData))
        .unwrap()
        
          
            toast.success("Milestones saved and Project Published successfully");
             navigate(`/projects/${response?.message?.project.ID}`)
             setTimeout(()=>{
              reducerDispatch(cancelProject())
          reducerDispatch(ClearMilestoneData())
             },1000)
           
         ;
    } else {
      const updatedProjectData = {
        ...projectData,
        ...cleanedData
      };

      const formData = new FormData();
      if (projectFiles) {
        projectFiles?.forEach((file) => {
          formData.append("project_files", file);
        });
      }
      formData.append("data", JSON.stringify(updatedProjectData));


      const response=await dispatch(saveAsDraft(formData)).unwrap()
        setTimeout(() => {
          
        }, 1000);
       
          toast.success("project Created and Published successfully");
          navigate(`/projects/${response?.message?.project.ID}`);

         
       
    }}
    catch (error) {
      console.error("Error publishing project:", error);
      reducerDispatch(cancelProject())
          reducerDispatch(ClearMilestoneData())
      toast.error("Failed publish project",{description:error.error});
    }
    finally {
      setTimeout(() => {
          reducerDispatch(cancelProject())
          reducerDispatch(ClearMilestoneData())
      }, 2000);
    }
  };

  const handlePrevious = async () => {
    const data = form.getValues();
    const cleanedMilestones = data.milestones.map((milestone) =>
      Object.fromEntries(
        Object.entries(milestone).filter(
          ([_, value]) => value !== "" && value !== null && value !== undefined
        )
      )
    );

    const cleanedData = {
      milestones: cleanedMilestones
    };

    const allEmpty = cleanedMilestones.every(
      (milestone) => Object.keys(milestone).length === 0
    );

    if (allEmpty) {
      navigate("/projects/create");
    } else {
      await dispatch(saveMilestoneData(cleanedData))
        .unwrap()
        .then(() => {
          navigate("/projects/create");
        });
    }
  };

  function formatDate(input: string): string {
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
            <div className="flex justify-center">
            <div className="w-[60%]">
            <div className="mb-8">
              <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                Project Milestones
              </h1>
              <div className="flex gap-2 mt-4">
                <div className="h-2 w-1/2 bg-primary rounded-full"></div>
                <div className="h-2 w-1/2 bg-primary rounded-full"></div>
                {/* <div className="h-2 w-1/3 bg-gray-200 rounded-full"></div> */}
              </div>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {fields.map((field, index) => {
                  const milestoneStartDate = form.watch(`milestones.${index}.startDate`); // Watch milestone start date
                  return (
                  <div key={index} className="p-6 bg-card rounded-xl space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold">
                        Milestone {index + 1}
                      </h3>
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => remove(index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name={`milestones.${index}.title`}
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>Title<span className="text-red-600 ml-1">*</span></FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              className={fieldState.error ? "border-red-500" : ""}
                              placeholder="Enter milestone title"
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`milestones.${index}.description`}
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>Description<span className="text-red-600 ml-1">*</span></FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              className={fieldState.error ? "border-red-500" : ""}
                              placeholder="Enter milestone description"
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      {/* Milestone Start Date */}
                      <FormField
                        control={form.control}
                        name={`milestones.${index}.startDate`} // Changed to startDate
                        render={({ field, fieldState }) => {
                          const value = field.value ? new Date(field.value) : null;
                          return (
                            <FormItem>
                              <FormLabel>Start Date<span className="text-red-600 ml-1">*</span></FormLabel>
                              <p className="text-xs text-gray-400">
                                {(projectData?.project?.startDate && projectData?.project?.endDate)
                                  ? `* select a date between ${formatDate(new Date(projectData.project.startDate).toLocaleDateString())} and ${formatDate(new Date(projectData.project.endDate).toLocaleDateString())}`
                                  : projectData?.project?.startDate
                                    ? `* select a date after ${formatDate(new Date(projectData.project.startDate).toLocaleDateString())}`
                                    : '* select Project Start Date and End Date First'}
                              </p>
                              <FormControl>
                                <Input
                                  type="date"
                                  disabled={!projectData?.project?.startDate}
                                  value={value ? formatToDateInput(value) : ""}
                                  onChange={(e) => {
                                    const selectedDate = e.target.value
                                      ? new Date(e.target.value)
                                      : null;
                                    field.onChange(selectedDate);
                                    // if (!projectData?.project?.startDate) {
                                    //   navigate("/projects/create");
                                    // }
                                  }}
                                  min={projectData?.project?.startDate ? formatToDateInput(new Date(projectData.project.startDate)) : undefined}
                                  max={projectData?.project?.endDate ? formatToDateInput(new Date(projectData.project.endDate)) : undefined}
                                  className={fieldState.error ? "border-red-500" : ""}
                                />
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          );
                        }}
                      />

                      {/* Milestone End Date */}
                      <FormField
                        control={form.control}
                        name={`milestones.${index}.endDate`} // Added endDate
                        render={({ field, fieldState }) => {
                          const value = field.value ? new Date(field.value) : null;
                          return (
                            <FormItem>
                              <FormLabel>End Date<span className="text-red-600 ml-1">*</span></FormLabel>
                              <p className="text-xs text-gray-400">
                                {(milestoneStartDate && projectData?.project?.endDate)
                                  ? `* select a date between ${formatDate(new Date(milestoneStartDate).toLocaleDateString())} and ${formatDate(new Date(projectData.project.endDate).toLocaleDateString())}`
                                  : '* select Milestone Start Date First'}
                              </p>
                              <FormControl>
                                <Input
                                  type="date"
                                  disabled={!milestoneStartDate} // Enabled only if milestone startDate exists
                                  value={value ? formatToDateInput(value) : ""}
                                  onChange={(e) => {
                                    const selectedDate = e.target.value
                                      ? new Date(e.target.value)
                                      : null;
                                    field.onChange(selectedDate);
                                  }}
                                  min={milestoneStartDate ? formatToDateInput(new Date(milestoneStartDate)) : undefined} // Minimum is milestone start date
                                  max={projectData?.project?.endDate ? formatToDateInput(new Date(projectData.project.endDate)) : undefined} // Maximum is project end date
                                  className={fieldState.error ? "border-red-500" : ""}
                                />
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          );
                        }}
                      />

                      <FormField
                        control={form.control}
                        name={`milestones.${index}.fundAllocation`}
                        render={({ field, fieldState }) => (
                          <FormItem className="mt-6">
                            <FormLabel >Fund Allocation (₹) <span className="text-red-600 ml-1">*</span></FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                className={fieldState.error ? "border-red-500" : ""}
                                placeholder="Enter amount"
                                onKeyDown={(event) => {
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
                                  if (
                                    event.key === "0" &&
                                    (field.value === "" || field.value === "0")
                                  ) {
                                    event.preventDefault();
                                  }
                                  if (event.key === "-") {
                                    event.preventDefault();
                                  }
                                }}
                                onChange={(e) => {
                                  let value = e.target.value;
                                  value = value.replace(/[^0-9]/g, "");
                                  let numValue = parseInt(value, 10);
                                  if (isNaN(numValue)) {
                                    numValue = "";
                                  }
                                  field.onChange(numValue === "" ? "" : String(numValue));
                                }}
                                min="1"
                                step="1"
                              />
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )})}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    append({
                      title: "",
                      description: "",
                      startDate: null, // Changed from dueDate to startDate
                      endDate: null,   // Added endDate
                      status: "",
                      fundAllocation: ""
                    })
                  }
                  className="w-full"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Milestone
                </Button>

                <div className="flex justify-between pt-6">
                  <div className="space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      className="cancel-button"
                    >
                      Previous
                    </Button>
                    {/* {isEdited && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={saveAsDraftMilestone}
                      >
                        {draftedProject ? "Save Changes" : "Save as Draft"}
                      </Button>
                    )} */}
                  </div>
                  <Button
                          type="submit" // This button will trigger form.handleSubmit and validation
                          onClick={form.handleSubmit(saveAsDraftMilestone)}
                        >
                          Publish
                        </Button>
                </div>
              </form>
            </Form>
            </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ProjectMilestones;