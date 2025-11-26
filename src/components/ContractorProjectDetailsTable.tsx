import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trash2, Upload, FileText, Edit2, Check } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import FileActions from "@/components/FileActions";
import FileUploadBox from "@/components/FileUploadBox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";

interface ProjectDetailsTableProps {
  project: {
    name: string;
    description: string;
    status: string;
    priority: string;
    startDate: Date;
    endDate: Date;
    contractor: string;
    regionalHead?: string; // Added Regional Head field
    location: string;
    country: string;
    state: string;
    latitude: number;
    longitude: number;
    address: string;
    city: string;
    district: string;
    postalCode: string;
    thumbnail?: string;
    timeAllocated?: number; // in months
    files?: { id: string; name: string; size: number }[];
    timestamp: string; // Added timestamp field
  };
}

export function ContractorProjectDetailsTable({ project }: ProjectDetailsTableProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const [files, setFiles] = useState(project.files || [
    { id: '1', name: 'Project_Plan.pdf', size: 2500000 },
    { id: '2', name: 'Site_Survey.pdf', size: 1800000 },
    { id: '3', name: 'Budget_Estimation.xlsx', size: 500000 }
  ]);

  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState(`This ambitious construction project encompasses the development of a state-of-the-art commercial complex spanning 50,000 square feet. The development features a modern architectural design with sustainable elements, including solar panels and rainwater harvesting systems. The building will house premium office spaces, a collaborative workspace hub, and retail outlets on the ground floor. Special attention has been given to energy efficiency, with smart building management systems and LEED certification goals in mind. The construction involves advanced structural engineering techniques, including deep foundations and a steel-concrete composite framework. The facade will feature a combination of glass curtain walls and precast concrete panels, creating a striking visual impact while maintaining thermal efficiency. The project includes extensive landscaping, underground parking facilities, and state-of-the-art security systems. Our team is implementing BIM (Building Information Modeling) throughout the construction process to ensure precise coordination and minimize potential conflicts during execution.`);

  const [editedProject, setEditedProject] = useState({
    ...project,
    status: "Not Started",
    priority: "Medium",
    contractor: "XYZ Builders",
    regionalHead: "John Smith" // Default value for Regional Head
  });

  const form = useForm({
    defaultValues: {
      address: project.address || "NH 544, Near KINFRA Park",
      city: project.city || "Koratty",
      district: project.district || "Thrissur",
      state: project.state || "Kerala",
      country: project.country || "India",
      postalCode: project.postalCode || "680308"
    }
  });

  const projectWithDefaults = {
    ...project,
    status: "Not Started",
    priority: "Medium",
    contractor: "XYZ Builders",
    regionalHead: "John Smith" // Default value for Regional Head
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = 'pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ';
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [76.3721, 10.2324], // Koratty coordinates
      zoom: 12
    });

    marker.current = new mapboxgl.Marker({ color: "#fbbf24", draggable: isEditing })
      .setLngLat([76.3721, 10.2324])
      .setPopup(new mapboxgl.Popup().setHTML(`<h3>${projectWithDefaults.name}</h3>`))
      .addTo(map.current);

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Handle map clicks when in edit mode
    map.current.on('click', (e) => {
      if (isEditing && marker.current) {
        const { lng, lat } = e.lngLat;
        marker.current.setLngLat([lng, lat]);
        
        // Update form values with reverse geocoding
        fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`)
          .then(response => response.json())
          .then(data => {
            const features = data.features[0];
            if (features) {
              const context = features.context || [];
              const address = features.place_name;
              const city = context.find((c: any) => c.id.includes('place'))?.text;
              const district = context.find((c: any) => c.id.includes('district'))?.text;
              const state = context.find((c: any) => c.id.includes('region'))?.text;
              const country = context.find((c: any) => c.id.includes('country'))?.text;
              const postalCode = context.find((c: any) => c.id.includes('postcode'))?.text;

              form.setValue('address', address || '');
              form.setValue('city', city || '');
              form.setValue('district', district || '');
              form.setValue('state', state || '');
              form.setValue('country', country || '');
              form.setValue('postalCode', postalCode || '');
            }
          })
          .catch(error => {
            console.error('Error fetching location details:', error);
            toast.error('Failed to fetch location details');
          });
      }
    });

    // Enable/disable marker dragging based on edit mode
    if (marker.current) {
      marker.current.setDraggable(isEditing);
    }

    return () => map.current?.remove();
  }, [projectWithDefaults.name, isEditing]);

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      toast.success("Project details updated successfully");
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (field: string, value: string) => {
    setEditedProject(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUpdateDescription = () => {
    setIsEditing(false);
    toast.success("Project description updated successfully");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (fileList) {
      const newFiles = Array.from(fileList).map((file, index) => ({
        id: `new-${Date.now()}-${index}`,
        name: file.name,
        size: file.size
      }));
      setFiles([...files, ...newFiles]);
      toast.success("Files uploaded successfully");
    }
  };

  const removeFile = (id: string) => {
    setFiles(files.filter(file => file.id !== id));
    toast.success("File deleted successfully");
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const milestoneProgress = 75;
  const taskProgress = 60;
  const overallProgress = Math.round((milestoneProgress + taskProgress) / 2);

  const truncatedDescription = editedDescription.slice(0, 200) + "...";

  const handleUpdateLocation = (values: any) => {
    toast.success("Location details updated successfully");
    setIsEditing(false);
  };

  const handleThumbnailUpdate = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedProject(prev => ({
          ...prev,
          thumbnail: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
      toast.success("Thumbnail updated successfully");
    }
  };

  const handleThumbnailDelete = () => {
    setEditedProject(prev => ({
      ...prev,
      thumbnail: undefined
    }));
    toast.success("Thumbnail deleted successfully");
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* Progress Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-lg">Overall Progress</span>
              <span className="font-medium text-lg">{overallProgress}%</span>
            </div>
            <div className="relative pt-1">
              <Progress value={overallProgress} className="h-3 rounded-full" />
            </div>
          </div>
        </Card>
        <Card className="p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-lg">Milestones</span>
              <span className="font-medium text-lg">{milestoneProgress}%</span>
            </div>
            <div className="relative pt-1">
              <Progress value={milestoneProgress} className="h-3 rounded-full" />
            </div>
          </div>
        </Card>
        <Card className="p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-lg">Tasks</span>
              <span className="font-medium text-lg">{taskProgress}%</span>
            </div>
            <div className="relative pt-1">
              <Progress value={taskProgress} className="h-3 rounded-full" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Project Overview Card */}
        <Card className="lg:col-span-7 p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="flex flex-col space-y-6">
            {/* Thumbnail Section */}
            <div className="relative">
              {project.thumbnail || editedProject.thumbnail ? (
                <div className="relative w-full h-64 rounded-lg overflow-hidden">
                  <img
                    src={editedProject.thumbnail || project.thumbnail}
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
                              onClick={() => document.getElementById('thumbnail-upload')?.click()}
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
                <div className="relative w-full h-64 bg-gray-100 dark:bg-gray-800 flex items-center justify-center rounded-lg overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a"
                    alt="Default construction project thumbnail"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    {isEditing ? (
                      <Button
                        variant="outline"
                        onClick={() => document.getElementById('thumbnail-upload')?.click()}
                        className="bg-white/20 hover:bg-white/40"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Add Thumbnail
                      </Button>
                    ) : (
                      <span className="text-white text-lg font-medium">Construction in Progress</span>
                    )}
                  </div>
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
                <h2 className="text-3xl font-bold">{editedProject.name}</h2>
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
                          {isDescriptionExpanded ? editedDescription : truncatedDescription}
                        </p>
                        <Button
                          variant="link"
                          onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                          className="mt-2 h-auto p-0 text-sm font-medium text-primary hover:no-underline"
                        >
                          {isDescriptionExpanded ? "Show Less" : "Read More"}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Time Allocated</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={editedProject.timeAllocated || 12}
                      onChange={(e) => handleInputChange('timeAllocated', e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-lg font-semibold">{editedProject.timeAllocated || 12} months</p>
                  )}
                </div>
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Expected Completion</span>
                  {isEditing ? (
                    <Input
                      type="date"
                      value={format(new Date(editedProject.endDate), "yyyy-MM-dd")}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-lg font-semibold">{format(new Date(editedProject.endDate), "PPP")}</p>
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
                        value={editedProject.status}
                        onValueChange={(value) => handleInputChange('status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Not Started">Not Started</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      editedProject.status
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Priority</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Select
                        value={editedProject.priority}
                        onValueChange={(value) => handleInputChange('priority', value)}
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
                      editedProject.priority
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Start Date</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={format(new Date(editedProject.startDate), "yyyy-MM-dd")}
                        onChange={(e) => handleInputChange('startDate', e.target.value)}
                      />
                    ) : (
                      format(new Date(editedProject.startDate), "PPP")
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">End Date</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={format(new Date(editedProject.endDate), "yyyy-MM-dd")}
                        onChange={(e) => handleInputChange('endDate', e.target.value)}
                      />
                    ) : (
                      format(new Date(editedProject.endDate), "PPP")
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Contractor</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Input
                        value={editedProject.contractor}
                        onChange={(e) => handleInputChange('contractor', e.target.value)}
                      />
                    ) : (
                      editedProject.contractor
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Regional Head</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Input
                        value={editedProject.regionalHead || "John Smith"}
                        onChange={(e) => handleInputChange('regionalHead', e.target.value)}
                      />
                    ) : (
                      editedProject.regionalHead || "John Smith"
                    )}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Location Card with Map */}
        <Card className="lg:col-span-5 p-6 glass-card hover:shadow-lg transition-all duration-300">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">Project Location</h3>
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
          <div className="space-y-4">
            <div className="h-[500px] rounded-lg overflow-hidden">
              <div ref={mapContainer} className="w-full h-full" />
            </div>
            {isEditing ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleUpdateLocation)} className="space-y-4">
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
                  <Button type="submit" className="w-full">Save Location</Button>
                </form>
              </Form>
            ) : (
              <>
                <p><span className="font-medium">Address:</span> {form.getValues().address}</p>
                <p><span className="font-medium">City:</span> {form.getValues().city}</p>
                <p><span className="font-medium">District:</span> {form.getValues().district}</p>
                <p><span className="font-medium">State:</span> {form.getValues().state}</p>
                <p><span className="font-medium">Country:</span> {form.getValues().country}</p>
                <p><span className="font-medium">Postal Code:</span> {form.getValues().postalCode}</p>
              </>
            )}
          </div>
        </Card>
      </div>

      <div className="gap-6">
        <div className="lg:col-span-12">
          {/* Left column content if any */}
        </div>
        <div className="lg:col-span-5 space-y-6">
          {/* File Upload Section */}
          <Card className="p-6 glass-card hover:shadow-lg transition-all duration-300">
            <FileUploadBox
              files={files}
              onUpload={handleFileUpload}
              onDelete={removeFile}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
