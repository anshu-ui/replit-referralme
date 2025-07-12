import { useState, useRef } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Card, CardContent } from "../components/ui/card";
import { Upload, File, X, Check, AlertCircle } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { getAuth } from "firebase/auth";

interface FileUploadProps {
  onFileUploaded: (fileUrl: string, fileName: string) => void;
  acceptedTypes?: string;
  maxSizeMB?: number;
  label?: string;
  description?: string;
  currentFile?: string;
}

export default function FileUpload({
  onFileUploaded,
  acceptedTypes = ".pdf,.doc,.docx",
  maxSizeMB = 5,
  label = "Upload File",
  description = "Choose a file to upload",
  currentFile,
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(currentFile || null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const validateFile = (file: File): string | null => {
    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size must be less than ${maxSizeMB}MB`;
    }

    // Check file type - support both MIME types and extensions
    const allowedTypes = acceptedTypes.split(',').map(type => type.trim().toLowerCase());
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const mimeType = file.type.toLowerCase();
    
    // For image uploads, check both MIME type and extension
    if (acceptedTypes.includes('.jpg') || acceptedTypes.includes('.jpeg') || acceptedTypes.includes('.png') || acceptedTypes.includes('.gif')) {
      const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      const validImageExts = ['.jpg', '.jpeg', '.png', '.gif'];
      
      if (!validImageTypes.includes(mimeType) && !validImageExts.includes(fileExtension)) {
        return 'Please upload a valid image file (JPG, JPEG, PNG, or GIF)';
      }
    } else {
      // For non-image files, use the original validation
      if (!allowedTypes.includes(fileExtension) && !allowedTypes.includes(mimeType)) {
        return `File type must be one of: ${allowedTypes.join(', ')}`;
      }
    }

    return null;
  };

  const uploadFile = async (file: File) => {
    const validation = validateFile(file);
    if (validation) {
      toast({
        title: "Invalid File",
        description: validation,
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Get Firebase ID token for authentication
      const auth = getAuth();
      const user = auth.currentUser;
      let headers: HeadersInit = {};
      
      if (user) {
        try {
          const token = await user.getIdToken();
          headers['Authorization'] = `Bearer ${token}`;
        } catch (error) {
          console.warn('Failed to get auth token:', error);
        }
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers,
        body: formData,
        // Add credentials for cookie-based auth
        credentials: 'same-origin',
      });

      clearInterval(progressInterval);

      console.log('Response status:', response.status, response.statusText);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        setUploadProgress(0);
        const errorText = await response.text();
        console.error('Server error response:', errorText);
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Upload response:', result);
      
      if (!result.url && !result.fileUrl) {
        setUploadProgress(0);
        throw new Error('Upload failed: No file URL returned');
      }

      setUploadProgress(100);
      const fileUrl = result.url || result.fileUrl;
      const fileName = file.name;

      setUploadedFile(fileName);
      onFileUploaded(fileUrl, fileName);

      toast({
        title: "Upload Successful",
        description: `${fileName} has been uploaded successfully.`,
      });

    } catch (error) {
      console.error('Upload error:', error);
      let errorMessage = "There was an error uploading your file. Please try again.";
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Upload Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    onFileUploaded('', '');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>{label}</Label>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>

      {uploadedFile ? (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Check className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">{uploadedFile}</p>
                  <p className="text-xs text-gray-500">File uploaded successfully</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={removeFile}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card
          className={`border-2 border-dashed transition-colors ${
            dragActive
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-gray-400"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                <Upload className="h-8 w-8 text-gray-600" />
              </div>
              
              <div>
                <p className="text-lg font-medium">Drop your file here</p>
                <p className="text-sm text-gray-500">
                  or{" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto text-blue-600"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    browse files
                  </Button>
                </p>
              </div>

              <div className="text-xs text-gray-400">
                <p>Supported formats: {acceptedTypes}</p>
                <p>Maximum size: {maxSizeMB}MB</p>
              </div>

              <Input
                ref={fileInputRef}
                type="file"
                accept={acceptedTypes}
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {uploading && (
              <div className="mt-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}