# NoContact Guardian

A mental health application designed to help users recover from breakups. Built with Next.js and Tauri for cross-platform support.

![NoContact Guardian](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![Tauri](https://img.shields.io/badge/Tauri-2.0-blue?style=flat-square&logo=tauri)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## ✨ Features

- 🛡️ **No-Contact Counter** - Real-time display of no-contact days
- 💔 **Fantasy Crusher** - AI-powered reality checker to break illusions
- 🚨 **Emergency Mode** - Full-screen red alert with 30-minute lock
- 📔 **Emotion Diary** - Record emotions with AI analysis
- 🏆 **Achievement System** - Milestone rewards and unlockables
- 📊 **Weekly Report** - AI-generated weekly summaries
- 🔊 **Voice Broadcast** - TTS voice reminders
- 🖼️ **Image Generation** - AI-generated motivational images

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MySQL database (or use SQLite for local development)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/no-contact-guardian.git
cd no-contact-guardian
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up the database**
```bash
npx prisma generate
npx prisma db push
```

5. **Run the development server**
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 🏗️ Project Structure

```
no-contact-guardian/
├── src/                    # Frontend source code
│   ├── app/               # Next.js App Router pages
│   │   ├── api/           # API routes
│   │   ├── dashboard/     # Dashboard pages
│   │   └── ...
│   ├── components/        # React components
│   ├── lib/              # Utility functions
│   └── styles/           # Global styles
├── desktop/              # Tauri desktop application
├── prisma/              # Database schema
├── public/              # Static assets
└── ...
```

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe code
- **Tailwind CSS** - Utility-first CSS
- **Ant Design** - UI component library
- **Framer Motion** - Animations
- **Zustand** - State management

### Backend
- **Next.js API Routes** - Serverless API
- **Prisma** - Database ORM
- **MySQL** - Primary database

### AI Integration
- **LLM** - Language model for chat and analysis
- **TTS** - Text-to-speech for voice reminders
- **Image Generation** - AI image generation

### Desktop App
- **Tauri 2.0** - Desktop application framework
- **Rust** - System programming

## 📦 Deployment

### Vercel (Recommended for Web)

1. Push to GitHub
2. Import repository in Vercel
3. Configure environment variables
4. Deploy!

### Docker

```bash
docker build -t nocontact-guardian .
docker run -p 3000:3000 nocontact-guardian
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL connection string | Yes |
| `LLM_API_KEY` | API key for LLM service | Yes |
| `LLM_BASE_URL` | Base URL for LLM API | Yes |
| `LLM_MODEL` | LLM model name | Yes |
| `TTS_API_KEY` | API key for TTS service | Optional |
| `TTS_BASE_URL` | Base URL for TTS API | Optional |
| `IMAGE_API_KEY` | API key for image generation | Optional |
| `NEXT_PUBLIC_APP_URL` | Application URL | Yes |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tauri](https://tauri.app/)
- [Prisma](https://www.prisma.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- All the amazing open-source projects used in this application

## 📞 Contact

- **GitHub Issues** - For bug reports and feature requests
- **Discussions** - For questions and general discussion

---

Made with ❤️ for mental health awareness
