// src/components/documents/UploadZone.jsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, Loader2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

// From handoff doc: PDF only, 2MB limit
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const UploadZone = ({ type, onUploadSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const onDrop = useCallback(async (acceptedFiles, fileRejections) => {
    setError(null);

    // Handle rejections (e.g., wrong file type, size limit)
    if (fileRejections.length > 0) {
      const rejection = fileRejections[0];
      const message = rejection.errors.map(err => {
        if (err.code === 'file-too-large') return 'File is larger than 2MB.';
        if (err.code === 'file-invalid-type') return 'Only .pdf files are accepted.';
        return err.message;
      }).join(' ');
      setError(message);
      toast.error(message);
      return;
    }

    const file = acceptedFiles[0];
    if (!file) return;

    setIsLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type); // 'resume' or 'jd'

    try {
      await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success(`${type.toUpperCase()} uploaded successfully!`);
      onUploadSuccess(); // Tell the parent to refresh
    } catch (err) {
      const message = err.response?.data?.message || 'Upload failed. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [type, onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_FILE_SIZE,
    multiple: false,
  });

  const getBorderColor = () => {
    if (isDragActive) return 'border-blue-500';
    if (error) return 'border-red-500';
    return 'border-gray-300';
  };

  return (
    <div
      {...getRootProps()}
      className={`rounded-lg border-2 border-dashed ${getBorderColor()} p-8 text-center transition-colors ${isLoading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-gray-400'}`}
    >
      <input {...getInputProps()} disabled={isLoading} />
      {isLoading ? (
        <div className="flex flex-col items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="mt-2 text-sm text-gray-600">Uploading...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center">
          <UploadCloud className="h-10 w-10 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">
            <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500">
            {type === 'resume' ? 'Upload your Resume' : 'Upload the Job Description'} (PDF, max 2MB)
          </p>
          {error && (
            <p className="mt-2 text-sm font-medium text-red-600">
              <AlertCircle className="mr-1 inline h-4 w-4" />
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadZone;