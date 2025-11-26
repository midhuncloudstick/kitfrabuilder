// Updated UpdateSubTask.tsx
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
import { filterProps } from "framer-motion";
import { CreateProjectUpdate, getProjecthistory, getProjectUpdate } from "@/redux/slices/projectSlice";
import { useAppSelector } from "@/redux/hooks";
import { CreateTaskUpdates, getTaskUpdate } from "@/redux/slices/TaskSlice";
import { User } from "@/types/user";
import { CreateSubTasks, CreatesubTaskUpdates, getsubTaskUpdate, deleteSubTaskUpdates } from "@/redux/slices/subTaskSlice"; // Added updateSubTaskUpdates and deleteSubTaskUpdates
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "./ui/tooltip";

interface SubTaskUpdates {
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
  file_path: string;
  user?: User;
}

interface SubTaskHistory {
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
  src: string;
}
interface UpdateSectionProps {
  open: any; // Replace 'any' with your actual state type
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
   cancel: any; // Replace 'any' with your actual state type
  setCancel: React.Dispatch<React.SetStateAction<boolean>>; // Replace 'any' with your actual state type
}



const NewCustomAudioPlayer: React.FC<CustomAudioPlayerProps> = ({ src }) => {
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

const MAX_LENGTH = 150;

const UpdateSubTask: React.FC<UpdateSectionProps> = ({open,setOpen,cancel,setCancel}) => {
   const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
   const MAPBOX_ACCESS_TOKEN = "pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ";

  const [userdata, setUserdata] = useState("");
  const [updateSubtask, setUpdateSubtask] = useState<SubTaskUpdates[]>([]);
  const [subtaskhistory, setSubtaskHistory] = useState<SubTaskHistory[]>([]);
  const [uploadImage, setUploadImage] = useState<File[]>([]);
  const [voiceMessage, setVoicemessage] = useState<File | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [file, setfile] = useState<string[]>([]);
  const [localLoading, setLocalLoading] = useState(false);

  const [updateimages, setupdateImages] = useState<string[]>([]);
  const [updateVideos, setupdateVideos] = useState<string[]>([]);
  const [locationNames, setLocationNames] = useState<Record<number, string>>({}); // New state for location names

  const [expanded, setExpanded] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isfileDialogOpen, setIsfileDialogOpen] = useState(false);

  const [isMapOpen, setIsMapOpen] = useState(false);
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [fileCarouselApi, setFileCarouselApi] = useState<CarouselApi>();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentfileIndex, setCurrentfileIndex] = useState(0);
  const [viewableFiles, setViewableFiles] = useState<any[]>([]);
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ file: File; previewUrl: string; type: string }>
  >([]);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false); // New state for confirmation dialog
  const [updateIdToDelete, setUpdateIdToDelete] = useState<string | null>(null); // New state to store ID of update to delete
        const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);


  const mapDivRef = useRef<HTMLDivElement>(null);

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      latitude: "",
      longitude: ""
    }
  });

  const [voiceBlobs, setVoiceBlobs] = useState<any[]>([]);
  const [audioCounter, setAudioCounter] = useState(1);
  const [voicePreviewUrls, setVoicePreviewUrls] = useState<string[]>([]);
  const [audioMetadata, setAudioMetadata] = useState<
    { url: string; duration: number; filename: string }[]
  >([]);

  const subtaskUpdate = useAppSelector((state) => state.subtasks.subTaskUpdates);
  const subtaskHistory = useAppSelector((state) => state.subtasks.subTaskHistory);
  const { id, taskId, subtaskId } = useParams<{ id: string; taskId: string; subtaskId: string }>();
  const upadateList = useAppSelector((state) => state.subtasks?.subTaskUpdates);

  const [editingUpdateId, setEditingUpdateId] = useState<number | null>(null); // New state for editing

  const preloadMetadata = async (urls: string[]) => {
    const results = await Promise.all(
      urls.map(
        (url) =>
          new Promise<{ url: string; duration: number; filename: string }>(
            (resolve) => {
              const audio = new Audio();
              audio.src = url;
              audio.preload = "metadata";

              audio.onloadedmetadata = () => {
                resolve({
                  url,
                  duration: audio.duration || 0,
                  filename: url.split("/").pop() || "audio"
                });
              };

              audio.onerror = () => {
                resolve({
                  url,
                  duration: 0,
                  filename: url.split("/").pop() || "audio"
                });
              };
            }
          )
      )
    );

    return results;
  };

  const handleLocationSelect = (location: {
    address: string;
    lngLat: [number, number];
  }) => {
    form.setValue("latitude", location.lngLat[1].toString());
    form.setValue("longitude", location.lngLat[0].toString());
    setAddress(location?.address);
  };

  const getAudioDuration = (blob: Blob): Promise<number> => {
    return new Promise((resolve) => {
      const tempAudio = document.createElement("audio");
      tempAudio.src = URL.createObjectURL(blob);
      tempAudio.addEventListener("loadedmetadata", () => {
        resolve(tempAudio.duration);
      });
    });
  };

  const handleOpenMapFun = () => {
    setIsMapOpen((prev) => !prev);
    setTimeout(() => {
      mapDivRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const dispatch = useDispatch<AppDispatch>();

  const getSubTaskUpdateData = async ()=>{
    try {
       if (id) {
      const subtaskid = Number(subtaskId);
      const taskid = Number(taskId);
    await dispatch(getsubTaskUpdate({ subtaskid, taskid })).unwrap();
    }
    }catch (error: any) {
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
   getSubTaskUpdateData()
  }, [id, taskId, subtaskId, dispatch]);

  useEffect(() => {
    setUpdateSubtask(upadateList);
  }, [upadateList]);

  // Function to reverse geocode coordinates
  const reverseGeocode = useCallback(async (longitude: number, latitude: number, updateId: number) => {
    try {
      const response = await axios.get(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_ACCESS_TOKEN}`
      );
      if (response.data.features && response.data.features.length > 0) {
        setLocationNames(prev => ({ ...prev, [updateId]: response.data.features[0].place_name }));
      } else {
        setLocationNames(prev => ({ ...prev, [updateId]: "Unknown Location" }));
      }
    } catch (error) {
      console.error("Error during reverse geocoding:", error);
      setLocationNames(prev => ({ ...prev, [updateId]: "Error getting location" }));
    }
  }, [MAPBOX_ACCESS_TOKEN]);

  useEffect(() => {
    if (updateSubtask?.length > 0) {
      updateSubtask?.forEach(update => {
        if (update?.latitude && update?.longitude && !locationNames[update?.ID]) {
          reverseGeocode(update?.longitude, update?.latitude, update?.ID);
        }
      });
    }
  }, [updateSubtask, locationNames, reverseGeocode]);


  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsDialogOpen(true);
  };


  useEffect(()=>{
    if(cancel){
      resetForm();
    }
    setCancel(false)
  },[cancel])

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

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setVoiceBlob(null);
    setVoicePreviewUrl(null);
    setImages([]);
    setUploadedFiles([]);
    setVoiceBlobs([]); // Clear recorded voice blobs
    setVoicePreviewUrls([]); // Clear recorded voice previews
    setAudioCounter(1); // Reset audio counter
    setEditingUpdateId(null); // Reset editing state
    form.reset();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    if (api) {
      api.scrollTo(currentImageIndex, true);
    }
  }, [isDialogOpen, api, currentImageIndex]);

  useEffect(() => {
    if (!fileCarouselApi) return;

    const handleSelect = () => {
      const videos = document.querySelectorAll(".carousel video");
      videos.forEach((video, i) => {
        if (i === currentFileIndex) {
          (video as HTMLVideoElement).play();
        } else {
          (video as HTMLVideoElement).pause();
          (video as HTMLVideoElement).currentTime = 0;
        }
      });
    };

    fileCarouselApi.on("select", handleSelect);
    return () => {
      fileCarouselApi.off("select", handleSelect);
    };
  }, [fileCarouselApi, currentFileIndex]);

  const toggleCardExpand = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDescriptionExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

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
    setUpdateSubtask((prevUpdates) =>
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


  const addAudioElement = async (blob: Blob) => {
    try {
      const recordingDuration = await getAudioDuration(blob);
      const fileName = `audio${audioCounter}.webm`;
      setVoiceBlobs((prev) => [...prev, { blob, fileName }]);
      setAudioCounter((prev) => prev + 1);
      const previewUrl = URL.createObjectURL(blob);
      setVoicePreviewUrls((prev) => [...prev, previewUrl]);
      toast.success("Voice recording saved");
    } catch (err) {
      console.error("Failed to process voice recording:", err);
      toast.error("Error processing voice recording.");
    }
  };

  const handleRemoveRecording = (index: number) => {
    setVoiceBlobs((prev) => prev.filter((_, i) => i !== index));
    setVoicePreviewUrls((prev) => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(voicePreviewUrls[index]);
  };

  const handleRemoveExistingVoiceMessage = (fileToRemove: any) => {
    setUpdateSubtask((prevUpdates) =>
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


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await handlesubTaskUpdate();
      toast.success("Update posted successfully");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Error submitting form");
    }
  };

  const handlesubTaskUpdate = async () => {
    setLocalLoading(true);
    if (!title || !description) {
      throw new Error("Missing required fields");
    }

    const projectid = id;
    const taskid = Number(taskId);
    const subtaskid = Number(subtaskId);
    const userId = localStorage.getItem("userid");

    if (!projectid || !userId) {
      throw new Error("Missing project or user ID");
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

    voiceBlobs.forEach(({ blob, fileName }) => {
      formData.append("files", blob, fileName);
    });

    try {
      
        // Create new subtask update
        await dispatch(CreatesubTaskUpdates({ subtaskid, data: formData, taskid })).unwrap();
        toast.success("Subtask update successfully posted!");

      await dispatch(getsubTaskUpdate({ taskid, subtaskid })).unwrap();
    } catch (error) {
      console.error("Failed to submit update:", error);
      toast.error("Failed to submit update.");
    } finally {
      setTimeout(() => {
        setLocalLoading(false);
      }, 2000);
      resetForm();
      setOpen(false);
    }
  };

  const handleEditClick = (update: SubTaskUpdates) => {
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
    setVoicePreviewUrls(existingVoiceMessages.map((f: any) => `${apiBaseUrl}/files/${f.file_path}`));
    setVoiceBlobs([]); // Clear any newly recorded blobs
    setUploadedFiles([]); // Clear any newly uploaded files
    setOpen(true); // Open the form section
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to the top of the form
  };

  const handleDeleteClick = (updateId: string) => {
    setUpdateIdToDelete(updateId);
    setIsConfirmDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (updateIdToDelete === null) return;

    setLocalLoading(true); // Indicate loading for deletion
    const subtaskid = Number(subtaskId);
    const taskid = Number(taskId);
    try {
      await dispatch(deleteSubTaskUpdates({ subtaskid:subtaskid.toString(), updateId: updateIdToDelete})).unwrap();
      toast.success("Subtask update successfully deleted!");
      await dispatch(getsubTaskUpdate({ taskid, subtaskid })).unwrap(); // Re-fetch updates
    } catch (error) {
      console.error("Failed to delete update:", error);
      toast.error("Failed to delete update.");
    } finally {
      setLocalLoading(false);
      setIsConfirmDialogOpen(false); // Close the dialog
      setUpdateIdToDelete(null); // Clear the ID
    }
  };


  useEffect(() => {
    return () => {
      uploadedFiles.forEach(({ previewUrl }) => {
        URL.revokeObjectURL(previewUrl);
      });
      voicePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [uploadedFiles, voicePreviewUrls]);

  useEffect(() => {
    const urls = [...voicePreviewUrls];
    if (!urls.length) return;
    preloadMetadata(urls).then(setAudioMetadata);
  }, [voicePreviewUrls]);

  return (
    <div className="max-h-[500px] overflow-auto hide-scrollbar hover-scrollbar">
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-w-[40vw] h-[60vh]">
          <div className="w-full flex items-center justify-center">
            <Carousel
              setApi={setApi}
              className="w-full flex items-center max-w-lg"
            >
              {images.length > 0 ? (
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
              ) : (
                <CarouselContent>
                  {updateimages.map((img, index) => (
                    <CarouselItem key={index}>
                      <img
                        src={img}
                        alt={`Update ${index + 1}`}
                        className="rounded w-full"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              )}
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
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
            <form onSubmit={handleSubmit} className="space-y-4">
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
                        AudioRecorderClass:
                          "!text-gray-500 !rounded-lg relative !flex !items-center !justify-between !w-full",
                        AudioRecorderStartSaveClass: "!text-gray-500 !rounded",
                        AudioRecorderPauseResumeClass: "!text-white !rounded !order-2",
                        AudioRecorderDiscardClass: "!text-white !rounded !order-3"
                      }}
                      onRecordingComplete={addAudioElement}
                      downloadOnSavePress={false}
                      downloadFileExtension="webm"
                      showVisualizer={true}
                    />
                  </div>

                  {audioMetadata.length > 0 && (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-500">Audio Recordings:</p>
                      {audioMetadata.map((audio, index) => (
                        <div
                          key={index}
                          className="voice-player group relative"
                        >
                          <NewCustomAudioPlayer src={audio.url} />
                          <p className="text-xs text-gray-500 mt-1">
                            Duration: {formatDuration(audio.duration)}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleRemoveRecording(index)}
                            className="absolute top-0 right-0 p-1 bg-black bg-opacity-50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Display existing voice messages when editing */}
                  {editingUpdateId && updateSubtask.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("audio")).length > 0 && (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-500">Existing Audio Recordings:</p>
                      {updateSubtask.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("audio")).map((file: any, index: number) => (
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

                {/* Display newly uploaded files */}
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
                              <source
                                src={upload.previewUrl}
                                type={upload.file.type}
                              />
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

                {/* Display existing media files when editing */}
                {editingUpdateId && updateSubtask.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("image") || f.file_type.includes("video")).length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {updateSubtask.find(u => u.ID === editingUpdateId)?.files.filter((f: any) => f.file_type.includes("image") || f.file_type.includes("video")).map((file: any, index: number) => {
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

                <Dialog
                  open={isUploadDialogOpen}
                  onOpenChange={setIsUploadDialogOpen}
                >
                  <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
                    <Carousel
                      setApi={setApi}
                      className="w-full h-full flex flex-col items-center justify-center"
                      opts={{
                        startIndex: currentUploadIndex
                      }}
                    >
                      <CarouselContent className="h-full">
                        {uploadedFiles.map((upload, index) => (
                          <CarouselItem
                            key={index}
                            className="h-full flex items-center justify-center"
                          >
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
                                  <source
                                    src={upload.previewUrl}
                                    type={upload.file.type}
                                  />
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
                              placeholder="longitude"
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

        {updateSubtask?.length > 0 ? (
          <div className="space-y-6 p-3 mt-4">
            {updateSubtask.map((update) => {
              const maxLength = 70;
              const isLongText = update?.description?.length > maxLength;
              const isExpanded = expandedIds[update?.ID];
              const isCardExpanded = expandedCards[update?.ID];

              const trimmedText = isLongText
                ? update?.description?.slice(
                    0,
                    update?.description?.lastIndexOf(" ", maxLength)
                  ) + "..."
                : update?.description;

              const mediaFiles = update?.files?.filter( // Changed from subtask_updates_files to files
                (file: any) =>
                  file?.file_type?.split("/")[0] === "image" ||
                  file?.file_type?.split("/")[0] === "video"
              );

              return (
                <div id={update?.ID} key={update?.ID}>
                  <Card
                    onClick={() => {
                      toggleCardExpand(update?.ID);
                    }}
                    className="p-6 bg-background mb-4 fade-in relative"
                  >
                    <div className="flex w-full justify-end items-center pb-3">
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent card expansion
                          handleDeleteClick(update.ID);
                        }}
                        className="bg-red-500 p-2 rounded-full text-white"
                      >
                        <Trash2 size={16} />
                      </Button>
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
                         <div  className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex justify-center items-center ">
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
                          const filePath = apiBaseUrl+'/files/'+file?.file_path;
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
                                    <source
                                      src={filePath}
                                      type={file?.file_type}
                                    />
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
                        {update?.latitude && update?.longitude ? (
                          <div className="flex items-center gap-2">
                            <span className="break-all">
                              {locationNames[update.ID] || `Lat: ${update?.latitude}, Long: ${update?.longitude}`}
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

        <Dialog
          open={isFileDialogOpen}
          onOpenChange={setIsFileDialogOpen}
        >
          <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
            <Carousel
              setApi={setFileCarouselApi}
              className="w-full h-full flex flex-col items-center justify-center"
              opts={{
                startIndex: currentFileIndex
              }}
            >
              <CarouselContent className="h-full">
                {viewableFiles.map((file: any, index: number) => (
                  <CarouselItem
                    key={index}
                    className="h-full flex items-center justify-center"
                  >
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
      </div>
    </div>
  );
};

export default UpdateSubTask;