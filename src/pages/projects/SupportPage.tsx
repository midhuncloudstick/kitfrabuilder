import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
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
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Plus, Ticket } from "lucide-react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ProjectBreadcrumb } from "@/components/ProjectBreadcrumb";
import LocationPicker from "@/components/LocationPicker";
import { countries, getStatesByCountry } from "@/utils/locationData";
import Header from "@/components/Header";
import FileUploadBox from "@/components/FileUploadBox";
import { TicketListTable } from "@/components/TicketListTable";
import { Card } from "@/components/ui/card";

interface CustomFile {
  id: string;
  name: string;
  size: number;
}

interface ticket {
  id: string;
  name?: string;
  email?: string;
  subject: string;
  description: string;
  project: string;
  dueDate?: string;
  priority: string;
  milestone?: string;
  asignee?: string;
  country?: string;
  state?: string;
  latitude?: string;
  longitude?: string;
  address?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  status?: string;
  lastUpdated?: string;
}

const SupportPage = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState<CustomFile[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTicket, SetNewTicket] = useState(false);
  const [isLocationOpen, SetIsLocationOpen] = useState(false);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("IN");
  const [availableStates, setAvailableStates] = useState<
    { name: string; code: string }[]
  >([]);
  const [darkMode, setDarkMode] = useState(false);
  ////console.log(typeof new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  const form = useForm({
    defaultValues: {
      subject: "",
      description: "",
      project: "",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 6 months from now
      priority: "",
      milestone: "",
      asignee: "",
      country: "IN",
      state: "KL",
      latitude: "",
      longitude: "",
      address: "",
      city: "",
      district: "",
      postalCode: ""
    }
  });

  const DefaultTicktList: ticket[] = [
    {
      id: "#svd42j5s",
      subject: "ticket subject 1",
      description: "ticket description 1",
      project: "KSITIL Office Complex",
      priority: "Medium",
      asignee: "contractor1",
      status: "Inprogress",
      lastUpdated: new Date(Date.now()).toLocaleString()
    },
    {
      id: "#vbh485f1",
      subject: "ticket subject 2",
      description: "ticket description 2",
      project: "KSITIL Office Complex",
      priority: "Low",
      asignee: "contractor1",
      status: "Resolved",
      lastUpdated: new Date(Date.now()).toLocaleString()
    },
    {
      id: "#bmn12dkv",
      subject: "ticket subject 3",
      description: "ticket description 3",
      project: "KSITIL Office Complex",
      priority: "Medium",
      asignee: "contractor1",
      status: "Inprogress",
      lastUpdated: new Date(Date.now()).toLocaleString()
    },
    {
      id: "#lmn14sb6",
      subject: "ticket subject 4",
      description: "ticket description 4",
      project: "KSITIL Office Complex",
      priority: "High",
      asignee: "contractor1",
      status: "Resolved",
      lastUpdated: new Date(Date.now()).toLocaleString()
    }
  ];
  const [TicktList,SetTicktList] =useState<ticket[]>([...DefaultTicktList])
  useEffect(() => {
    if (selectedCountry) {
      const states = getStatesByCountry(selectedCountry);
      setAvailableStates(states);
      form.setValue("state", ""); // Reset state when country changes
    }
  }, [selectedCountry, form]);
  const handleLocationSelect = (location: {
    lngLat: [number, number];
    address?: string;
    city?: string;
    district?: string;
    state?: string;
    postalCode?: string;
  }) => {
    form.setValue("latitude", location.lngLat[1].toString());
    form.setValue("longitude", location.lngLat[0].toString());
    form.setValue("address", location.address || "");
    form.setValue("city", location.city || "");
    form.setValue("district", location.district || "");
    form.setValue("state", location.state || "");
    form.setValue("postalCode", location.postalCode || "");
  };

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

  const handleCreateTicket = (data: any) => {
    ////console.log("table data",data);
    
    const newTicket: ticket = {
      id: `#${Math.random().toString(36).substring(7)}`, // Generate random ID
      subject: data.subject,
      description: data.description || "No description provided",
      project:data.project || "KSITIL Office Complex", // Default project (or make it dynamic)
      priority: data.priority||"Medium", // Default priority (or make it dynamic)
      asignee: data.asignee||"contractor1", // Default asignee (or make it dynamic)
      status: "Inprogress", // Default status
      lastUpdated: new Date().toLocaleString(),
    };

    SetTicktList((prevList) => [...prevList, newTicket]); // Update state with new ticket
    form.reset(); // Reset form fields
    setIsCreateDialogOpen(false)
  };

  const handleChange = (e) =>{

  }

  // const onSubmit = (data: any) => {
  //   ////console.log(data, files, thumbnail);
  //   localStorage.setItem(
  //     "projectData",
  //     JSON.stringify({ ...data, files, thumbnail })
  //   );
  //   navigate("/projects/create/milestone"); // Updated this line to match the route in App.tsx
  // };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size
      }));
      setFiles([...files, ...newFiles]);
      toast.success("Files uploaded successfully");
    }
  };

  const removeFile = (id: string) => {
    setFiles(files.filter((file) => file.id !== id));
    toast.success("File deleted successfully");
  };

  const saveAsDraft = () => {
    const data = form.getValues();
    localStorage.setItem(
      "projectDraft",
      JSON.stringify({ ...data, files, thumbnail })
    );
    toast.success("Project saved as draft");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-[#FBFDFF] dark:bg-[#042F6B] flex w-full flex-col">
        <Header  />
        <div className="flex flex-1">
          <AppSidebar />
          <div className="flex-1 p-8">
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <h1 className="text-3xl font-bold bg-gradient-background inline bg-clip-text text-transparent">
                  Need Support ?
                </h1>

              </div>
              <Dialog
                  open={isCreateDialogOpen}
                  onOpenChange={setIsCreateDialogOpen}
                >
                  <DialogTrigger asChild>
                    <div className="w-full flex justify-end">
                    <Button className="highlight-button">
                      <Plus className="mr-2 h-4 w-4" />
                      Create New Ticket
                    </Button>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="w-full max-w-[40vw] h-[85vh]">
                    <DialogHeader>
                      <DialogTitle>Create New Ticket</DialogTitle>
                    </DialogHeader>
                    <div className=" overflow-auto">
                    <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleCreateTicket)} className="space-y-6 px-10 w-full">
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Let us know how we can help you"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Describe your Concern"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="project"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Project</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Your Project" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="KSITIL Office Complex">
                                  KSITIL Office Complex
                                </SelectItem>
                                <SelectItem value="IT Park Phase II">
                                  IT Park Phase II
                                </SelectItem>
                                <SelectItem value="Smart City Project">
                                  Smart City Project
                                </SelectItem>
                                <SelectItem value="Cochin Shipyard Complex">
                                  Cochin Shipyard Complex
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="milestone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Milestone</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Milestone" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Foundation Work Completion">
                                  Foundation Work Completion
                                </SelectItem>
                                <SelectItem value="Structural Framework">
                                  Structural Framework
                                </SelectItem>
                                <SelectItem value="MEP Installation">
                                  MEP Installation
                                </SelectItem>
                                <SelectItem value="Interior Finishing">
                                  Interior Finishing
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="asignee"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Asignee</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select contractor" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="contractor1">
                                  Contractor 1
                                </SelectItem>
                                <SelectItem value="contractor2">
                                  Contractor 2
                                </SelectItem>
                                <SelectItem value="contractor3">
                                  Contractor 3
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="priority"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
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
                      <FormField
                        control={form.control}
                        name="dueDate"
                        render={({ field }) => (
                          <FormItem className="flex mt-2 flex-col">
                            <FormLabel>Due Date</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) => date < new Date()}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="space-y-4">
                      <div>
                        <FormLabel>
                          <span className="text-primary">
                            {`Attachments `}
                            <span className="text-gray-400 font-thin">
                              (optional , 1 MB max size)
                            </span>
                          </span>
                        </FormLabel>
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
                      </div>
                    </div>
                    <div></div>
                    <div>
                      <button
                        type="button"
                        onClick={() => SetIsLocationOpen((prev) => !prev)}
                        className="bg-slate-200 text-sm rounded border border-slate-400 shadow-md p-2"
                      >
                        Add Location {isLocationOpen ? "-" : "+"}
                      </button>
                    </div>

                    {isLocationOpen && (
                      <div className="space-y-4">
                        <LocationPicker
                          onLocationSelect={handleLocationSelect}
                        />

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="country"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Country</FormLabel>
                                <Select
                                  onValueChange={(value) => {
                                    field.onChange(value);
                                    setSelectedCountry(value);
                                  }}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select country" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {countries.map((country) => (
                                      <SelectItem
                                        key={country.code}
                                        value={country.code}
                                      >
                                        {country.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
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
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          {/* <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sddtate</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={!selectedCountry}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select state" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {availableStates.map((state) => (
                                  <SelectItem key={state.code} value={state.code}>
                                    {state.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      /> */}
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
                                <Input {...field} />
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
                                  <Input {...field} />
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
                                  <Input {...field} />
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
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between pt-6">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => SetNewTicket(false)}
                        className="cancel-button"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="highlight-button">
                        Create Ticket
                      </Button>
                    </div>
                  </form>
                  <hr className="my-8" />
                </Form>
                    </div>
                  </DialogContent>
                </Dialog>

              

              <div>
                <div className="flex justify-evenly w-full 2xl:pr-10 items-center">
                  {/* First Box */}
                  <div className="p-4 w-[170px] flex gap-4 text-center">
                    <div className="flex flex-col">
                      <h1 className="text-lg font-semibold flex items-center gap-2">
                        <Ticket className="w-6 h-6" />
                        <span className="text-2xl">4</span>
                      </h1>
                      <span className="text-sm ">Total Tickets</span>
                    </div>
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-9 border-l border-[#c9caca]"></div>

                  {/* Second Box */}
                  <div className="p-4 w-[170px] flex gap-4 text-center">
                    <div className="flex flex-col">
                      <h1 className="text-lg font-semibold flex items-center gap-2">
                        <Ticket className="w-6 h-6" />
                        <span className="text-2xl">2</span>
                      </h1>
                      <span className="text-sm ">Resolved Tickets</span>
                    </div>
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-9 border-l border-[#c9caca]"></div>
                  {/* Third Box */}
                  <div className="p-4 w-[170px] flex gap-4 text-center">
                    <div className="flex flex-col">
                      <h1 className="text-lg font-semibold flex items-center gap-2">
                        <Ticket className="w-6 h-6" />
                        <span className="text-2xl">2</span>
                      </h1>
                      <span className="text-sm ">Inprogress Tickets</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-10">
                <Card className="p-6" id="project-milestones">
                  <TicketListTable TicktList={TicktList} />
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default SupportPage;
