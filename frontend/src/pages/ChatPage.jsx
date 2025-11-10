// src/pages/ChatPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

import MessageList from '../components/chat/MessageList';
import MessageInput from '../components/chat/MessageInput';
import FeedbackModal from '../components/chat/FeedbackModal';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // Page loading
  const [isAnswering, setIsAnswering] = useState(false); // AI responding
  
  const [selectedCitation, setSelectedCitation] = useState(null);
  
  const navigate = useNavigate();

  // 1. Guard Entry and Start Interview
  useEffect(() => {
    const startInterview = async () => {
      try {
        // Check if user should be here
        const statusCheck = await api.get('/documents/check');
        if (!statusCheck.data.canStartChat) {
          toast.error('You must upload a resume and JD first.');
          navigate('/upload');
          return;
        }

        // Start the chat session
        const startResponse = await api.post('/chat/start');
        const { sessionId, questions } = startResponse.data;

        setSessionId(sessionId);
        setQuestions(questions);

        // Initialize message list
        const initialMessages = [
          {
            role: 'system',
            content: 'Interview started. Answer the first question.',
          },
          ...questions.map((q, index) => ({
            role: 'question',
            content: q,
            questionIndex: index,
          })),
        ];
        setMessages(initialMessages);
        setCurrentQuestionIndex(0);

      } catch (err) {
        toast.error('Failed to start interview. Please try again.');
        console.error(err);
        navigate('/upload');
      } finally {
        setIsLoading(false);
      }
    };

    startInterview();
  }, [navigate]);

  // 2. Handle Sending a Message
  const handleSend = async (messageText) => {
    if (isAnswering || currentQuestionIndex >= questions.length) return;

    setIsAnswering(true);

    // Add user's message
    const userMessage = {
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      // Call RAG pipeline
      const queryResponse = await api.post('/chat/query', {
        message: messageText,
        sessionId: sessionId,
        questionIndex: currentQuestionIndex,
      });

      const { feedback, score, citations } = queryResponse.data;

      // Add AI's feedback message
      const aiMessage = {
        role: 'assistant',
        content: feedback,
        score: score,
        citations: citations,
        questionIndex: currentQuestionIndex, // Link feedback to question
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      // Move to next question
      const nextQuestionIndex = currentQuestionIndex + 1;
      if (nextQuestionIndex < questions.length) {
        setCurrentQuestionIndex(nextQuestionIndex);
        setMessages((prev) => [
          ...prev,
          {
            role: 'system',
            content: `Please answer the next question.`,
          },
        ]);
      } else {
        // All questions answered
        setMessages((prev) => [
          ...prev,
          {
            role: 'system',
            content: 'Interview complete! Well done.',
          },
        ]);
      }
    } catch (err) {
      toast.error('Failed to get feedback. Please try again.');
      console.error(err);
      // Remove the user's message if the API fails? (optional)
    } finally {
      setIsAnswering(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        <p className="ml-4 text-lg text-gray-600">Starting interview...</p>
      </div>
    );
  }

  const allQuestionsAnswered = currentQuestionIndex >= questions.length;

  return (
    <div className="flex h-full flex-col bg-white">
      <MessageList
        messages={messages}
        onCitationClick={setSelectedCitation}
      />
      <MessageInput
        onSend={handleSend}
        isLoading={isAnswering || allQuestionsAnswered}
      />
      <FeedbackModal
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};

export default ChatPage;