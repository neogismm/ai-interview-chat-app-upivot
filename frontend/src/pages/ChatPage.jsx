// src/pages/ChatPage.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

import MessageList from "../components/chat/MessageList";
import MessageInput from "../components/chat/MessageInput";
import FeedbackModal from "../components/chat/FeedbackModal";

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // Page loading
  const [isAnswering, setIsAnswering] = useState(false); // AI responding

  const [selectedCitation, setSelectedCitation] = useState(null);

  const navigate = useNavigate();

  // --- HELPER FUNCTION ---
  // This reconstructs the state from a full chat history
  const loadChatState = (chat) => {
    setSessionId(chat.sessionId);
    setQuestions(chat.questions);

    // Re-build message list with the initial questions
    const initialMessages = [
      {
        role: "system",
        content: "Interview session loaded.",
      },
      ...chat.questions.map((q, index) => ({
        role: "question",
        content: q,
        questionIndex: index,
      })),
    ];

    // Add all the "user" and "assistant" messages
    const chatMessages = chat.messages.filter(
      (msg) => msg.role === "user" || msg.role === "assistant"
    );

    setMessages([...initialMessages, ...chatMessages]);

    // Find the current question index
    const lastAssistantMessage = [...chatMessages]
      .reverse()
      .find((msg) => msg.role === "assistant");

    let nextIndex = 0;
    if (lastAssistantMessage) {
      nextIndex = (lastAssistantMessage.questionIndex || 0) + 1;
    }
    setCurrentQuestionIndex(nextIndex);
  };

  // --- (RENAMED) FUNCTION 1 ---
  // This is what our button will call
  const startNewChat = useCallback(async () => {
    setIsLoading(true);
    try {
      // Start a new chat session
      const startResponse = await api.post("/chat/start");
      const { sessionId, questions } = startResponse.data;

      setSessionId(sessionId);
      setQuestions(questions);

      // Initialize message list
      const initialMessages = [
        {
          role: "system",
          content: "Interview started. Answer the first question.",
        },
        ...questions.map((q, index) => ({
          role: "question",
          content: q,
          questionIndex: index,
        })),
      ];
      setMessages(initialMessages);
      setCurrentQuestionIndex(0);
      toast.success("New interview session started!");
    } catch (err) {
      toast.error("Failed to start a new interview.");
      console.error(err);
      navigate("/upload");
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  // --- (NEW) FUNCTION 2 ---
  // This function loads a specific chat by its ID
  const loadChat = useCallback(
    async (sessionIdToLoad) => {
      setIsLoading(true);
      try {
        const { data: chat } = await api.get(`/chat/${sessionIdToLoad}`);
        loadChatState(chat);
      } catch (err) {
        toast.error("Failed to load chat session.");
        console.error(err);
        // If loading fails, just start a new chat
        await startNewChat();
      } finally {
        setIsLoading(false);
      }
    },
    [startNewChat]
  ); // Add startNewChat as a dependency

  // --- (REFACTORED) USE EFFECT ---
  // This is the new page load logic
  useEffect(() => {
    const loadLatestChat = async () => {
      setIsLoading(true);
      try {
        // 1. Guard check (same as before)
        const statusCheck = await api.get("/documents/check");
        if (!statusCheck.data.canStartChat) {
          toast.error("You must upload a resume and JD first.");
          navigate("/upload");
          return;
        }

        // 2. Try to get existing sessions
        const { data: sessions } = await api.get("/chat/sessions");

        if (sessions && sessions.length > 0) {
          // 3a. If sessions exist, load the latest one
          const latestSessionId = sessions[0].sessionId;
          await loadChat(latestSessionId);
        } else {
          // 3b. If no sessions, start a new one
          await startNewChat();
        }
      } catch (err) {
        toast.error("Failed to load interview. Starting new session.");
        console.error(err);
        await startNewChat(); // Fallback to new chat on error
      } finally {
        setIsLoading(false);
      }
    };

    loadLatestChat();
    // We only want this to run ONCE on page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]); // Only depends on navigate

  // --- (UNCHANGED) FUNCTION 3 ---
  // handleSend logic is the same, but check for my syntax error fix
  const handleSend = async (messageText) => {
    if (isAnswering || currentQuestionIndex >= questions.length) return;

    setIsAnswering(true);

    const userMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const queryResponse = await api.post("/chat/query", {
        message: messageText,
        sessionId: sessionId,
        questionIndex: currentQuestionIndex,
      });

      // (Make sure you have this fix from earlier)
      const { feedback, score, citations } = queryResponse.data;

      const aiMessage = {
        role: "assistant",
        content: feedback, // Use 'feedback'
        score: score,
        citations: citations,
        questionIndex: currentQuestionIndex,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      const nextQuestionIndex = currentQuestionIndex + 1;
      if (nextQuestionIndex < questions.length) {
        setCurrentQuestionIndex(nextQuestionIndex);
        setMessages((prev) => [
          ...prev,
          {
            role: "system",
            content: `Please answer the next question.`,
          },
        ]);
      } else {
        // all questions answered
        setCurrentQuestionIndex(nextQuestionIndex);
        setMessages((prev) => [
          ...prev,
          {
            role: "system",
            content: "Interview complete! Well done.",
          },
        ]);
      }
    } catch (err) {
      // (Make sure you fixed the 'err)_' typo here)
      toast.error("Failed to get feedback. Please try again.");
      console.error(err);
    } finally {
      setIsAnswering(false);
    }
  };

  // --- (UNCHANGED) RENDER LOGIC ---
  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        <p className="ml-4 text-lg text-gray-600">Loading chat session...</p>
      </div>
    );
  }

  const allQuestionsAnswered = currentQuestionIndex >= questions.length;

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Interview Session
        </h2>
        <button
          onClick={startNewChat}
          disabled={isAnswering} // Disable only when answering
          className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Start New Chat
        </button>
      </div>

      <MessageList messages={messages} onCitationClick={setSelectedCitation} />
      {!allQuestionsAnswered && (
        <MessageInput
          onSend={handleSend}
          isLoading={isAnswering} // We can remove allQuestionsAnswered here
        />
      )}
      <FeedbackModal
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};

export default ChatPage;
