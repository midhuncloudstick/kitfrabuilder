// Updated UpdateTask.tsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import { AudioRecorder } from "react-audio-voice-recorder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Play, Pause, ChevronDown, ChevronUp, MapPin, Video, Loader2, Edit, Trash2 } from "lucide-react"; // Added Edit and Trash2 icons
import WaveSurfer from "wavesurfer.js";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import LocationPicker from "@/components/LocationPicker";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { Navigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import axios from "axios";
import { CreateTaskUpdates, getTaskUpdate, deleteTaskUpdates } from "@/redux/slices/TaskSlice"; // Added updateTaskUpdates and deleteTaskUpdates
import { useAppSelector } from "@/redux/hooks";
import { User } from "@/types/user";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "./ui/tooltip";

interface TaskUpdates {
  ID: number | any;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: null;
  user_id: number;
  project_id: number;
  title: string;
  description: string;
  voice_messages: any[]; // Changed from [] to any[]
  location: string;
  longitude: number;
  latitude: number;
  timestamp: string;
  files: any[]; // Changed from [] to any[]
  user?: User;
  locationName?: string; // Add locationName to store the human-readable address
}

interface TaskHistory {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: null;
  task_id: number;
  user_id: number;
  action: string;
  old_value: string;
  field_name: string;
  new_value: string;
  updated_at: string;
  user: User;
}

interface CustomAudioPlayerProps {
  src: string | string[];
}

interface UpdateSectionProps {
  open: any; // Replace 'any' with your actual state type
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  cancel: any; // Replace 'any' with your actual state type
  setCancel: React.Dispatch<React.SetStateAction<boolean>>; // Replace 'any' with your actual state type
}

const CustomAudioPlayer: React.FC<CustomAudioPlayerProps> = ({ src }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  

  useEffect(() => {
    if (!waveformRef.current) return;

    const rawSrc = Array.isArray(src) ? src[0] : src;
    const isBlobUrl = rawSrc.startsWith("blob:");

    const loadAudio = async (url: string) => {
      if (wavesurfer.current) {
        wavesurfer.current.unAll();
        wavesurfer.current.destroy();
      }

      if (!isBlobUrl) {
        try {
          const response = await fetch(url);
          if (!response.ok) throw new Error("Failed to fetch audio file");
          const contentType = response.headers.get("Content-Type");
          if (!contentType || !contentType.includes("audio")) {
            throw new Error("URL is not an audio file");
          }

          const audioBlob = await response.blob();
          const audioUrl = URL.createObjectURL(audioBlob);

          const ws = WaveSurfer.create({
            container: waveformRef.current,
            waveColor: "#ddd",
            progressColor: "#4F46E5",
            cursorColor: "transparent",
            barWidth: 2,
            height: 30,
            interact: true,
            backend: "WebAudio"
          });

          wavesurfer.current = ws;
          ws.load(audioUrl);

          ws.on("play", () => setIsPlaying(true));
          ws.on("pause", () => setIsPlaying(false));
          ws.on("finish", () => setIsPlaying(false));
        } catch (error) {
          console.error("Error loading audio:", error);
        }
      } else {
        const ws = WaveSurfer.create({
          container: waveformRef.current,
          waveColor: "#ddd",
          progressColor: "#4F46E5",
          cursorColor: "transparent",
          barWidth: 2,
          height: 30,
          interact: true,
          backend: "WebAudio"
        });

        wavesurfer.current = ws;
        ws.load(rawSrc);

        ws.on("play", () => setIsPlaying(true));
        ws.on("pause", () => setIsPlaying(false));
        ws.on("finish", () => setIsPlaying(false));
      }
    };

    loadAudio(rawSrc);

    return () => {
      if (wavesurfer.current) {
        wavesurfer.current.unAll();
        wavesurfer.current.destroy();
      }
    };
  }, [src]);

  const togglePlay = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!wavesurfer.current) return;
    wavesurfer.current.playPause();
  };

  return (
    <div className="flex items-center h-10 gap-3 bg-primary text-white px-2 rounded-xl">
      <button
        type="button"
        onClick={togglePlay}
        className="hover:bg-gray-700 p-2 rounded-full transition-colors"
      >
        {isPlaying ? <Pause size={17} /> : <Play size={17} />}
      </button>
      <div ref={waveformRef} className="flex-1 h-8"></div>
    </div>
  );
};

const NewCustomAudioPlayer = ({ src }: { src: string }) => {
  const [duration, setDuration] = useState<string>("Loading...");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const tempAudio = new Audio(src);
    tempAudio.preload = "metadata";

    const handleLoadedMetadata = () => {
      if (tempAudio.duration !== Infinity && !isNaN(tempAudio.duration)) {
        const minutes = Math.floor(tempAudio.duration / 60);
        const seconds = Math.floor(tempAudio.duration % 60);
        setDuration(`${minutes}:${seconds.toString().padStart(2, "0")}`);
      }
      tempAudio.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };

    tempAudio.addEventListener("loadedmetadata", handleLoadedMetadata);

    const timeout = setTimeout(() => {
      if (duration === "Loading...") {
        setDuration("--:--");
      }
    }, 3000);

    return () => {
      tempAudio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      clearTimeout(timeout);
    };
  }, [src]);

  return (
    <div className="custom-audio-player">
      <audio ref={audioRef} src={src} controls className="w-full" />
      <div className="duration-display text-sm text-gray-500 mt-1"></div>
    </div>
  );
};

const UpdateTask: React.FC<UpdateSectionProps> = ({ open, setOpen, cancel, setCancel }) => {
  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
  const [updates, setUpdates] = useState<TaskUpdates[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [viewableFiles, setViewableFiles] = useState<any[]>([]);
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ file: File; previewUrl: string; type: string }>
  >([]);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false); // New state for confirmation dialog
  const [updateIdToDelete, setUpdateIdToDelete] = useState<number | null>(null); // New state to store ID of update to delete
      const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);


  const mapDivRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      latitude: "",
      longitude: ""
    }
  });

  const { id, taskId,milestoneId} = useParams<{ id: string; taskId: string;milestoneId:string}>();
  const dispatch = useDispatch<AppDispatch>();
  const taskUpdate = useAppSelector((state) => state.tasks.taskupdates);
  const upadateList = useAppSelector((state) => state.tasks?.taskupdates);

  const [editingUpdateId, setEditingUpdateId] = useState<number | null>(null); // New state for editing


  // Mapbox access token
  const MAPBOX_ACCESS_TOKEN = "pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ";

  const getPlaceName = useCallback(async (latitude: number, longitude: number) => {
    try {
      const response = await axios.get(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json`,
        {
          params: {
            access_token: MAPBOX_ACCESS_TOKEN,
            types: 'place,locality,neighborhood,address'
          }
        }
      );
      if (response.data.features && response.data.features.length > 0) {
        return response.data.features[0].place_name;
      }
      return "Location not found";
    } catch (error) {
      console.error("Error during reverse geocoding:", error);
      return "Error fetching location";
    }
  }, [MAPBOX_ACCESS_TOKEN]);

  const getTaskUdateData = async () =>{
    try {
      if (id) {
      const projectId = Number(id);
      const taskid = Number(taskId);
      if (projectId) {
       await dispatch(getTaskUpdate({ milestoneId: Number(milestoneId), taskid })).unwrap();
      }
    }
    } catch (error: any) {
        console.error("errorhbdjh",error);
        // Check for "Access denied" in different possible error structures
        if (
          error?.error?.includes("Access denied") ||
          error?.response?.data?.error?.includes("Access denied") ||
          (typeof error === 'string' && error.includes("Access denied"))
        ) {
          
          setHasAccessDeniedError(true);
        }
      }
  }

  useEffect(() => {
    getTaskUdateData()
  }, [id, taskId, dispatch]);

  useEffect(() => {
    if (cancel) {
      resetForm();
    }
    setCancel(false)
  }, [cancel])

  useEffect(() => {
    const processUpdates = async () => {
      const updatesWithLocationNames = await Promise.all(
        upadateList.map(async (update: TaskUpdates) => {
          if (update.latitude && update.longitude) {
            const placeName = await getPlaceName(update.latitude, update.longitude);
            return { ...update, locationName: placeName };
          }
          return update;
        })
      );
      setUpdates(updatesWithLocationNames);
    };

    if (upadateList && upadateList.length > 0) {
      processUpdates();
    } else {
      setUpdates([]);
    }
  }, [upadateList, getPlaceName]);

  const handleLocationSelect = (location: {
    address: string;
    lngLat: [number, number];
  }) => {
    form.setValue("latitude", location.lngLat[1].toString());
    form.setValue("longitude", location.lngLat[0].toString());
    setAddress(location?.address);
  };

  const handleOpenMapFun = () => {
    setIsMapOpen((prev) => !prev);
    setTimeout(() => {
      mapDivRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleFileClick = useCallback(
    (clickedIndex: number, filesToView: any[]) => {
      const filteredFiles = filesToView.filter(
        (file: any) =>
          file?.file_type?.includes("image") ||
          file?.file_type?.includes("video")
      );

      const clickedFile = filesToView[clickedIndex];
      const newIndex = filteredFiles.findIndex(
        (f: any) => f.file_path === clickedFile.file_path
      );

      setViewableFiles(filteredFiles);
      setCurrentFileIndex(newIndex >= 0 ? newIndex : 0);
      setIsFileDialogOpen(true);
    },
    []
  );

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFiles = Array.from(files).map((file) => {
      const previewUrl = URL.createObjectURL(file);
      const type = file.type.split("/")[0];
      return { file, previewUrl, type };
    });

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleUploadRemove = (indexToRemove: number) => {
    URL.revokeObjectURL(uploadedFiles[indexToRemove].previewUrl);
    setUploadedFiles((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleRemoveExistingFile = (fileToRemove: any) => {
    setImages((prev) => prev.filter((img) => img !== fileToRemove.file_path));
    setUpdates((prevUpdates) =>
      prevUpdates.map((update) =>
        update.ID === editingUpdateId
          ? {
            ...update,
            files: update.files.filter((f: any) => f.file_path !== fileToRemove.file_path),
          }
          : update
      )
    );
  };

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsDialogOpen(true);
  };

  const handleRemoveExistingVoiceMessage = (fileToRemove: any) => {
    setUpdates((prevUpdates) =>
      prevUpdates.map((update) =>
        update.ID === editingUpdateId
          ? {
            ...update,
            files: update.files.filter((f: any) => f.file_path !== fileToRemove.file_path),
          }
          : update
      )
    );
  };


  const addAudioElement = (blob: Blob) => {
    setVoiceBlob(blob);
    const previewUrl = URL.createObjectURL(blob);
    setVoicePreviewUrl(previewUrl);
    toast.success("Voice recording saved");
  };

  const handleTaskUpdate = async () => {
    setLocalLoading(true);
    if (!title || !description) {
      toast.error("Title and Description are required.");
      setLocalLoading(false);
      return;
    }

    const projectid = Number(id);
    const taskid = Number(taskId);
    const userId = localStorage.getItem("userid");

    if (!projectid || !userId) {
      toast.error("Missing project or user ID.");
      setLocalLoading(false);
      return;
    }

    const latitude = form.getValues("latitude");
    const longitude = form.getValues("longitude");

    const formData = new FormData();
    formData.append(
      "data",
      JSON.stringify({
        title,
        description,
        location: address,
        longitude: Number(longitude),
        latitude: Number(latitude)
      })
    );

    uploadedFiles.forEach(({ file }) => {
      formData.append("files", file);
    });

    if (voiceBlob) {
      formData.append("files", voiceBlob, "audio.webm");
    }

    try {

      // Create new task update
      await dispatch(
        CreateTaskUpdates({ milestoneId:Number(milestoneId), data: formData, taskid })
      ).unwrap();
      toast.success("Update successfully posted!");

      await dispatch(getTaskUpdate({ milestoneId:Number(milestoneId), taskid })).unwrap();
      resetForm();
    } catch (error) {
      console.error("Error posting update:", error);
      toast.error("Failed to post update.");
      if (axios.isAxiosError(error)) {
        console.error("Error details:", error.response?.data);
      }
    } finally {
      setLocalLoading(false);
    }
  };

  const handleEditClick = (update: TaskUpdates) => {
    setEditingUpdateId(update.ID);
    setTitle(update.title);
    setDescription(update.description);
    setAddress(update.location);
    form.setValue("latitude", update.latitude?.toString() || "");
    form.setValue("longitude", update.longitude?.toString() || "");

    // Set existing files and voice messages
    const existingFiles = update.files.filter((f: any) => f.file_type.includes("image") || f.file_type.includes("video"));
    const existingVoiceMessages = update.files.filter((f: any) => f.file_type.includes("audio"));

    setImages(existingFiles.map((f: any) => f.file_path)); // Assuming images state is for paths
    setVoicePreviewUrl(existingVoiceMessages.length > 0 ? `${apiBaseUrl}/files/${existingVoiceMessages[0].file_path}` : null);
    setVoiceBlob(null); // Clear any newly recorded blobs
    setUploadedFiles([]); // Clear any newly uploaded files
    setOpen(true); // Open the form section
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to the top of the form
  };

  const handleDeleteClick = (updateId: number) => {
    setUpdateIdToDelete(updateId);
    setIsConfirmDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (updateIdToDelete === null) return;

    setLocalLoading(true);
    const projectid = Number(id);
    const taskid = Number(taskId);
    try {
      await dispatch(deleteTaskUpdates({ taskId, updateId: updateIdToDelete.toString(), milestoneId: milestoneId })).unwrap();
      toast.success("Task update successfully deleted!");
      await dispatch(getTaskUpdate({ milestoneId:Number(milestoneId), taskid })).unwrap(); // Re-fetch updates
    } catch (error) {
      console.error("Failed to delete update:", error);
      toast.error("Failed to delete update.");
    } finally {
      setLocalLoading(false);
      setIsConfirmDialogOpen(false); // Close the dialog
      setUpdateIdToDelete(null); // Clear the ID
    }
  };


  const resetForm = () => {
    setTitle("");
    setDescription("");
    setVoiceBlob(null);
    setVoicePreviewUrl(null);
    setImages([]);
    setUploadedFiles([]);
    setOpen(false)
    setEditingUpdateId(null); // Reset editing state
    form.reset();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleDescriptionExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    if (api) {
      api.scrollTo(currentImageIndex, true);
    }
  }, [isDialogOpen, api, currentImageIndex]);

  useEffect(() => {
    return () => {
      uploadedFiles.forEach(({ previewUrl }) => {
        URL.revokeObjectURL(previewUrl);
      });
      if (voicePreviewUrl) URL.revokeObjectURL(voicePreviewUrl);
    };
  }, [uploadedFiles, voicePreviewUrl]);

  return (
    <div className="max-h-[500px] overflow-auto hide-scrollbar hover-scrollbar">
      {/* Image Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-w-[40vw] h-[60vh]">
          <div className="w-full flex items-center justify-center">
            <Carousel
              setApi={setApi}
              className="w-full flex items-center max-w-lg"
            >
              <CarouselContent>
                {images.map((img, index) => (
                  <CarouselItem key={index}>
                    <img
                      src={`${apiBaseUrl}/files/${img}`} // Adjusted to use apiBaseUrl for existing images
                      alt={`Update ${index + 1}`}
                      className="rounded mx-auto my-auto flex items-center max-h-[400px]"
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        </DialogContent>
      </Dialog>

      {/* File Dialog */}
      <Dialog open={isFileDialogOpen} onOpenChange={setIsFileDialogOpen}>
        <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
          <Carousel
            setApi={setApi}
            className="w-full h-full flex flex-col items-center justify-center"
            opts={{ startIndex: currentFileIndex }}
          >
            <CarouselContent className="h-full">
              {viewableFiles.map((file: any, index: number) => (
                <CarouselItem key={index} className="h-full flex items-center justify-center">
                  {file?.file_type?.includes("image") ? (
                    <img
                      src={`${apiBaseUrl}/files/${file?.file_path}`}
                      alt={`File ${index + 1}`}
                      className="max-h-[70vh] max-w-[70vw] object-contain rounded"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : file?.file_type?.includes("video") ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <video
                        controls
                        autoPlay={index === currentFileIndex}
                        className="max-h-[70vh] max-w-[70vw]"
                      >
                        <source
                          src={`${apiBaseUrl}/files/${file?.file_path}`}
                          type={file?.file_type}
                        />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  ) : null}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
          </Carousel>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
          <Carousel
            setApi={setApi}
            className="w-full h-full flex flex-col items-center justify-center"
            opts={{ startIndex: currentUploadIndex }}
          >
            <CarouselContent className="h-full">
              {uploadedFiles.map((upload, index) => (
                <CarouselItem key={index} className="h-full flex items-center justify-center">
                  {upload.type === "image" ? (
                    <img
                      src={upload.previewUrl}
                      alt={`Upload ${index + 1}`}
                      className="max-h-[70vh] max-w-[70vw] object-contain rounded"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <video
                        controls
                        autoPlay={index === currentUploadIndex}
                        className="max-h-[70vh] max-w-[70vw]"
                      >
                        <source src={upload.previewUrl} type={upload.file.type} />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  )}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
          </Carousel>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this update? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <div className="w-full">
        {open && <div className="bg-card p-1 rounded-xl w-full py-6 px-3 shadow-sm fade-in">
          <Form {...form}>
            <form onSubmit={(e) => {
              e.preventDefault();
              handleTaskUpdate();
            }} className="space-y-4">
              <div>
                <Input
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full"
                  required
                />
              </div>
              <div>
                <Textarea
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-h-[100px]"
                  required
                />
              </div>
              <div className="space-y-4">
                <div className="flex flex-col gap-4">
                  <div className="bg-background p-4 flex rounded-lg">
                    <AudioRecorder
                      classes={{
                        AudioRecorderClass: "!text-gray-500 !rounded-lg relative",
                        AudioRecorderStartSaveClass: "!text-gray-500 !rounded",
                        AudioRecorderPauseResumeClass: "!text-white !rounded",
                        AudioRecorderDiscardClass: "!text-white !rounded"
                      }}
                      onRecordingComplete={addAudioElement}
                      downloadOnSavePress={false}
                      downloadFileExtension="webm"
                      showVisualizer={true}
                    />
                  </div>
                  {voicePreviewUrl && (
                    <div className="voice-player group relative">
                      <p className="text-sm text-gray-500 mb-2">Audio Preview:</p>
                      <NewCustomAudioPlayer src={voicePreviewUrl} />
                      <button
                        type="button"
                        onClick={() => { setVoiceBlob(null); setVoicePreviewUrl(null); }}
                        className="absolute top-0 right-0 p-1 bg-black bg-opacity-50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  {editingUpdateId && updates.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("audio")).length > 0 && (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-500">Existing Audio Recordings:</p>
                      {updates.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("audio")).map((file: any, index: number) => (
                        <div
                          key={`existing-audio-${index}`}
                          className="voice-player group relative"
                        >
                          <NewCustomAudioPlayer src={`${apiBaseUrl}/files/${file.file_path}`} />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingVoiceMessage(file)}
                            className="absolute top-0 right-0 p-1 bg-black bg-opacity-50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <Input
                    type="file"
                    multiple
                    ref={fileInputRef}
                    accept="image/*,video/*"
                    onChange={handleImageUpload}
                    className="w-full"
                  />
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {uploadedFiles.map((upload, index) => (
                      <div key={index} className="relative group">
                        {upload.type === "image" ? (
                          <img
                            onClick={() => {
                              setCurrentUploadIndex(index);
                              setIsUploadDialogOpen(true);
                            }}
                            src={upload.previewUrl}
                            alt={`Upload ${index + 1}`}
                            className="rounded w-14 h-14 object-cover cursor-pointer"
                          />
                        ) : (
                          <div
                            onClick={() => {
                              setCurrentUploadIndex(index);
                              setIsUploadDialogOpen(true);
                            }}
                            className="relative rounded w-14 h-14 bg-gray-200 flex items-center justify-center cursor-pointer"
                          >
                            <video className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100">
                              <source src={upload.previewUrl} type={upload.file.type} />
                            </video>
                            <div className="absolute inset-0 flex items-center justify-center group-hover:opacity-0">
                              <Video size={24} className="text-gray-600" />
                            </div>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUploadRemove(index);
                          }}
                          className="absolute top-0 right-0 p-1 bg-black bg-opacity-50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {editingUpdateId && updates.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("image") || f.file_type.includes("video")).length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {updates.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("image") || f.file_type.includes("video")).map((file: any, index: number) => {
                      const fileType = file.file_type.split("/")[0];
                      const filePath = `${apiBaseUrl}/files/${file.file_path}`;
                      return (
                        <div key={`existing-media-${index}`} className="relative group">
                          {fileType === "image" ? (
                            <img
                              src={filePath}
                              alt={`Existing file ${index + 1}`}
                              className="rounded w-14 h-14 object-cover"
                            />
                          ) : (
                            <div className="relative rounded w-14 h-14 bg-gray-200 flex items-center justify-center">
                              <video className="absolute inset-0 w-full h-full object-cover">
                                <source src={filePath} type={file.file_type} />
                              </video>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Video size={24} className="text-gray-600" />
                              </div>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingFile(file)}
                            className="absolute top-0 right-0 p-1 bg-black bg-opacity-50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {isMapOpen && (
                  <div id="map-div" ref={mapDivRef} className="space-y-4">
                    <LocationPicker onLocationSelect={handleLocationSelect} />
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <Button
                    onClick={handleOpenMapFun}
                    type="button"
                    className="text-white"
                  >
                    <MapPin size={20} />
                  </Button>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="latitude"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              placeholder="Latitude"
                              {...field}
                              onChange={(e) => field.onChange(e.target.value)}
                            />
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
                          <FormControl>
                            <Input
                              placeholder="Longitude"
                              {...field}
                              onChange={(e) => field.onChange(e.target.value)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {editingUpdateId && (
                  <Button type="button" onClick={resetForm} variant="outline" className="w-full">
                    Cancel
                  </Button>
                )}
                <Button type="submit" className="w-full">
                  {!localLoading ? (
                    <span>{editingUpdateId ? "Update" : "Post Update"}</span>
                  ) : (
                    <span className="flex gap-2 items-center">
                      {editingUpdateId ? "Updating" : "Posting"}
                      <span className="animate-spin">
                        <Loader2 />
                      </span>
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>}

        {updates?.length > 0 ? (
          <div className="space-y-6 p-3 mt-4">
            {updates?.map((update) => {
              const maxLength = 70;
              const isLongText = update?.description?.length > maxLength;
              const isExpanded = expandedIds[update?.ID];

              const trimmedText = isLongText
                ? update?.description?.slice(
                  0,
                  update?.description?.lastIndexOf(" ", maxLength)
                ) + "..."
                : update?.description;

              const mediaFiles = update?.files?.filter(
                (file: any) =>
                  file?.file_type?.split("/")[0] === "image" ||
                  file?.file_type?.split("/")[0] === "video"
              );

              return (
                <div id={update?.ID} key={update?.ID}>
                  <Card className="p-6 bg-background mb-4 fade-in relative">
                    <div className="flex w-full justify-end items-center pb-3">

                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent card expansion
                          handleDeleteClick(update.ID);
                        }}
                        className="bg-red-500 p-2 rounded-full text-white"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex flex-col gap-2 2xl:flex-row 2xl:gap-0 justify-between items-start">
                      <div className="flex gap-3 items-start">
                        {update?.user?.profile_image ? (
                          <div>
                            <img
                              src={update?.user?.profile_image ? `${apiBaseUrl}/files/${update.user.profile_image}` : ''}
                              alt={update?.user?.username}
                              className="w-8 h-8 rounded-full"
                            />
                          </div>

                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex justify-center items-center ">
                            <span>{update.user.firstname[0]}</span>
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex flex-col">
                            <p className="text-sm font-medium">
                              {update?.user?.username}
                            </p>
                            <span className="text-[11px] text-gray-400">
                              {update?.user?.phone_number}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs">
                        {new Date(update?.UpdatedAt).toLocaleString()}
                      </p>
                    </div>
                    <h3 className="font-semibold my-2 cursor-default pl-3 text-base">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              {update?.title && update.title.length > 20
                                ? update.title.substring(0, 20) + "..."
                                : update?.title}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{update?.title}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </h3>
                    <div className="pl-3">
                      <p className="mb-2 text-sm max-w-[270px] break-words overflow-hidden">
                        {isExpanded ? update?.description : trimmedText}
                        {isLongText && (
                          <button
                            onClick={() => toggleDescriptionExpand(update?.ID)}
                            className="text-blue-500 text-sm underline ml-1"
                          >
                            {isExpanded ? "See Less" : "See More"}
                          </button>
                        )}
                      </p>
                    </div>
                    <div className="mt-2">
                      {update?.files?.some(
                        (file: any) => file?.file_type?.split("/")[0] === "audio"
                      ) && (
                          <div className="voice-player mb-2">
                            {update.files
                              .filter(
                                (file: any) =>
                                  file?.file_type?.split("/")[0] === "audio"
                              )
                              .map((file: any) => (
                                <NewCustomAudioPlayer
                                  key={file?.file_path}
                                  src={`${apiBaseUrl}/files/${file?.file_path}`}
                                />
                              ))}
                          </div>
                        )}
                      <div className="flex gap-2">
                        {mediaFiles?.map((file: any, index: number) => {
                          const fileType = file?.file_type?.split("/")[0];
                          const filePath = apiBaseUrl + '/files/' + file?.file_path;
                          return (
                            <div key={index} className="relative group">
                              {fileType === "image" ? (
                                <img
                                  onClick={() =>
                                    handleFileClick(index, mediaFiles)
                                  }
                                  src={filePath}
                                  alt={`Update ${index + 1}`}
                                  className="rounded w-14 h-14 object-cover cursor-pointer"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = "none";
                                  }}
                                />
                              ) : fileType === "video" ? (
                                <div
                                  onClick={() =>
                                    handleFileClick(index, mediaFiles)
                                  }
                                  className="relative rounded w-14 h-14 bg-gray-200 flex items-center justify-center cursor-pointer"
                                >
                                  <video className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100">
                                    <source src={filePath} type={file?.file_type} />
                                  </video>
                                  <div className="absolute inset-0 flex items-center justify-center group-hover:opacity-0">
                                    <Video size={24} className="text-gray-600" />
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-2 p-2 rounded-lg pt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-medium flex items-center gap-2">
                          <MapPin size={14} /> Location:
                        </span>
                        {update?.locationName ? (
                          <span className="break-all">
                            {update?.locationName}
                          </span>
                        ) : update?.latitude && update?.longitude ? (
                          <div className="flex items-center gap-2">
                            <span className="break-all">
                              Lat: {update?.latitude}
                            </span>
                            <span className="break-all">
                              Long: {update?.longitude}
                            </span>
                          </div>
                        ) : (
                          <span>Not Specified.</span>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        ) : (
           <div>
                          <div>
                            <div className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center gap-2 py-4">
                                {hasAccessDeniedError ? (
                                  <p className="text-red-400 font-medium">
                                    You don't have permission to view this list
                                  </p>
                                ) : (
                                  <p className="text-muted-foreground font-medium">
                                    No recent Updates
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
        )}
      </div>
    </div>
  );
};

export default UpdateTask;