# 🛡️ SafeNest: Your AI-Powered Child Safety Companion

Welcome to **SafeNest**! This application is an AI-powered safety net for children, designed to provide a secure and enriching digital environment. It offers tools for parents to monitor their child's online activity and for kids to learn and play safely.

This project was bootstrapped with [Firebase Studio](https://firebase.google.com/studio).

## ✨ Features

- **🔒 Secure Authentication**: Separate login and signup flows for parents (email/password) and children (username/password).
- **🔗 Child-Parent Account Linking**: Securely link child accounts to a parent account using a unique, auto-generated PIN.
- **📊 Parental Dashboard**: A central hub for parents to get an overview of their child's digital world, including a list of linked children.
- **👁️ Live Object Detection & Safety Assessment**: A major feature of our AI assistant "Safey," this tool uses the device's camera to identify objects in real-time and tells the child if the object is safe to play with. It's like a curious and protective friend!
- **🤖 AI Voice Assistant**: A friendly AI assistant named "Safey" that can answer questions, tell stories, and help with learning.
- **🧠 AI-Powered Safety Checks**: Utilizes Genkit AI to scan activity logs for suspicious content and provide safety alerts.
- **🕹️ Mind Games & Fun Zone**: Fun and educational games and content to boost a child's skills. Currently, these are placeholders that show a "Coming Soon" notification.

## 🛠️ Tech Stack

This project is built with a modern, robust tech stack:

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Backend Services**: [Firebase](https://firebase.google.com/)
  - **Authentication**: Firebase Authentication
  - **Database**: Firestore
  - **Serverless Functions**: Cloud Functions for Firebase
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) (with Google AI)
- **UI**: [React](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Component Library**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

This is a Next.js project managed in Firebase Studio.

1.  **Explore the Code**: The main application code is located in the `src` directory.
    - The entry point for pages is `src/app/`.
    - Reusable React components are in `src/components/`.
    - AI-powered flows are defined in `src/ai/flows/`.
2.  **Run the App**: The development server is managed by Firebase Studio. You can see your changes live in the preview window.
3.  **Make Changes**: Ask me to make changes! I can modify files, add new features, and fix bugs.
