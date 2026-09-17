# SpellingBe - English Learning App

> ℹ️ **Repository này còn chứa bộ tài liệu hệ thống giao dịch chứng khoán cơ sở & phái sinh (TRS)**
> — xem [`docs/`](docs/) (tài liệu nghiệp vụ, kiến trúc, API, vận hành) và [`legal/`](legal/) (kho văn bản pháp lý).
> Hai phần độc lập với ứng dụng SpellingBe bên dưới và có thể tách thành repository riêng
> (`git subtree split --prefix=docs`).

A web application for elementary students to learn English vocabulary through interactive flashcards and spelling practice.

## 🌟 Features

### 📚 Learning Modes
- **Mode A (Picture Mode)**: Display word with illustration, Vietnamese translation, and audio pronunciation
- **Mode B (Spelling Mode)**: Audio pronunciation with letter-by-letter spelling practice and feedback

### 📁 File Support
- **Excel files** (.xlsx, .xls): Extract words from all sheets and columns
- **Word documents** (.docx): Extract text content
- **Image files** (.jpg, .png): OCR text extraction (placeholder)
- **Text files** (.txt): Direct text processing

### 🎯 Key Features
- **Auto-generated images**: Canvas-based illustrations for each word
- **Vietnamese translations**: Built-in dictionary for common English words
- **Speech recognition**: Real-time spelling evaluation
- **Progress tracking**: Score and accuracy monitoring
- **Responsive design**: Works on desktop, tablet, and mobile

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
cd spellingbe
npm install
```

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📁 Project Structure

```
spellingbe/
├── src/
│   ├── components/          # React components
│   │   ├── HomeScreen.js
│   │   ├── FileUploadScreen.js
│   │   ├── LearningModeAScreen.js
│   │   └── LearningModeBScreen.js
│   ├── services/            # Business logic services
│   │   ├── AudioService.js  # Text-to-speech & speech recognition
│   │   └── FileProcessor.js # File processing & image generation
│   ├── styles/              # CSS styles
│   │   └── global.css
│   ├── utils/               # Utility functions
│   ├── hooks/               # Custom React hooks
│   ├── App.js               # Main application component
│   └── index.js             # Application entry point
├── public/                  # Static assets
│   └── index.html
├── dist/                    # Production build output
├── package.json
├── webpack.config.js
├── netlify.toml
└── README.md
```

## 🎮 How to Use

1. **Upload File**: Choose an Excel, Word, image, or text file containing English words
2. **Choose Mode**:
   - **Picture Mode**: Learn with visual flashcards and audio
   - **Spelling Mode**: Practice spelling with audio guidance
3. **Practice**: Navigate through words, listen to pronunciation, and practice spelling
4. **Track Progress**: Monitor your accuracy and improvement

## 🔧 Technical Details

### Technologies Used
- **React**: Frontend framework
- **Webpack**: Module bundler
- **Web Speech API**: Text-to-speech and speech recognition
- **Canvas API**: Image generation
- **xlsx**: Excel file processing
- **mammoth**: Word document processing
- **tesseract.js**: OCR for images

### Browser Requirements
- Modern browser with Web Speech API support
- HTTPS required for speech recognition
- Microphone access for spelling mode

## 🌐 Deployment

### Netlify (Recommended)
1. Build the project: `npm run build`
2. Deploy the `dist/` folder to Netlify
3. Configure custom domain if needed
4. Enable HTTPS for speech recognition

### Other Platforms
- **Vercel**: Deploy with `npm run build`
- **GitHub Pages**: Static hosting
- **AWS S3**: Static website hosting

## 📝 Sample Files

- `sample_words.txt`: Text file with English words
- `sample_words.csv`: CSV file with multiple words
- `sample_words.xlsx`: Excel file with words across sheets

## 🎯 Learning Objectives

- **Vocabulary Building**: Learn new English words through visual and audio cues
- **Pronunciation Practice**: Improve English pronunciation with native-like TTS
- **Spelling Skills**: Develop accurate spelling through interactive practice
- **Progress Tracking**: Monitor learning progress and identify areas for improvement

## 🔮 Future Enhancements

- [ ] Multiple language support
- [ ] Advanced OCR for handwritten text
- [ ] Gamification elements (badges, levels)
- [ ] Offline mode support
- [ ] Teacher dashboard for classroom management
- [ ] Advanced analytics and reporting

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For support or questions, please open an issue on GitHub.

---

**SpellingBe** - Making English learning fun and interactive! 🎉