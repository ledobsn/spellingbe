import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import HomeScreen from './components/HomeScreen';
import FileUploadScreen from './components/FileUploadScreen';
import LearningModeAScreen from './components/LearningModeAScreen';
import LearningModeBScreen from './components/LearningModeBScreen';
import { AudioService } from './services/AudioService';
import { FileProcessor } from './services/FileProcessor';

function App() {
  const [words, setWords] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Initialize audio service
    AudioService.initialize();
  }, []);

  const handleWordsUploaded = (uploadedWords) => {
    setWords(uploadedWords);
  };

  return (
    <div className="App">
      <Routes>
        <Route 
          path="/" 
          element={
            <HomeScreen 
              onNavigateToUpload={() => navigate('/upload')}
              onNavigateToDemo={async () => {
                const result = await FileProcessor.loadSampleWords();
                if (result.success) {
                  setWords(result.words);
                  navigate('/learning-a');
                } else {
                  alert('Failed to load sample words: ' + result.error);
                }
              }}
            />
          } 
        />
        <Route 
          path="/upload" 
          element={
            <FileUploadScreen 
              onWordsUploaded={handleWordsUploaded}
              onNavigateBack={() => navigate('/')}
              onNavigateToLearning={(mode) => navigate(`/learning-${mode}`)}
            />
          } 
        />
        <Route 
          path="/learning-a" 
          element={
            <LearningModeAScreen 
              words={words}
              onNavigateBack={() => navigate('/')}
              onNavigateToModeB={() => navigate('/learning-b')}
            />
          } 
        />
        <Route 
          path="/learning-b" 
          element={
            <LearningModeBScreen 
              words={words}
              onNavigateBack={() => navigate('/')}
              onNavigateToModeA={() => navigate('/learning-a')}
            />
          } 
        />
      </Routes>
    </div>
  );
}

export default App;
