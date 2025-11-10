import React, { useRef, useEffect } from 'react';
import { User, Bot, Award, FileText, CheckCircle } from 'lucide-react';

// This component will render the AI's feedback
const AssistantMessage = ({ message, onCitationClick }) => {
  return (
    <div className="rounded-lg bg-gray-100 p-4">
      <p>{message.content}</p>
      {message.score && (
        <div className="mt-3 flex items-center rounded-md border border-gray-300 bg-white p-3">
          <Award className="h-6 w-6 flex-shrink-0 text-blue-600" />
          <div className="ml-3">
            <p className="font-semibold text-gray-900">
              Score: {message.score}/10
            </p>
            <p className="text-sm text-gray-600">
              This is the AI's evaluation of your answer.
            </p>
          </div>
        </div>
      )}
      {message.citations && message.citations.length > 0 && (
        <div className="mt-3">
          <p className="mb-2 text-sm font-semibold text-gray-700">
            Relevant Resume Sections:
          </p>
          <div className="flex flex-wrap gap-2">
            {message.citations.map((citation, index) => (
              <button
                key={index}
                onClick={() => onCitationClick(citation)}
                className="flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:bg-blue-200"
              >
                <FileText className="mr-1 h-4 w-4" />
                View Excerpt {index + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// This component renders the initial questions
const QuestionMessage = ({ message, isAnswered }) => {
  return (
    <div className={`rounded-lg p-4 ${isAnswered ? 'bg-green-50' : 'bg-blue-50'}`}>
      <div className="flex items-center">
        {isAnswered ? (
          <CheckCircle className="h-5 w-5 flex-shrink-0 text-green-600" />
        ) : (
          <Bot className="h-5 w-5 flex-shrink-0 text-blue-600" />
        )}
        <p className={`ml-3 font-medium ${isAnswered ? 'text-green-800' : 'text-blue-800'}`}>
          {message.content}
        </p>
      </div>
    </div>
  );
};

// This is the main list component
const MessageList = ({ messages, onCitationClick }) => {
  const bottomRef = useRef(null);

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const answeredQuestionIndices = messages
    .filter(msg => msg.role === 'assistant' && msg.score)
    .map(msg => msg.questionIndex);

  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      {messages.map((message, index) => {
        if (message.role === 'system') {
          return (
            <div
              key={index}
              className="py-2 text-center text-sm text-gray-500"
            >
              {message.content}
            </div>
          );
        }

        if (message.role === 'question') {
          const isAnswered = answeredQuestionIndices.includes(message.questionIndex);
          return <QuestionMessage key={index} message={message} isAnswered={isAnswered} />;
        }

        if (message.role === 'user') {
          return (
            <div key={index} className="flex justify-end">
              <div className="flex max-w-lg items-start gap-3">
                <div className="flex-shrink-0 rounded-full bg-gray-200 p-2">
                  <User className="h-5 w-5 text-gray-700" />
                </div>
                <div className="rounded-lg bg-blue-600 p-4 text-white">
                  {message.content}
                </div>
              </div>
            </div>
          );
        }

        if (message.role === 'assistant') {
          return (
            <div key={index} className="flex justify-start">
              <div className="flex max-w-lg items-start gap-3">
                <div className="flex-shrink-0 rounded-full bg-gray-200 p-2">
                  <Bot className="h-5 w-5 text-gray-700" />
                </div>
                <AssistantMessage
                  message={message}
                  onCitationClick={onCitationClick}
                />
              </div>
            </div>
          );
        }
        return null;
      })}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;