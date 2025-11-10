import React from 'react';
import { X } from 'lucide-react';

const FeedbackModal = ({ citation, onClose }) => {
  if (!citation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()} // Prevent closing on modal click
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-gray-500 hover:bg-gray-100"
        >
          <X className="h-6 w-6" />
        </button>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Relevant Resume Excerpt
        </h3>
        <blockquote className="max-h-[60vh] overflow-y-auto rounded-md border-l-4 border-blue-500 bg-gray-50 p-4">
          <p className="text-gray-700">{citation.text}</p>
        </blockquote>
        <p className="mt-2 text-sm text-gray-600">
          Similarity Score: {(citation.similarity * 100).toFixed(0)}%
        </p>
      </div>
    </div>
  );
};

export default FeedbackModal;