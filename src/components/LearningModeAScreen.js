import React, { useState, useEffect } from 'react';
import { AudioService } from '../services/AudioService';
import { FileProcessor } from '../services/FileProcessor';

const LearningModeAScreen = ({ words, onNavigateBack, onNavigateToModeB }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [wordsWithImages, setWordsWithImages] = useState([]);
  const [autoPlay, setAutoPlay] = useState(true);
  const [audioContextActivated, setAudioContextActivated] = useState(false);

  useEffect(() => {
    AudioService.initialize();
    loadImagesForWords();
    
    // Initialize audio context for mobile
    const initializeAudio = async () => {
      try {
        if (window.AudioContext || window.webkitAudioContext) {
          const audioContext = new (window.AudioContext || window.webkitAudioContext)();
          if (audioContext.state === 'suspended') {
            // Audio context is suspended, will be activated on user interaction
            setAudioContextActivated(false);
          } else {
            setAudioContextActivated(true);
          }
        } else {
          setAudioContextActivated(true);
        }
      } catch (error) {
        console.error('Audio initialization failed:', error);
        setAudioContextActivated(true); // Assume it works
      }
    };
    
    initializeAudio();
  }, []);

  useEffect(() => {
    if (currentWord && autoPlay && audioContextActivated) {
      // Auto play when word changes (only if audio context is activated)
      setTimeout(() => {
        const speakWord = async () => {
          if (!currentWord || isPlayingAudio) return;
          
          setIsPlayingAudio(true);
          try {
            await activateAudioContext();
            
            await new Promise((resolve, reject) => {
              const utterance = new SpeechSynthesisUtterance(currentWord.text);
              
              utterance.onend = () => {
                setIsPlayingAudio(false);
                resolve();
              };
              
              utterance.onerror = (error) => {
                console.error('Speech synthesis error:', error);
                setIsPlayingAudio(false);
                reject(error);
              };
              
              speechSynthesis.speak(utterance);
            });
          } catch (error) {
            console.error('Audio error:', error);
            setIsPlayingAudio(false);
            alert('Failed to play audio. Please try clicking "Listen Again" button.');
          }
        };
        speakWord();
      }, 500);
    }
  }, [currentWordIndex, currentWord, audioContextActivated]);

  // Auto play first word when images are loaded
  useEffect(() => {
    if (wordsWithImages.length > 0 && currentWordIndex === 0 && autoPlay && audioContextActivated) {
      setTimeout(() => {
        const speakWord = async () => {
          if (!currentWord || isPlayingAudio) return;
          
          setIsPlayingAudio(true);
          try {
            await activateAudioContext();
            
            await new Promise((resolve, reject) => {
              const utterance = new SpeechSynthesisUtterance(currentWord.text);
              
              utterance.onend = () => {
                setIsPlayingAudio(false);
                resolve();
              };
              
              utterance.onerror = (error) => {
                console.error('Speech synthesis error:', error);
                setIsPlayingAudio(false);
                reject(error);
              };
              
              speechSynthesis.speak(utterance);
            });
          } catch (error) {
            console.error('Audio error:', error);
            setIsPlayingAudio(false);
            alert('Failed to play audio. Please try clicking "Listen Again" button.');
          }
        };
        speakWord();
      }, 1000);
    }
  }, [wordsWithImages.length, audioContextActivated]);

  const loadImagesForWords = async () => {
    const wordsWithImageUrls = await Promise.all(
      words.map(async (word) => {
        const imageUrl = await FileProcessor.getImageForWord(word.text);
        return { ...word, imageUrl };
      })
    );
    setWordsWithImages(wordsWithImageUrls);
  };

  const currentWord = wordsWithImages[currentWordIndex];

  const activateAudioContext = async () => {
    try {
      if (window.AudioContext || window.webkitAudioContext) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
          if (audioContext.state === 'running') {
            setAudioContextActivated(true);
            return true;
          }
        } else {
          setAudioContextActivated(true);
          return true;
        }
      }
      setAudioContextActivated(true);
      return true;
    } catch (error) {
      console.error('Audio context activation error:', error);
      setAudioContextActivated(true); // Assume it works
      return true;
    }
  };

  const handleSpeakWord = async () => {
    if (!currentWord || isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      // For mobile browsers, ensure audio context is activated
      await activateAudioContext();
      
      // Use a promise-based approach to ensure proper cleanup
      await new Promise((resolve, reject) => {
        const utterance = new SpeechSynthesisUtterance(currentWord.text);
        
        utterance.onend = () => {
          setIsPlayingAudio(false);
          resolve();
        };
        
        utterance.onerror = (error) => {
          console.error('Speech synthesis error:', error);
          setIsPlayingAudio(false);
          reject(error);
        };
        
        speechSynthesis.speak(utterance);
      });
    } catch (error) {
      console.error('Audio error:', error);
      setIsPlayingAudio(false);
      alert('Failed to play audio. Please try again.');
    }
  };

  const handleSpeakTranslation = async () => {
    if (!currentWord || isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      await activateAudioContext();
      
      await new Promise((resolve, reject) => {
        const utterance = new SpeechSynthesisUtterance(currentWord.translation);
        
        utterance.onend = () => {
          setIsPlayingAudio(false);
          resolve();
        };
        
        utterance.onerror = (error) => {
          console.error('Speech synthesis error:', error);
          setIsPlayingAudio(false);
          reject(error);
        };
        
        speechSynthesis.speak(utterance);
      });
    } catch (error) {
      console.error('Translation audio error:', error);
      setIsPlayingAudio(false);
      alert('Failed to play translation audio');
    }
  };

  const handleNextWord = () => {
    if (currentWordIndex < wordsWithImages.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
    } else {
      const shouldSwitchMode = window.confirm(
        'Congratulations! 🎉\n\nYou have finished learning all words!\n\nWould you like to try Spelling Mode?'
      );
      if (shouldSwitchMode) {
        onNavigateToModeB();
      } else {
        onNavigateBack();
      }
    }
  };

  const handlePreviousWord = () => {
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1);
    }
  };

  if (wordsWithImages.length === 0) {
    return (
      <div className="container">
        <div className="text-center">
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <div style={{ color: '#8B4513', marginTop: '20px' }}>Loading images...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      {/* Top Navigation */}
      <div className="top-nav">
        <button className="btn secondary" onClick={onNavigateBack}>
          🏠 Home
        </button>
        <div className="text-center">
          <div className="title">🖼️ Learn with Pictures 🎨</div>
          <div className="subtitle">
            Word {currentWordIndex + 1} of {wordsWithImages.length} ✨
          </div>
        </div>
        <button className="btn secondary" onClick={onNavigateToModeB}>
          🎤 Spelling Mode
        </button>
      </div>

      <div className="progress-container">
        <div className="progress-text">
          Progress: {currentWordIndex + 1} / {wordsWithImages.length}
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentWordIndex + 1) / wordsWithImages.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="card">
        <div className="word-display">
          <div className="word-text">{currentWord?.text}</div>
          <div className="translation-text">{currentWord?.translation}</div>
          <div className="english-definition">{currentWord?.englishDefinition}</div>
        </div>

        <div className="image-placeholder">
          {currentWord?.imageUrl ? (
            <img 
              src={currentWord.imageUrl} 
              alt={currentWord.text}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                borderRadius: '15px'
              }}
              onLoadStart={() => setIsLoadingImage(true)}
              onLoadEnd={() => setIsLoadingImage(false)}
            />
          ) : (
            <div>🖼️ Image for "{currentWord?.text}"</div>
          )}
          {isLoadingImage && (
            <div style={{ 
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)',
              color: '#8B4513'
            }}>
              <div className="spinner"></div>
            </div>
          )}
        </div>

        <div className="audio-controls">
          {!audioContextActivated && (
            <button
              className="btn"
              onClick={activateAudioContext}
              style={{ background: 'linear-gradient(45deg, #FFA500, #FFB347)' }}
            >
              🔊 Enable Audio
            </button>
          )}
          <button
            className={`btn ${isPlayingAudio ? 'secondary' : ''}`}
            onClick={handleSpeakWord}
            disabled={isPlayingAudio}
          >
            {isPlayingAudio ? '🔊 Playing...' : '🔊 Listen Again'}
          </button>
        </div>

        <div className="nav-controls">
          <button
            className="btn secondary"
            onClick={handlePreviousWord}
            disabled={currentWordIndex === 0}
          >
            ← Previous
          </button>

          <button className="btn" onClick={handleNextWord}>
            Next →
          </button>
        </div>

      </div>
    </div>
  );
};

export default LearningModeAScreen;
