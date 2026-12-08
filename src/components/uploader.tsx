"use client";

import { useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../lib/utils";

interface UploaderProps {
  endpoint: string;
  value: string[];
  onChange: (urls: string[]) => void;
  className?: string;
}

export function Uploader({
  endpoint,
  value,
  onChange,
  className,
}: UploaderProps) {
  const [isUploading, setIsUploading] = useState(false);

  const onFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File must be smaller than 2MB.");
      e.target.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read image file"));
        reader.readAsDataURL(file);
      });

      onChange([...value, dataUrl]);
      toast.success("Logo uploaded successfully!");
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("Failed to process image file.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const removeFile = (urlToRemove: string) => {
    onChange(value.filter((url) => url !== urlToRemove));
  };

  return (
    <div className={cn("w-full", className)}>
      {value.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-4">
          {value.map((url) => (
            <div
              key={url}
              className="relative w-24 h-24 rounded-md overflow-hidden border bg-white dark:bg-slate-800"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="Uploaded file"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/assets/avatar.png";
                }}
              />
              <button
                type="button"
                aria-label="Remove uploaded file"
                className="absolute top-1 right-1 bg-background/90 rounded-full p-1 shadow hover:bg-red-500 hover:text-white transition"
                onClick={() => removeFile(url)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <label
        htmlFor={`uploader-${endpoint}`}
        className={cn(
          "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:bg-slate-900 dark:border-gray-700 dark:hover:border-gray-500 dark:hover:bg-slate-800",
          isUploading && "opacity-50 pointer-events-none",
        )}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <UploadCloud className="h-8 w-8 mb-2 text-gray-500 dark:text-gray-400" />
          <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-semibold">Click to upload</span> or drag and
            drop
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            SVG, PNG, JPG or GIF (MAX. 2MB)
          </p>
        </div>
        <input
          id={`uploader-${endpoint}`}
          type="file"
          className="hidden"
          onChange={onFilesSelected}
          disabled={isUploading}
          accept="image/*"
        />
      </label>

      {isUploading && (
        <div className="w-full mt-4">
          <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden dark:bg-gray-700">
            <div
              className="h-full bg-blue-600 rounded-full animate-pulse"
              style={{ width: "100%" }}
            ></div>
          </div>
          <p className="text-sm text-center mt-2">Uploading...</p>
        </div>
      )}
    </div>
  );
}
