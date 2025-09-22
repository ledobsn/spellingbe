import React, { useState, useEffect } from 'react';
import { AudioService } from '../services/AudioService';

const LearningModeBScreen = ({ words, onNavigateBack, onNavigateToModeA }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [userSpelling, setUserSpelling] = useState([]);
  const [correctLetters, setCorrectLetters] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [totalLetters, setTotalLetters] = useState(0);

  const currentWord = words[currentWordIndex];

  useEffect(() => {
    AudioService.initialize();
    AudioService.setupVoiceRecognition(
      handleSpeechResults,
      handleSpeechError
    );

    return () => {
      AudioService.cleanup();
    };
  }, []);

  useEffect(() => {
    if (currentWord) {
      resetSpellingState();
      // Auto play word when it changes
      if (autoPlay) {
        setTimeout(() => {
          handleSpeakWord();
          setHasPlayed(true);
        }, 500);
      }
    }
  }, [currentWordIndex, currentWord]);

  const resetSpellingState = () => {
    setUserSpelling([]);
    setCorrectLetters(new Array(currentWord.text.length).fill(false));
    setShowResults(false);
    setAttempts(0);
    setHasPlayed(false);
  };

  const handleSpeechResults = (results) => {
    if (results.length > 0) {
      const spokenText = results[0].toLowerCase().trim();
      const wordLetters = currentWord.text.toLowerCase().split('');
      
      // Extract individual letters from spoken text (handle spaces and special characters)
      // For English spelling, we expect users to say letters like "A, B, C" or "a, b, c"
      const spokenLetters = spokenText.replace(/[^a-z]/g, '').split('');
      
      // Compare each letter position
      const newCorrectLetters = wordLetters.map((letter, index) => {
        return spokenLetters[index] === letter;
      });
      
      setCorrectLetters(newCorrectLetters);
      setUserSpelling(spokenLetters);
      setShowResults(true);
      setAttempts(prev => prev + 1);
      
      // Update total score
      const currentCorrect = newCorrectLetters.filter(correct => correct).length;
      setTotalScore(prev => prev + currentCorrect);
      setTotalLetters(prev => prev + currentWord.text.length);
      
      // Play feedback sound
      const allCorrect = newCorrectLetters.every(correct => correct);
      if (allCorrect) {
        AudioService.playSuccessSound();
      } else {
        AudioService.playErrorSound();
      }
    }
    setIsListening(false);
  };

  const handleSpeechError = (error) => {
    console.error('Speech recognition error:', error);
    setIsListening(false);
    alert('Failed to recognize speech. Please try again.');
  };

  const handleStartListening = async () => {
    setIsListening(true);
    setShowResults(false);
    
    // First, speak the word letter by letter to guide the user
    try {
      await AudioService.speakLetterByLetter(currentWord.text);
    } catch (error) {
      console.log('Could not speak letters, continuing with recording...');
    }
    
    // Then start listening for user's spelling
    try {
      await AudioService.startListening();
    } catch (error) {
      alert('Speech recognition not supported in your browser');
      setIsListening(false);
    }
  };

  const handleStopListening = async () => {
    await AudioService.stopListening();
    setIsListening(false);
  };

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

  const handleSpeakLetterByLetter = async () => {
    if (!currentWord || isPlayingAudio) return;
    
    setIsPlayingAudio(true);
    try {
      await AudioService.speakLetterByLetter(currentWord.text);
    } catch (error) {
      alert('Failed to play letter-by-letter audio');
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 3000);
    }
  };

  const handleNextWord = () => {
    if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
    } else {
      const totalCorrect = correctLetters.filter(correct => correct).length;
      const totalLetters = words.reduce((sum, word) => sum + word.text.length, 0);
      const accuracy = Math.round((totalCorrect / totalLetters) * 100);
      
      const shouldSwitchMode = window.confirm(
        `Great Job! 🎉\n\nYou completed all words!\nAccuracy: ${accuracy}%\n\nWould you like to try Picture Mode?`
      );
      
      if (shouldSwitchMode) {
        onNavigateToModeA();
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

  const renderLetterBoxes = () => {
    return currentWord.text.split('').map((letter, index) => {
      const isCorrect = showResults ? correctLetters[index] : null;
      const userLetter = showResults && userSpelling[index] ? userSpelling[index] : '';
      
      return (
        <div
          key={index}
          className={`letter-box ${isCorrect === true ? 'correct' : ''} ${isCorrect === false ? 'incorrect' : ''}`}
        >
          <div className="original-letter">{letter.toUpperCase()}</div>
          {showResults && (
            <div className="spoken-letter">
              {userLetter ? userLetter.toUpperCase() : '?'}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="container fade-in">
      <div className="text-center mb-20">
        <div className="title">🎤 Practice Spelling</div>
        <div className="subtitle">
          Word {currentWordIndex + 1} of {words.length}
        </div>
      </div>

      <div className="progress-container">
        <div className="progress-text">
          Progress: {currentWordIndex + 1} / {words.length}
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentWordIndex + 1) / words.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="card">
        {!showResults && (
          <div className="word-display">
            <div className="word-text" style={{ fontSize: '2rem', color: '#8B4513', opacity: 0.7 }}>
              Listen carefully and spell the word!
            </div>
            <div className="translation-text">{currentWord?.translation}</div>
          </div>
        )}

        {showResults && (
          <div className="letter-boxes">
            {renderLetterBoxes()}
          </div>
        )}

        <div className="audio-controls">
          <button
            className="btn"
            onClick={handleSpeakWord}
            disabled={isPlayingAudio}
          >
            {isPlayingAudio ? '🔊 Playing...' : '🔊 Listen Again'}
          </button>

          <button
            className="btn secondary"
            onClick={handleSpeakLetterByLetter}
            disabled={isPlayingAudio}
          >
            {isPlayingAudio ? '🔤 Playing...' : '🔤 Spell Letter by Letter'}
          </button>
        </div>

        {hasPlayed && !showResults && (
          <div className="text-center mt-20">
            <button
              className={`btn ${isListening ? 'secondary' : ''}`}
              onClick={isListening ? handleStopListening : handleStartListening}
              disabled={isPlayingAudio}
            >
              {isListening ? '🛑 Stop Recording' : '🎤 Start Spelling'}
            </button>
          </div>
        )}

        {showResults && (
          <div className="results-container">
            <div className="results-title">Your Spelling:</div>
            <div className="results-text">
              {userSpelling.join('').toUpperCase()}
            </div>
            <div className="score-container">
              <div className="score-text">
                Current: {correctLetters.filter(correct => correct).length} / {currentWord.text.length}
              </div>
              <div className="score-percentage">
                {Math.round((correctLetters.filter(correct => correct).length / currentWord.text.length) * 100)}%
              </div>
            </div>
            <div className="total-score-container">
              <div className="total-score-text">
                Total Score: {totalScore} / {totalLetters}
              </div>
              <div className="total-score-percentage">
                {totalLetters > 0 ? Math.round((totalScore / totalLetters) * 100) : 0}%
              </div>
            </div>
            <div className="attempts-text">
              Attempts: {attempts}
            </div>
          </div>
        )}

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
          <button className="btn secondary" onClick={onNavigateToModeA}>
            🖼️ Try Picture Mode
          </button>
          <button className="btn secondary" onClick={onNavigateBack}>
            🏠 Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default LearningModeBScreen;
