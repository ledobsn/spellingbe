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
    
    const handleSpeechResults = (results) => {
      if (results.length > 0) {
        const spokenText = results[0].toLowerCase().trim();
        const wordLetters = currentWord.text.toLowerCase().split('');
        
        console.log('Spoken text:', spokenText);
        console.log('Word letters:', wordLetters);
        
        // Extract individual letters from spoken text
        // Handle English spelling where users say letters like "A B C" or "a b c"
        const spokenLetters = spokenText.replace(/[^a-z\s]/g, '').split(/\s+/).filter(letter => letter.length > 0);
        
        // If no spaces found, try to split by individual characters
        if (spokenLetters.length === 1 && spokenLetters[0].length > 1) {
          const singleLetters = spokenLetters[0].split('');
          spokenLetters.splice(0, 1, ...singleLetters);
        }
        
        console.log('Processed spoken letters:', spokenLetters);
        
        // Compare each letter position
        const newCorrectLetters = wordLetters.map((letter, index) => {
          return spokenLetters[index] === letter;
        });
        
        console.log('Correct letters:', newCorrectLetters);
        console.log('User spelling:', spokenLetters);
        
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

    AudioService.setupVoiceRecognition(
      handleSpeechResults,
      handleSpeechError
    );

    return () => {
      AudioService.cleanup();
    };
  }, [currentWord]);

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


  const handleStartListening = async () => {
    setIsListening(true);
    setShowResults(false);
    
    // Check if microphone permission is granted
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      alert('Please allow microphone access to use speech recognition. You can enable it in your browser settings.');
      setIsListening(false);
      return;
    }
    
    // For mobile browsers, ensure audio context is activated
    if (window.AudioContext || window.webkitAudioContext) {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
    }
    
    // Start listening for user's spelling (no auto-speak)
    try {
      await AudioService.startListening();
    } catch (error) {
      alert('Speech recognition not supported in your browser or microphone access denied');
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
      setIsPlayingAudio(false);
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
      setIsPlayingAudio(false);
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
    // Only show the letters that the user spoke, not the original word
    const maxLetters = Math.max(userSpelling.length, currentWord.text.length);
    
    return Array.from({ length: maxLetters }, (_, index) => {
      const userLetter = userSpelling[index] || '';
      const isCorrect = showResults ? correctLetters[index] : null;
      
      return (
        <div
          key={index}
          className={`letter-box ${isCorrect === true ? 'correct' : ''} ${isCorrect === false ? 'incorrect' : ''}`}
        >
          <div className="spoken-letter">
            {userLetter ? userLetter.toUpperCase() : '?'}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="container fade-in">
      {/* Top Navigation */}
      <div className="top-nav">
        <button className="btn secondary" onClick={onNavigateBack}>
          🏠 Home
        </button>
        <div className="text-center">
          <div className="title">🎤 Practice Spelling 🎯</div>
          <div className="subtitle">
            Word {currentWordIndex + 1} of {words.length} ✨
          </div>
        </div>
        <button className="btn secondary" onClick={onNavigateToModeA}>
          🖼️ Picture Mode
        </button>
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
        <div className="word-display">
          <div className="word-text" style={{ fontSize: '2rem', color: '#FF6B6B', opacity: 0.8 }}>
            🎧 Listen carefully and spell the word! 🎯
          </div>
        </div>

        <div className="letter-boxes" style={{ minHeight: '120px' }}>
          {showResults && renderLetterBoxes()}
        </div>

        <div className="audio-controls">
          <button
            className={`btn ${isPlayingAudio ? 'secondary' : ''}`}
            onClick={handleSpeakWord}
            disabled={isPlayingAudio}
          >
            {isPlayingAudio ? '🔊 Playing...' : '🔊 Listen Again'}
          </button>

          <button
            className={`btn ${isListening ? 'secondary' : ''}`}
            onClick={isListening ? handleStopListening : handleStartListening}
            disabled={isPlayingAudio}
          >
            {isListening ? '🛑 Stop Recording' : '🎤 Start Spelling'}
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

        {showResults && (
          <div className="results-container">
            <div className="results-title">🎯 Your Spelling Result:</div>
            <div className="results-text">
              {userSpelling.join('').toUpperCase()}
            </div>
            <div className="score-container">
              <div className="score-text">
                Correct: {correctLetters.filter(correct => correct).length} / {currentWord.text.length}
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

      </div>
    </div>
  );
};

export default LearningModeBScreen;
