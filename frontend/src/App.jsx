// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Import our page components
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import UploadPage from './pages/UploadPage';
import ChatPage from './pages/ChatPage';

import { Toaster } from 'react-hot-toast'; // Import Toaster

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} /> {/* Add this line */}
      <div className="flex h-screen w-full flex-col bg-gray-50">
        <Navbar />
        <main className="grow overflow-y-auto">
          <Routes>
            {/* ... (all your routes) ... */}
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/chat" element={<ChatPage />} />
            </Route>
            
            {/* 404 Not Found Route */}
            <Route path="*" element={<h1 className="p-8 text-center text-3xl">404: Page Not Found</h1>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;