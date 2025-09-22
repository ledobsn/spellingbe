import React, { useState, useEffect } from 'react';
import { AudioService } from '../services/AudioService';
import { FileProcessor } from '../services/FileProcessor';

const LearningModeAScreen = ({ words, onNavigateBack, onNavigateToModeB }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [wordsWithImages, setWordsWithImages] = useState([]);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    AudioService.initialize();
    loadImagesForWords();
  }, []);

  useEffect(() => {
    if (currentWord && autoPlay) {
      // Auto play when word changes
      setTimeout(() => {
        const speakWord = async () => {
          if (!currentWord || isPlayingAudio) return;
          
          setIsPlayingAudio(true);
          try {
            await AudioService.speakText(currentWord.text);
          } catch (error) {
            alert('Failed to play audio');
          } finally {
            setTimeout(() => setIsPlayingAudio(false), 2000);
          }
        };
        speakWord();
      }, 500);
    }
  }, [currentWordIndex, currentWord]);

  // Auto play first word when images are loaded
  useEffect(() => {
    if (wordsWithImages.length > 0 && currentWordIndex === 0 && autoPlay) {
      setTimeout(() => {
        const speakWord = async () => {
          if (!currentWord || isPlayingAudio) return;
          
          setIsPlayingAudio(true);
          try {
            await AudioService.speakText(currentWord.text);
          } catch (error) {
            alert('Failed to play audio');
          } finally {
            setTimeout(() => setIsPlayingAudio(false), 2000);
          }
        };
        speakWord();
      }, 1000);
    }
  }, [wordsWithImages.length]);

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

  const handleSpeakWord = async () => {
    if (!currentWord || isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      await AudioService.speakText(currentWord.text);
    } catch (error) {
      alert('Failed to play audio');
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 2000);
    }
  };

  const handleSpeakTranslation = async () => {
    if (!currentWord || isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      await AudioService.speakText(currentWord.translation);
    } catch (error) {
      alert('Failed to play translation audio');
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 2000);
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
      <div className="text-center mb-20">
        <div className="title">🖼️ Learn with Pictures</div>
        <div className="subtitle">
          Word {currentWordIndex + 1} of {wordsWithImages.length}
        </div>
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
          <button
            className="btn"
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

        <div className="text-center mt-20">
          <button className="btn secondary" onClick={onNavigateToModeB}>
            🎤 Try Spelling Mode
          </button>
          <button className="btn secondary" onClick={onNavigateBack}>
            🏠 Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default LearningModeAScreen;
