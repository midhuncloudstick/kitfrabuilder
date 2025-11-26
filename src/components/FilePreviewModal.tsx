import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { set } from 'date-fns';

interface FilePreviewModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  file: File | null;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ open, setOpen, file }) => {
  if (!file) return null;
 //console.log("file",file);
  

  const fileURL = URL.createObjectURL(file);
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  const getPreview = () => {
    if (fileType.startsWith('image/')) {
      return <img src={fileURL} alt="Preview" className="max-w-full max-h-[70vh]" />;
    }

    if (fileType === 'application/pdf') {
      return (
        <iframe
          src={fileURL}
          title="PDF Preview"
          className="w-full h-[70vh] border"
        />
      );
    }

    // Word, Excel preview using Google Docs Viewer
    const isOfficeDoc =
      fileName.endsWith('.doc') ||
      fileName.endsWith('.docx') ||
      fileName.endsWith('.xls') ||
      fileName.endsWith('.xlsx') ||
      fileName.endsWith('.ppt') ||
      fileName.endsWith('.pptx')||
      fileName.endsWith('.txt') ;


    if (isOfficeDoc) {
      return (
        <iframe
          src={`https://docs.google.com/gview?url=${encodeURIComponent(fileURL)}&embedded=true`}
          title="Office Preview"
          className="w-full h-[70vh] border"
        />
      );
    }

    // DWG - cannot preview in browser, offer download
    if (fileName.endsWith('.dwg')) {
      return (
        <div className="text-center text-gray-700">
          <p className="mb-2">Preview not supported for DWG files.</p>
          <a
            href={fileURL}
            download={file.name}
            className="text-blue-600 underline"
          >
            Download DWG File
          </a>
        </div>
      );
    }

    // Unknown/unsupported file type
    return (
      <div className="text-center text-gray-600">
        <p>Preview not available for this file type.</p>
        <a
          href={fileURL}
          download={file.name}
          className="text-blue-500 underline mt-2 inline-block"
        >
          Download File
        </a>
      </div>
    );
  };

  return (

       
     
    <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className='max-w-2xl w-full'>
          
          <div className="flex justify-between items-center mb-4">
              <button 
              onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-black"
                aria-label="Close"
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

export default FilePreviewModal;
