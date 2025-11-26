import React, { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { set } from "date-fns";
import { CustomFile } from "./FileUploadBox";
import axios from "axios";
import { toast } from "sonner";

interface FileListPreviewModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  file: CustomFile | null | any;
}

const FileListPreviewModal: React.FC<FileListPreviewModalProps> = ({
  open,
  setOpen,
  file
}) => {
  const [dwgData, setDwgData] = useState<any | null>(null);
  const [isConverting, setIsConverting] = useState(false);
   const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false)
  const [iframeLoaded, setIframeLoaded] = useState(false);
const [iframeError, setIframeError] = useState(false);
 const apiBaseUrl = import.meta.env.VITE_VUE_APP_DEV_URL;
 console.log("baseUrl",apiBaseUrl);
 
useEffect(() => {
  setIframeLoaded(false);
  setIframeError(false);
}, [file]);


const handleDownload = async (fileName, fileUrl) => {
    toast.info(`Attempting to download ${fileName}`);

    try {
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url); // Clean up the URL
    } catch (error) {
      console.error('Download failed:', error);
      toast.error(`Failed to download ${fileName}: ${error.message}`);
    }
  };


//console.log('===========the file=========================');
//console.log(file);
//console.log('====================================');


  // Convert DWG only once when the file changes
  useEffect(() => {
    if (!open || !file?.file_name?.endsWith(".dwg") || dwgData || isConverting) {
      return;
    }

    setIsConverting(true);
    convertDwg(`${apiBaseUrl}/files/${file?.file_path}`)
      .then((data) => {
        setDwgData(data);
      })
      .catch((err) => {
        console.error("Failed to convert DWG:", err);
      })
      .finally(() => {
        setIsConverting(false);
      });
  }, [open, file, dwgData]);

  const convertDwg = async (fileUrl: string) => {
    const { data } = await axios.post("https://kitfra.cloudstick.io:9443/convert", {
      file: fileUrl
    });
    return data;
  };

  const getPreview = () => {
    if (!file) return null;

    // Image preview
    if (file?.file_type?.startsWith("image/")) {
      return (
        <img
          src={`${apiBaseUrl}/files/${file.file_path}`}
          alt="Preview"
          className="max-w-full max-h-[70vh]"
        />
      );
    }

      if (file?.file_type?.startsWith("video/")&&file?.file_path) {
      return (
        <div className="relative w-full h-[60vh] 2xl:h-[70vh] bg-black flex items-center justify-center">
      {isVideoLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <Loader2 className="h-8 w-8 animate-spin text-white" />
        </div>
      )}
      
      {videoError ? (
        <div className="text-center text-white p-4">
          <p>Failed to load video</p>
          <a
            href={file.file_path}
            download
            className="text-blue-400 underline mt-2 inline-block"
          >
            Download Video Instead
          </a>
        </div>
      ) : (
        <video
          controls
          className={`max-w-full max-h-full ${isVideoLoading ? 'opacity-0' : 'opacity-100'}`}
          src={`${apiBaseUrl}/files/${file.file_path}`}
          onLoadedData={() => setIsVideoLoading(false)}
          onError={() => {
            setIsVideoLoading(false);
            setVideoError(true);
          }}
          preload="metadata"
        >
          Your browser does not support the video tag.
        </video>
      )}
    </div>
      );
    }


    // Office/PDF preview (Google Docs Viewer)
    const officeExtensions = [
      ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", 
      ".pdf", ".csv", ".odt", ".epub", ".txt"
    ];
    const fileExt = file.file_name?.split('.').pop()?.toLowerCase();

   if (fileExt && officeExtensions.includes(`.${fileExt}`)) {
  return (
    <div className="relative w-full h-[60vh] 2xl:h-[70vh]">
      {!iframeLoaded && !iframeError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
            <p>Loading document preview...</p>
          </div>
        </div>
      )}
      
      {iframeError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 p-4">
          <p className="text-red-500 mb-4">Failed to load document preview</p>
          <a
            href={file.file_path}
            download
            className="text-blue-500 underline"
          >
            Download document instead
          </a>
        </div>
      ) : (
        <iframe
          src={`https://docs.google.com/gview?url=${encodeURIComponent(
           `${apiBaseUrl}/files/${file.file_path}`
          )}&embedded=true`}
          className={`w-full h-full border ${iframeLoaded ? 'block' : 'hidden'}`}
          title="Document Preview"
          onLoad={() => {
            setIframeLoaded(true);
            setIframeError(false);
          }}
          onError={() => {
            setIframeError(true);
            setIframeLoaded(false);
          }}
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
      )}
    </div>
  );
}

    // DWG preview (converted to image)
  if (file.file_name?.endsWith(".dwg")) {
  const [zoomLevel, setZoomLevel] = useState<number>(1); // Default zoom: 100%

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.1, 3)); // Limit max zoom to 300%
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.1, 1)); // Limit min zoom to 50%
  };

  const handleResetZoom = () => {
    setZoomLevel(1); // Reset to 100%
  };

  return (
    <div className="text-center text-gray-700">
      {isConverting && <p>Converting DWG file...</p>}
      
      {dwgData && (
        <div className="relative">
          {/* Zoom Controls (Positioned at the top-right corner) */}
          <div className="absolute top-2 right-2 flex gap-2 bg-white/80 p-1 rounded-md shadow-sm z-10">
            <button 
              onClick={handleZoomOut}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
              disabled={zoomLevel <= 0.5}
            >
              -
            </button>
            <button 
              onClick={handleResetZoom}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button 
              onClick={handleZoomIn}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
              disabled={zoomLevel >= 3}
            >
              +
            </button>
          </div>

          {/* Zoomable Image */}
          <div className="overflow-auto max-h-[70vh]"
          >
            <img
              src={`https://kitfra.cloudstick.io:9443${dwgData?.png_url}`}
              alt="DWG Preview"
              style={{ transform: `scale(${zoomLevel})` }}
              className="origin-top-left transition-transform duration-200" // Smooth zooming
            />
          </div>
        </div>
      )}

      {!dwgData && !isConverting && <p>Preview not available.</p>}
    </div>
  );
}

    // Unsupported file type
    return (
      <div className="text-center text-gray-600">
  <p>Preview not available for this file type.</p>
  <a
    onClick={() => handleDownload(file.file_name, `${apiBaseUrl}/files/${file.file_path}`)}
    download
    className="text-blue-500 underline mt-2 inline-block"
  >
    Download File
  </a>
</div>
    );
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="max-w-2xl w-full">
        <div className="flex justify-end items-center mb-4">
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-black"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex justify-center items-center">
          {getPreview()}
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
export default FileListPreviewModal;
