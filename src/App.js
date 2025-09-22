import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import HomeScreen from './components/HomeScreen';
import FileUploadScreen from './components/FileUploadScreen';
import LearningModeAScreen from './components/LearningModeAScreen';
import LearningModeBScreen from './components/LearningModeBScreen';
import { AudioService } from './services/AudioService';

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
              onNavigateToDemo={() => {
                const sampleWords = [
                  { id: '1', text: 'Apple', translation: 'Quả táo' },
                  { id: '2', text: 'Cat', translation: 'Con mèo' },
                  { id: '3', text: 'Dog', translation: 'Con chó' },
                  { id: '4', text: 'Bird', translation: 'Con chim' },
                  { id: '5', text: 'Fish', translation: 'Con cá' },
                  { id: '6', text: 'Tree', translation: 'Cây' },
                  { id: '7', text: 'Sun', translation: 'Mặt trời' },
                  { id: '8', text: 'Moon', translation: 'Mặt trăng' },
                  { id: '9', text: 'Star', translation: 'Ngôi sao' },
                  { id: '10', text: 'House', translation: 'Ngôi nhà' }
                ];
                setWords(sampleWords);
                navigate('/learning-a');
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
