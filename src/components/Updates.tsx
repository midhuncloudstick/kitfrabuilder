import React, { useState, useRef, useEffect, useCallback } from "react";
import fixWebmDuration from "fix-webm-duration";
import { AudioRecorder } from "react-audio-voice-recorder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
  MapPin,
  Video,
  Loader2,
  Trash2,
  Delete
} from "lucide-react";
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
import {
  CreateProjectUpdate,
  DeleteProjectUpdate,
  getProjecthistory,
  getProjectUpdate
} from "@/redux/slices/projectSlice";
import { useAppSelector } from "@/redux/hooks";
import { User } from "@/types/user";
import { M } from "node_modules/framer-motion/dist/types.d-6pKw1mTI";
import { Milestone } from "@/samples/SampleDatas";
import Index from "@/pages/IssuePage";
import { convertBlobToMP3 } from "./lamejs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "./ui/tooltip";

import videoicon from "@/assets/video.png";
import mapboxgl from "mapbox-gl";
import { set } from "date-fns";


// interface Update {
//   id: string;
//   title: string;
//   description: string;
//   voiceBlob?: Blob;
//   voiceUrl?: string;
//   images: string[];
//   timestamp: Date;
//   latitude?: string;
//   longitude?: string;
// }

interface ProjectUpdates {
  ID: number | any;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: null;
  user_id: number;
  project_id: number;
  title: string;
  description: string;
  voice_messages: [];
  location: string;
  longitude: number;
  latitude: number;
  timestamp: string;
  files: [];
  file_path: string;
  user?: User;
}

interface ProjectHistory {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: null;
  task_id: number;
  user_id: number;
  action: string;
  field_name: string;
  old_value: string;
  new_value: string;
  updated_at: string;
  user: User | null;
  milestone: Milestone | null;
  //  task: Task | null;
  //  ticket: Ticket | null;
  //  subtask: SubTask | null;
}

interface ImageItem {
  file_path: string;
}

interface CustomAudioPlayerProps {
  src: string | string[];
}

interface AudioRecord {
  blob: Blob;
  fileName: string;
}

const CustomAudioPlayer: React.FC<CustomAudioPlayerProps> = ({ src }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!waveformRef.current) return;

    // Ensure src is a single string (handle string[])
    const rawSrc = Array.isArray(src) ? src[0] : src;
    const isBlobUrl = rawSrc.startsWith("blob:");
    const sanitizedSrc = isBlobUrl ? rawSrc : rawSrc; // No need to sanitize non-blob URLs

    const loadAudio = async (url: string) => {
      if (wavesurfer.current) {
        wavesurfer.current.unAll();
        wavesurfer.current.destroy();
      }

      // Fetch the audio file if it's a non-blob URL (like S3 URL)
      if (!isBlobUrl) {
        try {
          const response = await fetch(url);
          if (!response.ok) {
            throw new Error("Failed to fetch the audio file");
          }

          // Check if the URL is valid and accessible (content type check)
          const contentType = response.headers.get("Content-Type");
          if (!contentType || !contentType.includes("audio")) {
            throw new Error("The fetched URL is not an audio file");
          }

          const audioBlob = await response.blob();
          const audioUrl = URL.createObjectURL(audioBlob);

          // Create new WaveSurfer instance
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

          ws.on("ready", () => {
            // Optional: Auto-play or preload logic can be added here if needed
          });

          ws.on("play", () => setIsPlaying(true));
          ws.on("pause", () => setIsPlaying(false));
          ws.on("finish", () => setIsPlaying(false));
        } catch (error) {
          console.error("Error loading the audio file:", error);
        }
      } else {
        // Load the blob URL directly for blob sources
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
        ws.load(sanitizedSrc);

        ws.on("ready", () => {
          // Optional: Auto-play or preload logic can be added here if needed
        });

        ws.on("play", () => setIsPlaying(true));
        ws.on("pause", () => setIsPlaying(false));
        ws.on("finish", () => setIsPlaying(false));
      }
    };

    loadAudio(sanitizedSrc);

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

    // Create a temporary audio element to force metadata load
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

    // Fallback if metadata doesn't load quickly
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

interface UpdateSectionProps {
  open: any; // Replace 'any' with your actual state type
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  cancel: any; // Replace 'any' with your actual state type
  setCancel: React.Dispatch<React.SetStateAction<boolean>>; // Replace 'any' with your actual state type
}

const UpdateSection: React.FC<UpdateSectionProps> = ({ open, setOpen, cancel, setCancel }) => {

  const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;

  const permissions = useAppSelector((state) => state.permission?.permissions);

  const [userdata, setUserdata] = useState("");
  const [updates, setUpdates] = useState<ProjectUpdates[]>([]);
  const [history, setHistory] = useState<[]>([]);
  const [uploadImage, setUploadImage] = useState<File[]>([]);
  // const [voiceMessage, setVoicemessage] = useState<File | null>(null); // Removed

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  // const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null); // Removed
  // const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null); // Removed
  const [images, setImages] = useState<string[]>([]);
  const [file, setfile] = useState<string[]>([]);
  const [localLoading, setLocalLoading] = useState(false);

  const [updateimages, setupdateImages] = useState<string[]>([]);
  const [updateVideos, setupdateVideos] = useState<string[]>([]);

  const [expanded, setExpanded] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>(
    {}
  );
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isfileDialogOpen, setIsfileDialogOpen] = useState(false);

  const [isMapOpen, setIsMapOpen] = useState(false);
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [fileCarouselApi, setFileCarouselApi] = useState<CarouselApi>();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentfileIndex, setCurrentfileIndex] = useState(0);
  const [viewableFiles, setViewableFiles] = useState<any[]>([]); // This will hold images and videos for the carousel
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ file: File; previewUrl: string; type: string }>
  >([]);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

  const mapDivRef = useRef<HTMLDivElement>(null);

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      latitude: "",
      longitude: ""
    }
  });

  const [voiceBlobs, setVoiceBlobs] = useState<AudioRecord[]>([]);
  
  const [audioCounter, setAudioCounter] = useState(1); // To track sequential numbering
  const [voicePreviewUrls, setVoicePreviewUrls] = useState<string[]>([]);
  
  const [audioMetadata, setAudioMetadata] = useState<
    { url: string; duration: number; filename: string }[]
  >([]);
  

  // State for delete confirmation dialog
  const [isConfirmDeleteDialogOpen, setIsConfirmDeleteDialogOpen] = useState(false);
  const [updateToDeleteId, setUpdateToDeleteId] = useState<string | null>(null);
  const [hasAccessDeniedError, setHasAccessDeniedError] = useState(false);
  const [updateLoding,setUpdateLoading]=useState(false)

  const projectUpdate = useAppSelector((state) => state.project.updates);
  const projectHistory = useAppSelector(
    (state) => state.project.projectshistory
  );
  const { id } = useParams<{ id: string }>();

  const upadateList = useAppSelector((state) => state.project?.updates);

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

    // setIsMapOpen(false)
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

    // Scroll to the map div when the dialog opens
    setTimeout(() => {
      mapDivRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100); // Delay ensures state updates first
  };



  const dispatch = useDispatch<AppDispatch>();

  const getUpdateData = async () => {
    try {
      setUpdateLoading(true)
      const response = await dispatch(getProjectUpdate({ projectid: id })).unwrap();
    } catch (error: any) {
      // Check for "Access denied" in different possible error structures
      if (
        error?.error?.includes("Access denied") ||
        error?.response?.data?.error?.includes("Access denied") ||
        (typeof error === 'string' && error.includes("Access denied"))
      ) {
        setHasAccessDeniedError(true);
      }
    }finally{
      setUpdateLoading(false)
    }
  }

  useEffect(() => {

    getUpdateData();
  }, [dispatch, id]);

  useEffect(() => {
    setUpdates(upadateList);
  }, [upadateList]);

  useEffect(() => {
  }, [projectHistory]);

  useEffect(() => {
    if (cancel) {
      setTitle("");
      setDescription("");
      // setVoiceBlob(null); // Removed
      // setVoicePreviewUrl(null); // Removed
      setVoiceBlobs([]); // Reset voice blobs
      setVoicePreviewUrls([]); // Reset voice preview URLs
      setAudioCounter(1); // Reset audio counter
      setImages([]);
      setUploadedFiles([])
      form.reset();
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
    setCancel(false)
  }, [cancel])

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setIsDialogOpen(true);
  };

  const handlefileClick = (index: number, files) => {
    setfile(files);
    setCurrentfileIndex(index);
    setIsfileDialogOpen(true);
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

  // Function to open the confirmation dialog
  const confirmDelete = (updateId: string) => {
    setUpdateToDeleteId(updateId);
    setIsConfirmDeleteDialogOpen(true);
  };

  // Function to proceed with deletion after confirmation
  const executeDelete = async () => {
    if (updateToDeleteId) {
      try {
        setLocalLoading(true);
        await dispatch(DeleteProjectUpdate({ projectid: id, updateId: updateToDeleteId })).unwrap();
        toast.success("Update deleted successfully");
        await dispatch(getProjectUpdate({ projectid: id })).unwrap();
      } catch (error) {
        console.error("Error deleting update:", error);
        toast.error("Failed to delete update", { description: (error as any)?.error || "An unexpected error occurred." });
        if (axios.isAxiosError(error)) {
          console.error("Error details:", error.response?.data);
        }
      } finally {
        setLocalLoading(false);
        setIsConfirmDeleteDialogOpen(false); // Close dialog
        setUpdateToDeleteId(null); // Reset ID
      }
    }
  };

  // Function to cancel the deletion
  const cancelDelete = () => {
    setIsConfirmDeleteDialogOpen(false);
    setUpdateToDeleteId(null);
  };
  // const handleProjectUpdate = async () => {
  //   if (!title || !description) {
  //     toast.error("Please fill in all required fields");
  //     return;
  //   }

  //   const projectid = id;
  //   const userId = localStorage.getItem("userid");

  //   if (!projectid || !userId) {
  //     return;
  //   }

  //   const latitude = form.getValues("latitude");
  //   const longitude = form.getValues("longitude");

  //   const formData = new FormData();

  //   const newUpdateData = {
  //     title: title,
  //     description: description,
  //     location: address,
  //     longitude: Number(longitude),
  //     latitude: Number(latitude)
  //   };

  //   formData.append("data", JSON.stringify(newUpdateData));

  //   // Append images
  //   if (uploadImage) {
  //     uploadImage.forEach((file) => {
  //       if (file instanceof File) {
  //         formData.append("files", file);
  //       }
  //     });
  //   }

  //   // Append voice recordings with proper filenames
  //   voiceBlobs.forEach(({ blob, fileName }) => {
  //     formData.append("files", blob, fileName); // Use the stored filename
  //   });

  //   try {
  //     await dispatch(
  //       CreateProjectUpdate({ projectid, data: formData })
  //     ).unwrap();

  //     await dispatch(getProjectUpdate({ projectid })).unwrap();
  //     toast.success("Update successfully posted!");
  //     resetForm();
  //   } catch (error) {
  //     console.error("Error posting update:", error);
  //     toast.error("Failed to post update.");
  //     if (axios.isAxiosError(error)) {
  //       console.error("Error details:", error.response?.data);
  //     }
  //   }
  // };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    // setVoiceBlob(null); // Removed
    // setVoicePreviewUrl(null); // Removed
    setVoiceBlobs([]); // Reset voice blobs
    setVoicePreviewUrls([]); // Reset voice preview URLs
    setAudioCounter(1); // Reset audio counter
    setImages([]);
    setIsMapOpen(false);
    form.reset();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  // const handleImageClick = (index: number) => {
  //   setCurrentImageIndex(index);
  //   setIsDialogOpen(true);
  // };

  useEffect(() => {
    if (api) {
      api.scrollTo(currentImageIndex, true);
    }
  }, [isDialogOpen, api, currentImageIndex]);

  // useEffect(() => {
  //   if (fileCarouselApi) {
  //     fileCarouselApi.scrollTo(currentFileIndex, true);
  //   }
  // }, [isFileDialogOpen, fileCarouselApi, currentFileIndex]);

  //  useEffect(() => {
  //   if (api) {
  //     // Scroll to the current file when the dialog opens or index changes
  //     api.scrollTo(currentFileIndex, true);
  //   }
  // }, [isFileDialogOpen, api, currentFileIndex]);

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

  // const mediaFiles = update?.files?.filter(
  //   (file: any) =>
  //     file?.file_type?.split("/")[0] === "image" ||
  //     file?.file_type?.split("/")[0] === "video"
  // )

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
      const type = file.type.split("/")[0]; // 'image' or 'video'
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

  const handleImageRemove = (indexToRemove) => {
    const updatedImages = images.filter((_, index) => index !== indexToRemove);
    setImages(updatedImages);
    const updatedUploadImage = uploadImage.filter(
      (_, index) => index !== indexToRemove
    );

    setUploadImage(updatedUploadImage);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  //   const handleRemoveRecording = (index: number) => {
  //   setVoiceBlobs(prev => prev.filter((_, i) => i !== index));
  //   setVoicePreviewUrls(prev => prev.filter((_, i) => i !== index));
  //   // Revoke the object URL to prevent memory leaks
  //   URL.revokeObjectURL(voicePreviewUrls[index]);
  // };

  const addAudioElement = async (blob: Blob) => {
    try {
      // Calculate the actual duration from audio metadata
      const recordingDuration = await getAudioDuration(blob);

      // Fix the blob using fix-webm-duration
      const fixedBlob = await fixWebmDuration(blob, recordingDuration);

      // Generate unique filename (e.g., "audio1.webm", "audio2.webm")
      const fileName = `audio${audioCounter}.webm`;

      // Store both blob and filename
      setVoiceBlobs((prev) => [...prev, { blob: fixedBlob, fileName }]);
      setAudioCounter((prev) => prev + 1);

      // Create and store preview URL using the fixed blob
      const previewUrl = URL.createObjectURL(fixedBlob);
      setVoicePreviewUrls((prev) => [...prev, previewUrl]);

      toast.success("Voice recording saved");
    } catch (err) {
      console.error("Failed to fix WebM duration:", err);
      toast.error("Error processing voice recording.");
    }
  };

  const handleRemoveRecording = (indexToRemove: number) => {
    
    // Revoke the object URL for the specific audio being removed
    URL.revokeObjectURL(voicePreviewUrls[indexToRemove]);

    setVoiceBlobs((prev) => prev.filter((_, i) => i !== indexToRemove));
    setVoicePreviewUrls((prev) => prev.filter((_, i) => i !== indexToRemove));
    setAudioMetadata((prev) => prev.filter((_, i) => i !== indexToRemove))
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await handleProjectUpdate(); // Wait for the update to complete
      toast.success("Update posted successfully");
    } catch (error) {
      toast.error("Error submitting form");
    }
  };

  const handleProjectUpdate = async () => {
    setLocalLoading(true);
    // Validate required fields again (optional but good practice)
    if (!title || !description) {
      throw new Error("Missing required fields");
    }

    const projectid = id;
    const userId = localStorage.getItem("userid");

    if (!projectid || !userId) {
      throw new Error("Missing project or user ID");
    }

    const latitude = form.getValues("latitude");
    const longitude = form.getValues("longitude");

    const formData = new FormData();

    // Add metadata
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

    // Add uploaded files
    uploadedFiles.forEach(({ file }) => {
      
      formData.append("files", file);
    });

    // Convert and add voice recordings
    for (const [index, { blob }] of voiceBlobs.entries()) {
      try {
        const timestamp = new Date().getTime();
        // const uniqueFileName = `audio_${timestamp}_${index}.mp3`;
const uniqueFileName = `audio_${timestamp}_${index}.webm`;
        // const mp3Blob = await convertBlobToMP3(blob);
        // console.log("Converted MP3 Blob:", mp3Blob);
        
        formData.append("files", blob, uniqueFileName);
      } catch (error) {
        console.error("Conversion failed, uploading original:", error);
        const timestamp = new Date().getTime();
        const uniqueFileName = `audio_${timestamp}_${index}.webm`; // or original extension
        formData.append("files", blob, uniqueFileName);
      }
    }

    // Submit all data
    await dispatch(CreateProjectUpdate({ projectid, data: formData })).unwrap();
    await dispatch(getProjectUpdate({ projectid })).unwrap();
    setTimeout(() => {
      setLocalLoading(false);
    }, 2000);
    resetForm();
    setUploadedFiles([]);
    // setVoiceBlob(null); // Removed
    // setVoicePreviewUrl(null); // Removed
    setVoiceBlobs([]); // Reset voice blobs
    setVoicePreviewUrls([]); // Reset voice preview URLs
    setAudioCounter(1);
    setOpen(false)
  };

  useEffect(() => {
    return () => {
      // Clean up object URLs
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


  // Set Mapbox access token
  mapboxgl.accessToken = "pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ";

  const getPlaceName = useCallback(async (latitude: number, longitude: number) => {
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${mapboxgl.accessToken}`
      );
      const data = await response.json();
      if (data.features && data.features.length > 0) {
        return data.features[0].place_name;
      }
      return "Unknown location";
    } catch (error) {
      console.error("Error fetching place name:", error);
      return "Error fetching location";
    }
  }, []);

  const [updateLocations, setUpdateLocations] = useState<Record<number, string>>({});
  const user = useAppSelector((state) => state.auth.user);
  useEffect(() => {
    const fetchLocations = async () => {
      const newLocations: Record<number, string> = {};
      for (const update of updates) {
        if (update.latitude && update.longitude) {
          const placeName = await getPlaceName(update.latitude, update.longitude);
          newLocations[update.ID] = placeName;
        }
      }
      setUpdateLocations(newLocations);
    };

    if (updates?.length > 0) {
      fetchLocations();
    }
  }, [updates, getPlaceName]);


  return (
    <div className=" max-h-[500px] overflow-auto hide-scrollbar hover-scrollbar">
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
                    <CarouselItem>
                      <img
                        key={index}
                        src={`img`}
                        alt={`Update ${index + 1}`}
                        className="rounded mx-auto my-auto flex items-center max-h-[400px]"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              ) : (
                <CarouselContent>
                  {updateimages.map((img, index) => (
                    <CarouselItem>
                      <img
                        key={index}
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
      {/* Confirmation Dialog for Delete */}
      <Dialog open={isConfirmDeleteDialogOpen} onOpenChange={setIsConfirmDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this update? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={cancelDelete}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={executeDelete}>
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* <Dialog open={isfileDialogOpen} onOpenChange={setIsfileDialogOpen}>
        <DialogContent className="w-full max-w-[40vw] h-[60vh]">
          <div className="w-full flex items-center justify-center">
            <Carousel
              setApi={setApi}
              className="w-full flex items-center max-w-lg"
            >
              {images.length > 0 ? (
                <CarouselContent>
                  {images.map((img, index) => (
                    <CarouselItem>
                      <img
                        key={index}
                        src={img}
                        alt={`Update ${index + 1}`}
                        className="rounded mx-auto my-auto flex items-center max-h-[400px]"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              ) : (
                <CarouselContent>
                  {updateimages.map((img, index) => (
                    <CarouselItem>
                      <img
                        key={index}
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
      </Dialog> */}
      <div className=" w-full">
        {open && (
          <div className="bg-card p-1 rounded-xl w-full py-6 px-3 shadow-sm fade-in">
            <Form {...form}>
              <form onSubmit={handleSubmit} className="space-y-4 ">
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
                          AudioRecorderStartSaveClass:
                            "!text-gray-500 !rounded ", // Changed order
                          AudioRecorderPauseResumeClass:
                            "!text-white !rounded !order-2",
                          AudioRecorderDiscardClass:
                            "!text-white !rounded !order-3"
                        }}
                        onRecordingComplete={addAudioElement}
                        downloadOnSavePress={false}
                        downloadFileExtension="webm"
                        showVisualizer={true}
                      />
                    </div>

                    {/* Multiple audio recordings display remains the same */}
                    {audioMetadata.length > 0 && (
                      <div className="space-y-4">
                        <p className="text-sm text-gray-500">
                          Audio Recordings:
                        </p>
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
                  {/* Upload File Carousel Dialog */}
                  <Dialog
                    open={isUploadDialogOpen}
                    onOpenChange={setIsUploadDialogOpen}
                  >
                    <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
                      <Carousel
                        setApi={setApi}
                        className="w-full h-full flex flex-col items-center justify-center"
                        opts={{
                          startIndex: currentFileIndex // This ensures the carousel starts at the clicked image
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
                <Button type="submit" className="w-full">
                  {!localLoading ? (
                    <span>Post Update</span>
                  ) : (
                    <span className="flex gap-2 items-center">
                      Posting
                      <span className="animate-spin">
                        <Loader2 />
                      </span>
                    </span>
                  )}
                </Button>
              </form>
            </Form>
          </div>
        )}
        {/* <div className="pt-8">
          <h2 className="text-xl font-semibold">Recent Updates</h2>
        </div> */}
        {updates?.length > 0 ? (
          <div className="space-y-6 p-3 mt-4">
            {updates?.map((update) => {
              const maxLength = 70;
              const isLongText = update?.description?.length > maxLength;
              const isExpanded = expandedIds[update?.ID];
              const isCardExpanded = expandedCards[update?.ID];
              const userId = localStorage.getItem("userid");
              const trimmedText = isLongText
                ? update?.description?.slice(
                  0,
                  update?.description?.lastIndexOf(" ", maxLength)
                ) + "..."
                : update?.description;

                

              // Filter media files once for this specific update
              const mediaFiles = update?.files?.filter(
                (file: any) =>
                  file?.file_type?.split("/")[0] === "image" ||
                  file?.file_type?.split("/")[0] === "video"
              );

              return (
                <div key={update?.ID} id={update?.ID}>
                  <Card
                    key={update?.ID}
                    onClick={() => {
                      toggleCardExpand(update?.ID);
                    }}
                    className="p-6 relative bg-background mb-4 fade-in relative"
                  >
                    {(Number(userId) == Number(update?.user_id)||user?.role?.name=="Admin") && <div className="flex w-full justify-end items-center pb-3">
                      <button onClick={(e) => { e.stopPropagation(); confirmDelete(update?.ID.toString()); }} className="bg-red-500 p-2 rounded-full text-white">
                        <Trash2 size={18} />
                      </button>
                    </div>}
                    <div className="flex flex-col 2xl:flex-row gap-2 2xl:gap-0 justify-between items-start">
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


                        <div className="flex-1 ">
                          <div className="flex flex-col ">
                            <p className="text-sm font-medium">
                              {update?.user?.username}
                            </p>
                            <span className="text-[11px] text-gray-400">
                              {update?.user?.phone_number}
                            </span>
                          </div>
                        </div>
                      </div>
                      {/* Timestamp */}
                      <p className="text-xs">
                        {(() => {
                          const date = new Date(update?.UpdatedAt);
                          const day = String(date.getDate()).padStart(2, "0");
                          const month = date.toLocaleString("en-US", {
                            month: "short"
                          });
                          const year = date.getFullYear();
                          const time = date.toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                            hour12: true
                          });

                          return `${day}/${month}/${year} ${time}`;
                        })()}
                      </p>
                    </div>
                    {/* Title */}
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
                      </h3 >

                    {/* Description */}
                    <div className="pl-3">
                      <p className=" mb-2 text-sm break-words overflow-hidden">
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

                    {/* Expanded Content */}
                    {
                      <div className="mt-2">
                        {/* Voice Player - always show first if audio files exist */}
                        {update?.files?.some(
                          (file: any) =>
                            file?.file_type?.split("/")[0] === "audio"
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

                        {/* Images and Videos Thumbnails */}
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
                                      (
                                        e.target as HTMLImageElement
                                      ).style.display = "none";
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
                                      <Video
                                        size={24}
                                        className="text-gray-600"
                                      />
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>

                        {/* Location */}

                        <div className="mt-2 p-2 rounded-lg pt-2 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-medium flex items-center gap-2">
                            <MapPin size={14} /> Location:
                          </span>
                          {update?.latitude && update?.longitude ? (
                            <div className=" flex items-center gap-2">
                              <span className="break-all">
                                {updateLocations[update.ID] || "Loading location..."}
                              </span>
                            </div>
                          ) : (
                            <span>Not Specified.</span>
                          )}
                        </div>

                        {/* File Dialog with Carousel */}
                        <Dialog
                          open={isFileDialogOpen}
                          onOpenChange={setIsFileDialogOpen}
                        >
                          <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
                            <Carousel
                              setApi={setFileCarouselApi}
                              className="w-full h-full flex flex-col items-center justify-center"
                              opts={{
                                startIndex: currentFileIndex // This ensures the carousel starts at the clicked image
                              }}
                            >
                              <CarouselContent className="h-full">
                                {viewableFiles?.map(
                                  (file: any, index: number) => (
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
                                            (
                                              e.target as HTMLImageElement
                                            ).style.display = "none";
                                          }}
                                        />
                                      ) : file?.file_type?.includes("video") ? (
                                        <div className="w-full h-full flex items-center justify-center">
                                          <video
                                            controls
                                            autoPlay={
                                              index === currentFileIndex
                                            }
                                            className="max-h-[70vh] max-w-[70vw]"
                                          >
                                            <source
                                              src={`${apiBaseUrl}/files/${file?.file_path}`}
                                              type={file?.file_type}
                                            />
                                            Your browser does not support the
                                            video tag.
                                          </video>
                                        </div>
                                      ) : null}
                                    </CarouselItem>
                                  )
                                )}
                              </CarouselContent>
                              <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
                              <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
                            </Carousel>
                          </DialogContent>
                        </Dialog>
                      </div>
                    }
                  </Card>
                </div>
              );
            })}
          </div>
        ) : (

          <div className="h-24 text-center">
           {!updateLoding && <div className="flex flex-col items-center justify-center gap-2 py-4">
              {hasAccessDeniedError ? (
                <p className="text-red-400 font-medium text-base">
                  You don't have permission to view this list
                </p>
              ) : (
                <p className="text-muted-foreground font-medium">
                  No recent Updates
                </p>
              )}
            </div>}
          </div>

        )}
      </div>
    </div>
  );
};

export default UpdateSection;