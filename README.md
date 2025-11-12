# 🤖 AI Interview Prep App

An AI-powered mock interview application that uses Retrieval-Augmented Generation (RAG) to provide personalized feedback on your interview answers based on your resume and a specific job description.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

---

This application is designed to help job seekers practice for interviews by simulating a real-world scenario. Instead of generic questions, it uses a job description (JD) to generate relevant questions and your resume to evaluate your answers, providing a score, constructive feedback, and direct citations.

## ✨ Key Features

- **AI-Generated Questions:** Upload a job description, and the AI generates 3 unique interview questions (behavioral, technical, and situational) tailored to that role.
- **Personalized RAG Feedback:** Receive a score (1-10) and constructive feedback on your answers.
- **Resume Citations:** See _exactly_ which parts of your resume the AI used to evaluate your answer, helping you understand your strengths and weaknesses.
- **Secure Authentication:** Standard email/password authentication using JWT and `bcryptjs`.
- **Persistent Chat:** Your interview session is saved. You can log out, log back in, and continue where you left off.
- **File Management:** Securely upload, store (via Cloudinary), and delete your resume and job description PDFs.

## 🚀 How It Works (User Flow)

1.  **Sign Up:** Create a secure account with your email and password.
2.  **Upload Docs:** Go to the "Upload" page and provide two files: your resume PDF and the job description PDF.
3.  **Start Interview:** Navigate to the "Chat" page. The app will automatically check for your documents and start a new interview session, generating three questions.
4.  **Answer:** Type your answer to the first question and submit.
5.  **Get Feedback:** The AI analyzes your answer _in the context of your resume_ and provides a score, detailed feedback, and the specific excerpts from your resume it used for its evaluation.

## 💻 Technology Stack

This project is a full-stack monorepo with a separate frontend and backend.

| Area           | Technology        | Purpose                                       |
| :------------- | :---------------- | :-------------------------------------------- |
| **Frontend**   | React 18 (Vite)   | UI Framework                                  |
|                | Tailwind CSS      | Styling                                       |
|                | React Router v6   | Page Navigation                               |
|                | Context API       | Global State (Authentication)                 |
|                | Axios             | HTTP Requests                                 |
|                | `react-dropzone`  | File Uploads                                  |
|                | `react-hot-toast` | User Notifications                            |
| **Backend**    | Node.js (ESM)     | Runtime                                       |
|                | Express.js        | API Server                                    |
|                | MongoDB           | Database (via Mongoose ODM)                   |
|                | Cloudinary        | PDF File Storage                              |
|                | JWT + `bcryptjs`  | Authentication                                |
|                | OpenAI API        | LLM (`gpt-4o-mini`, `text-embedding-3-small`) |
|                | `pdf-parse`       | Extracting text from PDFs                     |
| **Deployment** | Vercel            | Frontend Hosting                              |
|                | Vercel            | Backend Hosting                               |
|                | MongoDB Atlas     | Database Hosting                              |

---

## 🛠️ Technical Deep Dive: The RAG Pipeline

The core of this application is its RAG (Retrieval-Augmented Generation) pipeline, which occurs in two phases.

### 1. Ingestion (Document Upload)

When a user uploads a PDF:

1.  **Extract Text:** The file is received in memory, and `pdf-parse` extracts all text.
2.  **Chunk Text:** The text is split into ~400-word chunks, respecting paragraph boundaries.
3.  **Generate Embeddings:** The array of text chunks is sent to OpenAI's `text-embedding-3-small` API to create vector embeddings for each chunk.
4.  **Store:** The original PDF is uploaded to Cloudinary, and the document reference (including all text chunks and their embeddings) is saved in MongoDB.

### 2. Retrieval & Generation (Answering a Question)

When a user submits an answer to a question:

1.  **Embed Query:** The user's _answer_ is embedded using `text-embedding-3-small`.
2.  **Retrieve:** The backend calculates the [cosine similarity](https://github.com/user/repo/blob/main/backend/src/utils/similarity.js) between the user's answer-embedding and all the resume/JD chunk-embeddings stored in MongoDB.
3.  **Find Similar:** It finds the `top-K` (e.g., top 2 resume chunks, top 1 JD chunk) most similar chunks.
4.  **Augment:** A complex prompt is built for `gpt-4o-mini`, "augmenting" it with the retrieved chunks.
5.  **Generate:** The LLM receives this prompt and generates a score and feedback _based only on the provided context_.
6.  **Cite:** The final response is sent to the frontend, including the resume chunks used for the evaluation.

---

## 🚀 Getting Started (Local Development)

To run this project locally, you will need to set up both the backend and frontend.

### 1. Backend Setup

```bash
# 1. Clone the repository
git clone [https://github.com/your-username/ai-interview-chat-app.git](https://github.com/your-username/ai-interview-chat-app.git)
cd ai-interview-chat-app/backend

# 2. Install dependencies
npm install

# 3. Create your .env file
# (Copy the contents from .env.example or the section below)
touch .env

# 4. Run the development server
npm run dev
```

### 2. Frontend

```bash
VITE_API_URL=http://localhost:4000/api
```

### 🌐 API Endpoints

#### Authentication

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me` (Protected)

#### Documents (Protected)

- `POST /api/documents/upload`
- `GET /api/documents/list`
- `GET /api/documents/check`
- `DELETE /api/documents/:id`

#### Chat (Protected)

- `POST /api/chat/start`
- `POST /api/chat/query`
- `GET /api/chat/sessions`
- `GET /api/chat/:sessionId`

</details>
