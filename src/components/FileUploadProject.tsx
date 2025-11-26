
import React, { useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Download, FileText, Pencil, Search, Trash2, Upload, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import FileActions from "@/components/FileActions";
import { Pagination } from "./Pagination";
import { string } from "zod";

export interface CustomFile {
  ID?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
  DeletedAt?: string | null;
  fileName?: string;
  filePath?: string;
  fileSize?: string;
  fileStatus?: 'requested' | 'approved' | 'rejected' | string;
  fileType?: string;
  projectID?: number;

}

export interface FileUploadBoxProps {
  forfile : string;
  files: CustomFile[];
  uploadfiles:File[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDelete: (fileId: string) => void;
}

const FileUploadProject = ({forfile, files,uploadfiles, onUpload, onDelete }: FileUploadBoxProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
console.log("files",files,"abc",forfile,uploadfiles);


  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleButtonClick = (e) => {
    e.preventDefault()
    fileInputRef.current?.click(); // Opens file dialog
  };

//   const filteredFiles = files.filter((file) =>
//     file.name.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   const paginatedFiles = filteredFiles.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage
//   );

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{forfile=="Project"&&"Project Files"} {forfile=="Task"&&"Task Files"}</h3>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
              type="button"
                className="cursor-pointer highlight-button"
                onClick={handleButtonClick} // Opens file selection
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Files
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Upload new files</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Search Bar */}
      {/* <div className="flex justify-end">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input
            className="pl-9 w-[300px]"
            placeholder="Search files..."
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div> */}

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={onUpload} // Handle file upload
        accept="*/*"
        multiple
      />

      <div className="space-y-2 w-full">
        {files.length > 0 ? (
          files.map((file,index) => (
            <div
              key={file.ID}
              className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors w-full"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.fileName}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(Number(file.fileSize))}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground">
                    {new Date().toLocaleString()}
                  </p>
                </div>
                
              </div>
              
              
              <FileActions isDownloadable={false} type="create" file={file} uploadfiles={uploadfiles[index]}  onDelete={() => onDelete(file.ID.toString())} />
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">No files Added</p>
        )}
        
      </div>
    </div>
  );
};

export default FileUploadProject;
