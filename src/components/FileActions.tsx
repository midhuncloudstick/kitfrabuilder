
import { Eye, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CustomFile } from "./FileUploadBox";
import FilePreviewModal from "./FilePreviewModal";
import { useState } from "react";
import FileListPreviewModal from "./FileListPreviewModal";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { deleteProjectFile, getProjectsByid } from "@/redux/slices/projectSlice";
import { AppDispatch } from "@/redux/store";

interface FileActionsProps {
  uploadfiles?: File;
  file: CustomFile;
  onDelete: (fileId: string) => void;
  get:(current_Page:any) => void;
  type:"create"|"list"
  isDownloadable :boolean
}

const FileActions = ({ file,uploadfiles,isDownloadable, onDelete,type,get }: FileActionsProps) => {
 const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;

  const dispatch = useDispatch<AppDispatch>()
const projectData = useAppSelector((state)=>state?.project?.ProjectDetial)
 const savedproject = useAppSelector((state)=>state?.project?.savedProject)
   const permissions = useAppSelector((state) => state.permission?.permissions);
 
  const candownload = permissions["Project Files Management"]?.find(
     (permission) => permission?.Permissions?.name === "can download project file"
   )?.permission;
 
   const canview = permissions["Project Files Management"]?.find(
     (permission) => permission?.Permissions?.name === "can view project file"
   )?.permission;
 
   const canDelete = permissions["Project Files Management"]?.find(
     (permission) => permission?.Permissions?.name === "can delete project file"
   )?.permission;
 

  const [openDialog, setOpenDialog] = useState(false);
  const handleView = () => {
    setOpenDialog(true);
    toast.info(`Viewing ${file?.file_name}`);

  };

 const handleDownload = async () => {
  if (!file?.file_path || !file?.file_name) return;

  toast.info(`Downloading ${file.file_name}...`);

  try {
    const response = await fetch(`${apiBaseUrl}/files/${file.file_path}`);
    
    const blob = await response.blob();

    const blobUrl = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = file.file_name;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Release the object URL
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    toast.error('Failed to download file.');
    console.error(error);
  }
};


  const handleDelete = async() => {
    if(type=="create"){
      
      onDelete(file?.ID.toString())
    }
    await dispatch(deleteProjectFile({ProjectId:projectData?.ID.toString(),fileId:file?.ID.toString()}))
    // onDelete(file?.ID.toString());
    toast.success(`${file?.file_name} deleted successfully`);
    dispatch(getProjectsByid(projectData?.ID))
    get(1)


  };

  return (
    <div className="flex items-center md:gap-2">
      {canview&&<TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleView}
              className="h-6 md:h-8 w-6 md:w-8 "
            >
              <Eye className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>View file</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>}

     {candownload&&isDownloadable&& <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleDownload}
              className="h-6 md:h-8 w-6 md:w-8  "
            >
              <Download className="md:h-4 md:w-4 " />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Download file</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>}

      {canDelete&&<TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="h-6 md:h-8 w-6 md:w-8 "
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete file</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>}
      {type=="create"&&
      <FilePreviewModal file={uploadfiles}  open={openDialog} setOpen={setOpenDialog} />
      }
      {type=="list"&&
      <FileListPreviewModal file={file}  open={openDialog} setOpen={setOpenDialog} />
      }
      
    </div>
  );
};

export default FileActions;
