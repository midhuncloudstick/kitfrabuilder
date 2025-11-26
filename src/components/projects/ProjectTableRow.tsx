import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  Circle,
  LoaderCircle,
  Trash2,
  Video,
  AudioWaveform,
  Image as ImageIcon,
  FileAudio,
  Headphones,
  RefreshCcw
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Project } from "@/types/project";
import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAppSelector } from "@/redux/hooks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext
} from "@/components/ui/carousel";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { GetUpdateGallery } from "@/redux/slices/gallerySlice";
import { format } from "date-fns";
import { Pagination } from "../Pagination";
import { getProjects, RestoreProjects } from "@/redux/slices/projectSlice";

interface ProjectTableRowProps {
  project: Project;
  onProjectClick: (id: string) => void;
  onViewTasks: (id: string) => void;
  onDeleteProject: (id: string) => void;
  permenentDelete: (id: string) => void;
  provided: any;
  getStatusColor: (status: string) => string;
}

interface ProjectFile {
  file_name: string;
  file_path: string;
  file_type: string;
  CreatedAt: string;
}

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

export const ProjectTableRow = ({
  project,
  onProjectClick,
  onViewTasks,
  onDeleteProject,
  permenentDelete,
  provided,
  getStatusColor
}: ProjectTableRowProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const loading = useAppSelector((state) => state.project?.loading);
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const galleryFiles = useAppSelector((state) => state.gallery?.gallery);
  const [showpermentDeleteDialog, setShowpermenentDeleteDialog] = useState(false);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [confirmProjectName, setConfirmProjectName] = useState("");
  const [showFileGallery, setShowFileGallery] = useState(false);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);
  const [isLoadingGallery, setIsLoadingGallery] = useState(false);
  const itemsPerPage = 5;
  const current_Page = useAppSelector((state) => state.gallery.currentPage);
  const totalPages = useAppSelector((state) => state.gallery.totalPage);
 const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;

  const handleDelete = () => {
    if (confirmProjectName === project.name) {
      onDeleteProject(project?.ID.toString());
      setShowDeleteDialog(false);
      setConfirmProjectName("");
    } else {
      toast.error("Project name doesn't match");
    }
  };

const handleRestore = async() => {
    try {
      await dispatch(RestoreProjects(project?.ID.toString())).unwrap();
      await dispatch(getProjects()).unwrap();
      toast.success("Project restored successfully");

    } catch (error: any) {
      console.error("Error restoring project:", error);
      toast.error("Error restoring project: " + (error.error || error));
      
    }
  };
  const handlePermenetDelete = () => {
    try{
    if (confirmProjectName === project.name) {
      permenentDelete(project?.ID.toString());
      // setShowDeleteDialog(false);
      // setConfirmProjectName("");
    } else {
      toast.error("Project name doesn't match");
    }}
    catch(error){
      console.log("error",error);
      
      toast.error("Project deletion failed",{description:error.error})
    }finally{
      // setShowDeleteDialog(false);
      // setConfirmProjectName("");
    }
  };

  const bgColor = (() => {
    const progress = project?.schedule_status;

    switch (true) {
      case progress === "Completed":
        return "bg-[#4B961F]/70";
      case progress === "At Risk":
        return "bg-[#FFA500]/70";
      case progress === "On Schedule":
        return "bg-[#00FF00]/70";
      case progress === "Behind Schedule":
        return "bg-[#FF0000]/70";
      default:
        return "bg-black";
    }
  })();

  const getGallery = async (CurrentPage) => {
    try {
      setIsLoadingGallery(true);
      await dispatch(GetUpdateGallery({ projectid: project?.ID?.toString(),limit:itemsPerPage,page:CurrentPage}));
    } catch (error: any) {
      console.error("Error fetching gallery:", error);
      toast.error("Error fetching files: " + (error.error || error));
    } finally {
      setIsLoadingGallery(false);
    }
  };

  useEffect(() => {
    if (showFileGallery) {
      getGallery(current_Page);
    }
  }, [showFileGallery]);

  const handleFileClick = (file: ProjectFile) => {
    setSelectedFile(file);
    setIsFileDialogOpen(true);
  };

  const FileTile = ({ file }: { file: ProjectFile }) => {
    const fileType = file.file_type.split("/")[0];
    const date = new Date(file.CreatedAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    return (
      <div
        onClick={() => handleFileClick(file)}
        className="relative aspect-square rounded-md overflow-hidden border cursor-pointer hover:shadow-md transition-shadow"
      >
        {fileType === "image" ? (
          <img
            src={`${apiBaseUrl}/files/${file.file_path}`}
            alt={file.file_name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : fileType === "video" ? (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <div className="absolute bg-[#469c94] inset-0 flex items-center justify-center">
              <Video size={90} className="text-gray-600" />
            </div>
            <video className="hidden">
              <source src={`${apiBaseUrl}/files/${file.file_path}`} type={file.file_type} />
            </video>
          </div>
        ) : fileType === "audio" ? (
          <div className="w-full h-full bg-blue-50 flex items-center justify-center">
            <div className="absolute bg-[#469c94] inset-0 flex items-center justify-center">
              <Headphones size={90} className="text-gray-600" />
            </div>
          </div>
        ) : (
          <div className="w-full h-full bg-[#469c94] flex items-center justify-center">
            <ImageIcon size={90} className="text-gray-500" />
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
          <p className="text-white text-xs truncate">{file.file_name}</p>
          <p className="text-white text-[10px]">{date}</p>
        </div>
      </div>
    );
  };

  const formatGroupDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return format(date, "MMMM d, yyyy");
  };

  return (
    <>
    <TableRow
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        className={`${
          project.isActive ? getStatusColor(project.status) : "bg-gray-100 dark:bg-white/40"
        } ${!project?.isActive&&"dark:text-black"} 
        // --- START Change ---
        z-[100] grid grid-cols-9 text-xs px-3 !h-20 2xl:grid-cols-8 items-center 
        // Added modern list item styling:
        hover:bg-gray-100/70 dark:hover:bg-gray-900/50 transition-colors cursor-pointer border-l-4 dark:border-gray-700/50
        // --- END Change ---
        `}
      >
        <TableCell
          className="font-medium col-span-1 pl-3 flex justify-center items-center cursor-pointer line-clamp-1 hover:text-blue-600 "
          onClick={() => {
            if(permissions["Project Management"]?.find((permission)=>permission?.Permissions?.name=="can view project details")?.permission){
              onProjectClick(project?.ID.toString())
            }else{
              toast.error("You do not have permission to view this project");
            }
            }}
        >
          {project.name}
        </TableCell>
        <TableCell className="px-1 col-span-1 flex justify-center items-center">
          {project?.priority}
          {!project?.priority && "N/A"}
        </TableCell>
        <TableCell className="px-1 col-span-1 flex justify-center text-xs items-center  ">
          {project?.timeAllocated}
        </TableCell>
        <TableCell className="px-1 col-span-2 2xl:col-span-1">
          <div className="flex flex-col  gap-1">
            <div className="flex items-center gap-2">
              <div className={`${bgColor} w-2 h-2 rounded-full`}></div>
              <span className="text-[10px] text-muted-foreground ">
                {project?.schedule_status}
              </span>
              <span className={`text-[10px] text-muted-foreground ${!project?.isActive&&"dark:text-black"}`}>
                ({project.projectProgress})
              </span>
            </div>
            <Progress
            
              value={parseFloat(project.projectProgress?.replace("%", ""))}
              className="h-2"
              color={bgColor}
            />
          </div>
        </TableCell>
        <TableCell className="px-1 flex justify-center text-xs items-center  ">
          {project?.contractor?.firstname}
          {project?.contractor?.firstname &&
            project?.contractor?.lastname &&
            " "}
          {project?.contractor?.lastname}
          {!project?.contractor?.firstname &&
            !project?.contractor?.lastname &&
            "N/A"}
        </TableCell>
        <TableCell className="px-1 flex justify-center items-center  ">
          {project.district}
          {!project.district && "N/A"}
        </TableCell>
        <TableCell className="px-1 flex justify-center items-center   ">
          <Button
          className={`${!project?.isActive&&"dark:text-white"}`}
            variant="outline"
            size="sm"
            onClick={() => setShowFileGallery(true)}
            disabled={isLoadingGallery}
          >
            {isLoadingGallery ? (
              <LoaderCircle className="animate-spin h-4 w-4" />
            ) : (
              "Updates"
            )}
          </Button>
        </TableCell>
        <TableCell className="flex items-center justify-center gap-4 col-span-1 2xl:col-span-1">
          {/* <Button
          className={`${!project?.isActive&&"dark:text-white"}`}
            variant="outline"
            size="sm"
            onClick={() => onViewTasks(project?.ID.toString())}
          >
            View Tasks
          </Button> */}
          {permissions["Project Management"]?.find(
            (permission) => permission?.Permissions.name == "can delete project"
          )?.permission &&
            project?.isActive && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive/90 p-4"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Delete Project</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {permissions["Project Management"]?.find(
            (permission) => permission?.Permissions.name == "can delete project"
          )?.permission &&
            !project?.isActive && (
              <div className="flex items-center">
                <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-gray-700 hover:text-gray-700/90 p-4"
                      onClick={() => handleRestore()}
                    >
                      <RefreshCcw className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>restore Project</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
                <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive/90 p-4"
                      onClick={() => setShowpermenentDeleteDialog(true)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Delete Project</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider></div>
              
            )}
        </TableCell>
      </TableRow>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to delete this project?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This Project can be restore from trash. Please type "{project.name}" to
              confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Input
              placeholder="Enter project name"
              value={confirmProjectName}
              onChange={(e) => setConfirmProjectName(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setShowDeleteDialog(false);
                setConfirmProjectName("");
              }}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={confirmProjectName !== project.name}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <span>Deleting</span>
                  <span className="animate-spin">
                    <LoaderCircle />
                  </span>
                </div>
              ) : (
                <span>Delete Project</span>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={showpermentDeleteDialog} onOpenChange={setShowpermenentDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to delete this project?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Please type "{project.name}" to
              confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Input
              placeholder="Enter project name"
              value={confirmProjectName}
              onChange={(e) => setConfirmProjectName(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setShowDeleteDialog(false);
                setConfirmProjectName("");
              }}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handlePermenetDelete}
              disabled={confirmProjectName !== project.name}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <span>Deleting</span>
                  <span className="animate-spin">
                    <LoaderCircle />
                  </span>
                </div>
              ) : (
                <span>Delete Project</span>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* File Gallery Dialog */}
      <Dialog open={showFileGallery} onOpenChange={setShowFileGallery}>
        <DialogContent className="w-full border-[7px] border-[#469c94] max-w-[90vw] h-[90vh]">
          <DialogHeader>
            <DialogTitle>Project Files</DialogTitle>
            <DialogDescription>All files for {project.name}</DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto h-full pb-4">
            {galleryFiles?.length > 0 ? (
              <div className="space-y-6">
                {galleryFiles.map((group) => (
                  <div key={group.date} className="space-y-3">
                    <h3 className="font-medium text-sm">
                      {formatGroupDate(group.date)}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {group.updates.map((file, index) => (
                        <FileTile key={index} file={file} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">
                  {isLoadingGallery ? "Loading files..." : "No files available"}
                </p>
              </div>
            )}
          </div>
         <Pagination
            currentPage={current_Page}
            itemsPerPage={itemsPerPage}
            onPageChange={getGallery}
            totalPages={totalPages}
          />
        </DialogContent>
      </Dialog>

      {/* File Viewer Dialog */}
      <Dialog open={isFileDialogOpen} onOpenChange={setIsFileDialogOpen}>
        <DialogContent className="w-full max-w-[80vw] h-[80vh] flex items-center justify-center">
          {selectedFile && (
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 flex items-center justify-center">
                {selectedFile.file_type.includes("audio") ? (
                  <div className="w-full p-8">
                    <NewCustomAudioPlayer src={`${apiBaseUrl}/files/${selectedFile.file_path}`} />
                  </div>
                ) : selectedFile.file_type.includes("image") ? (
                  <img
                    src={`${apiBaseUrl}/files/${selectedFile.file_path}`}
                    alt={selectedFile.file_name}
                    className="max-h-[70vh] max-w-[70vw] object-contain rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : selectedFile.file_type.includes("video") ? (
                  <video
                    controls
                    autoPlay
                    className="max-h-[70vh] max-w-[70vw]"
                  >
                    <source
                      src={`${apiBaseUrl}/files/${selectedFile.file_path}`}
                      type={selectedFile.file_type}
                    />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div className="text-gray-500">Unsupported file type</div>
                )}
              </div>
              <div className="mt-4 text-center p-4 border-t">
                <p className="text-sm font-medium">{selectedFile.file_name}</p>
                <p className="text-xs text-gray-500">
                  Uploaded:{" "}
                  {new Date(selectedFile.CreatedAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};