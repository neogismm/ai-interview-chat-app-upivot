// src/components/documents/DocumentList.jsx
import React from 'react';
import { FileText, Trash2, Loader2 } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const DocumentItem = ({ doc, onDelete }) => {
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${doc.fileName}?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await api.delete(`/documents/${doc._id}`); //
      toast.success('Document deleted!');
      onDelete(); // Tell parent to refresh
    } catch (err) {
      toast.error('Could not delete document.');
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <li className="flex items-center justify-between rounded-md bg-white p-4 shadow-sm">
      <div className="flex min-w-0 items-center">
        <FileText className="h-6 w-6 flex-shrink-0 text-blue-500" />
        <div className="ml-3 min-w-0">
          <p className="truncate font-medium text-gray-900">{doc.fileName}</p>
          <p className="text-sm text-gray-500">
            Type: {doc.type.toUpperCase()}
          </p>
        </div>
      </div>
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="ml-4 flex-shrink-0 rounded-md p-1 text-gray-400 hover:bg-red-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeleting ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Trash2 className="h-5 w-5" />
        )}
      </button>
    </li>
  );
};


const DocumentList = ({ documents, onDelete }) => {
  if (!documents || documents.length === 0) {
    return (
      <p className="text-center text-sm text-gray-500">
        No documents uploaded yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {documents.map((doc) => (
        <DocumentItem key={doc._id} doc={doc} onDelete={onDelete} />
      ))}
    </ul>
  );
};

export default DocumentList;