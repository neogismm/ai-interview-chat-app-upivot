// src/pages/LandingPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Briefcase, Sparkles } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-white">
        <div className="container mx-auto max-w-7xl px-4 py-24 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Ace Your Next Interview with AI
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            Get instant, personalized feedback on your interview answers. Our
            AI analyzes your resume and the job description to give you targeted advice.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              to="/signup"
              className="rounded-md bg-blue-600 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Get Started Now
            </Link>
            <Link
              to="/login"
              className="text-base font-semibold leading-6 text-gray-900"
            >
              Log In <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* "How It Works" Section */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              A simple 3-step process to get you interview-ready.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-gray-900">
                1. Upload Your Resume
              </h3>
              <p className="mt-2 text-base text-gray-600">
                Provide your most up-to-date resume in PDF format so the AI
                knows your skills and experience.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Briefcase className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-gray-900">
                2. Add the Job Description
              </h3>
              <p className="mt-2 text-base text-gray-600">
                Upload the PDF of the job you're applying for. The AI will
                use this to generate relevant questions.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Sparkles className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-gray-900">
                3. Start the Interview
              </h3>
              <p className="mt-2 text-base text-gray-600">
                Answer AI-generated questions and get an instant score and
                feedback with citations from your resume.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="bg-white">
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <p className="text-center text-sm text-gray-500">
            © 2025 AI-Prep. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;