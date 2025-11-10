import { Link } from "react-router-dom";

export default function HeroSection() {
  return (
    <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto text-center">
        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
          Ace Your Next Interview with AI
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Upload your resume and job description to start a personalized mock
          interview. Practice with real interview questions and get instant
          feedback powered by advanced AI.
        </p>

        {/* CTA Button */}
        <Link
          to="/signup"
          className="inline-block px-8 sm:px-10 py-4 rounded-lg font-semibold text-white text-lg transition-all duration-200 hover:opacity-90 transform hover:scale-105"
          style={{ backgroundColor: "#FF9900" }}
        >
          Get Started
        </Link>
      </div>
    </section>
  );
}
