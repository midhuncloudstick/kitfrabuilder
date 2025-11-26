import React, { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckCircle,
  Download,
  FileText,
  Pencil,
  Search,
  Trash2,
  Upload,
  XCircle
} from "lucide-react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import FileActions from "@/components/FileActions";
import { Pagination } from "./Pagination";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import {
  getAllProjectFile,
  getApprovedProjectFile,
  UpdateProjectFileStatus
} from "@/redux/slices/projectSlice";
import { useParams } from "react-router-dom";

export interface CustomFile {
  ID?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
  DeletedAt?: string | null;
  file_name?: string;
  file_path?: string;
  file_size?: string;
  file_status?: "requested" | "approved" | "rejected" | string;
  file_type?: string;
  projectID?: number;
}

export interface FileUploadBoxProps {
  files: CustomFile[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDelete: (fileId: string) => void;
}

const FileUploadBox = ({ files, onUpload, onDelete }: FileUploadBoxProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [loading, setLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false); // New state for access denied
  const permissions = useAppSelector((state) => state.permission?.permissions);
  const canCreate = permissions["Project Files Management"]?.find(
    (permission) => permission?.Permissions?.name === "can create project file"
  )?.permission;
  const canApprove = permissions["Project Files Management"]?.find(
    (permission) => permission?.Permissions?.name === "can approve project file"
  )?.permission;
  const current_Page = useAppSelector((state) => state.project.page);

 
  const totalPages = useAppSelector((state) => state.project.total_pages);

  const fileList = useAppSelector((state) => state.project.backendProjectfiles);
  const user = useAppSelector((state) => state.auth.user);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    fileInputRef.current?.click(); // Opens file dialog
  };

  const filteredFiles = files?.filter((file) =>
    file?.file_name?.toLowerCase()?.includes(searchQuery.toLowerCase())
  );

  const paginatedFiles = filteredFiles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getAllfileData = async (page: number) => {
    setAccessDenied(false); // Reset on new fetch attempt
    try {
      await dispatch(
        getAllProjectFile({
          projectId: id,
          search: searchQuery,
          limit: itemsPerPage,
          page: page
        })
      )
        .unwrap()
        .then(async () => {});
    } catch (error: any) {
      console.error("Update Task Error:", error);

      let errorMessage = "Failed to update task";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      if (errorMessage.includes("Access denied")) { // Check for access denied message
        setAccessDenied(true);
      }
      toast.error(errorMessage);
    }
  };

  const getAllApprovedfileData = async (page: number) => {
    setAccessDenied(false); // Reset on new fetch attempt
    try {
      await dispatch(
        getApprovedProjectFile({
          projectId: id,
          search: searchQuery,
          limit: itemsPerPage,
          page: page
        })
      )
        .unwrap()
        .then(async () => {});
    } catch (error: any) {
      console.error("fetch files Error:", error);

      let errorMessage = "Failed to fetch files";
      if (typeof error === "object" && error?.error) {
        errorMessage = error.error;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      if (errorMessage.includes("Access denied")) { // Check for access denied message
        setAccessDenied(true);
      }
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    if (user?.role?.access_control == "Admin_level") {
      getAllfileData(current_Page);
    } else {
      getAllApprovedfileData(current_Page);
    }
  }, [searchQuery, id, current_Page]); // Added current_Page to dependency array

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Project Files</h3>
        {canCreate && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  className="cursor-pointer highlight-button"
                  onClick={handleButtonClick} // Opens file selection
                >
                  {!loading ? (
                    <span className="flex items-center">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Files
                    </span>
                  ) : (
                    <span>Uploading...</span>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Upload new files</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {/* Search Bar */}
      <div className="flex justify-end">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input
            className="pl-9 md:w-[300px] w-[250px]"
            placeholder="Search files..."
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={async (e) => {
          try {
            setLoading(true);
            await onUpload(e);
            if (user?.role?.access_control == "Admin_level") {
              getAllfileData(current_Page);
            } else {
              getAllApprovedfileData(current_Page);
            }
          } catch (error) {
            console.error("File upload failed:", error); // Log the error
            toast.error("File upload failed."); // Show a toast for upload errors
          } finally {
            setLoading(false);
          }
        }} // Handle file upload
        accept="*/*"
        multiple
      />
      <div className="space-y-2 w-full">
        {fileList.length > 0 ? (
          fileList.map((file) => (
            <div
              key={file.ID}
              className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors w-full"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                   <Tooltip>
                  <TooltipTrigger asChild>
                  <p className="font-medium truncate">{file.file_name}</p>
                  </TooltipTrigger>

                  <TooltipContent>
                    <p className="font-medium">{file.file_name}</p>
                  </TooltipContent>
                  </Tooltip>
                  <p className="text-nowrap md:text-sm text-xs text-muted-foreground">
                    {file.file_size}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="hidden md:block md:text-sm text-xs text-muted-foreground">
                    {new Date(file?.CreatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
             {!(file.file_status == "Approved"||file.file_status == "Denied")&&canApprove && <div className="flex items-center md:mx-14">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-green-600 hover:text-green-700 w-7 h-7 hover:bg-green-50"
                      onClick={async() => {
                        try {
                          await dispatch(UpdateProjectFileStatus({projectId:id!.toString(),fileId:file.ID!.toString(),status:"Approved"})).unwrap();
                          // Re-fetch based on user role to ensure correct list is displayed
                          if (user?.role?.access_control == "Admin_level") {
                            getAllfileData(current_Page);
                          } else {
                            getAllApprovedfileData(current_Page);
                          }
                          toast.success("File approved successfully");
                        } catch (error) {
                          console.error("Error approving file:", error);
                          toast.error("Failed to approve file.");
                        }
                      } }
                    >
                      <CheckCircle className="w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Approve files</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-600 hover:text-red-700  w-7 h-7 hover:bg-red-50"
                      onClick={async() => {
                        try {
                          await dispatch(UpdateProjectFileStatus({projectId:id!.toString(),fileId:file.ID!.toString(),status:"Denied"})).unwrap();
                          // Re-fetch based on user role to ensure correct list is displayed
                          if (user?.role?.access_control == "Admin_level") {
                            getAllfileData(current_Page);
                          } else {
                            getAllApprovedfileData(current_Page);
                          }
                          toast.success("File denied successfully");
                        } catch (error) {
                          console.error("Error denying file:", error);
                          toast.error("Failed to deny file.");
                        }
                      } }
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Cancel Request</p>
                  </TooltipContent>
                </Tooltip>
              </div>}

              <FileActions
              isDownloadable={true}
                type="list"
                file={file}
                get={user?.role?.access_control == "Admin_level" ? getAllfileData : getAllApprovedfileData} // Pass the correct function based on role
                onDelete={() => onDelete(file.ID!.toString())} // Ensure ID is not undefined
              />
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">
            {accessDenied ? <span className="text-red-500">You have no permission to see this list</span> : "No files found"}
          </p>
        )}
        <div>
          <Pagination
            currentPage={current_Page}
            itemsPerPage={itemsPerPage}
            onPageChange={user?.role?.access_control=="Admin_level"?getAllfileData:getAllApprovedfileData}
            totalPages={totalPages}
          />
        </div>
      </div>
    </div>
  );
};

export default FileUploadBox;