import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadZone from '../components/documents/UploadZone';
import DocumentList from '../components/documents/DocumentList';
import api from '@/services/api';
import { Loader2, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const UploadPage = () => {
  const [documents, setDocuments] = useState([]);
  const [docStatus, setDocStatus] = useState({
    hasResume: false,
    hasJD: false,
    canStartChat: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDocuments = useCallback(async () => {
    try {
      // Fetch the list of documents
      const listResponse = await api.get('/documents/list');

      // --- NEW DEFENSIVE CODE ---
      // Check if the API sent { documents: [...] }
      if (listResponse.data && Array.isArray(listResponse.data.documents)) {
        setDocuments(listResponse.data.documents);
      } 
      // Check if the API sent [...] directly
      else if (Array.isArray(listResponse.data)) {
        setDocuments(listResponse.data);
      } 
      // Handle unexpected response
      else {
        console.warn("Unexpected response from /api/documents/list", listResponse.data);
        setDocuments([]); // Default to empty array to prevent crash
      }
      const statusResponse = await api.get('/documents/check');
      setDocStatus(statusResponse.data);
    } catch (err) {
      toast.error('Failed to fetch document status.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    fetchDocuments();
  }, [fetchDocuments]);

  // This function is passed to UploadZone and DocumentList
  // to trigger a refresh
  const handleDataChanged = () => {
    fetchDocuments();
  };

  const resume = documents.find(doc => doc.type === 'resume');
  const jobDescription = documents.find(doc => doc.type === 'jd');

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-4 text-3xl font-bold tracking-tight text-gray-900">
        Upload Your Documents
      </h1>
      <p className="mb-8 text-lg text-gray-600">
        You need to upload both a resume and a job description to start your
        mock interview.
      </p>

      <div className="mb-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* RESUME UPLOAD */}
        <div>
          <h2 className="mb-3 text-xl font-semibold text-gray-800">
            1. Your Resume
          </h2>
          {resume ? (
            <DocumentList documents={[resume]} onDelete={handleDataChanged} />
          ) : (
            <UploadZone type="resume" onUploadSuccess={handleDataChanged} />
          )}
        </div>

        {/* JOB DESCRIPTION UPLOAD */}
        <div>
          <h2 className="mb-3 text-xl font-semibold text-gray-800">
            2. Job Description
          </h2>
          {jobDescription ? (
            <DocumentList documents={[jobDescription]} onDelete={handleDataChanged} />
          ) : (
            <UploadZone type="jd" onUploadSuccess={handleDataChanged} />
          )}
        </div>
      </div>

      {/* STATUS AND NEXT STEP */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Your Status
        </h3>
        <div className="space-y-3">
          <div className="flex items-center">
            {docStatus.hasResume ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <XCircle className="h-5 w-5 text-red-500" />
            )}
            <span className="ml-2 text-gray-700">Resume Uploaded</span>
          </div>
          <div className="flex items-center">
            {docStatus.hasJD ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <XCircle className="h-5 w-5 text-red-500" />
            )}
            <span className="ml-2 text-gray-700">Job Description Uploaded</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/chat')}
          disabled={!docStatus.canStartChat}
          className="mt-6 flex w-full items-center justify-center rounded-md bg-blue-600 px-4 py-3 text-lg font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          Start Interview
          <ArrowRight className="ml-2 h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default UploadPage;