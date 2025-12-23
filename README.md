# Restaurant Chatbot MVP

A Next.js application featuring an AI-powered restaurant chatbot and an admin dashboard.

## Features
- **AI Chatbot**: Intelligent order taking and menu assistance using Google Gemini.
- **Admin Dashboard**: Real-time sales tracking and order management.
- **Mock Database**: JSON-based persistence for menu and orders.
- **Premium UI**: Modern, responsive design using Tailwind CSS.

## Getting Started

1. **Prerequisites**: Node.js installed.
2. **Setup**:
   ```bash
   npm install
   ```
3. **Environment**:
   Create a `.env.local` file in the root directory and add your Google Gemini API Key:
   ```
   GOOGLE_API_KEY=your_api_key_here
   ```
4. **Run**:
   ```bash
   npm run dev
   ```
   open [http://localhost:3000](http://localhost:3000)

## Project Structure
- `src/app/api`: Backend API routes for Chat and Orders.
- `src/lib/db.ts`: Database adapter.
- `src/components`: UI components.
