// Web-compatible audio service using Web APIs
export class AudioService {
  static voices = [];
  static preferredVoice = null;

  static async initialize() {
    // Load available voices
    this.loadVoices();
    
    // Wait for voices to load if needed
    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        this.loadVoices();
      };
    }
    
    return Promise.resolve();
  }

  static loadVoices() {
    if (window.speechSynthesis) {
      this.voices = window.speechSynthesis.getVoices();
      
      // Prefer Juniper voice (ChatGPT-like voice) or high-quality English voices
      this.preferredVoice = this.voices.find(voice => 
        voice.name.toLowerCase().includes('juniper')
      ) || this.voices.find(voice => 
        voice.lang.startsWith('en') && 
        (voice.name.includes('Google') || 
         voice.name.includes('Microsoft') || 
         voice.name.includes('Alex') ||
         voice.name.includes('Samantha') ||
         voice.name.includes('Daniel') ||
         voice.name.includes('Karen') ||
         voice.name.includes('Moira') ||
         voice.name.includes('Tessa') ||
         voice.name.includes('Victoria') ||
         voice.name.includes('Fiona') ||
         voice.name.includes('Serena') ||
         voice.name.includes('Zira') ||
         voice.name.includes('Hazel') ||
         voice.name.includes('Susan') ||
         voice.name.includes('Tom') ||
         voice.name.includes('Veena'))
      ) || this.voices.find(voice => voice.lang.startsWith('en')) || this.voices[0];
    }
  }

  static async speakText(text) {
    return new Promise((resolve, reject) => {
      try {
        if (!('speechSynthesis' in window)) {
          reject(new Error('Speech synthesis not supported'));
          return;
        }

        // For mobile browsers, ensure audio context is activated
        if (window.AudioContext || window.webkitAudioContext) {
          const audioContext = new (window.AudioContext || window.webkitAudioContext)();
          if (audioContext.state === 'suspended') {
            audioContext.resume().catch(console.error);
          }
        }

        // Ensure voices are loaded
        this.loadVoices();

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Use the best available voice (similar to modern AI voices)
        if (this.preferredVoice) {
          utterance.voice = this.preferredVoice;
        }
        
        // Optimize speech parameters for clarity and naturalness (like ChatGPT)
        utterance.rate = 0.8; // Natural speaking speed
        utterance.pitch = 1.0; // Natural pitch
        utterance.volume = 1.0; // Full volume
        utterance.lang = 'en-US';
        
        utterance.onend = () => resolve();
        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event);
          reject(new Error('Speech synthesis failed'));
        };
        
        // Stop any current speech before starting new one
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        console.error('TTS error:', error);
        reject(error);
      }
    });
  }

  static async speakLetterByLetter(text) {
    try {
      const letters = text.split('');
      for (let i = 0; i < letters.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 800)); // Wait between letters
        await this.speakText(letters[i]);
      }
    } catch (error) {
      console.error('TTS letter-by-letter error:', error);
    }
  }

  static async startListening() {
    return new Promise((resolve, reject) => {
      try {
        if (!this.recognition) {
          reject(new Error('Speech recognition not initialized'));
          return;
        }

        this.recognition.start();
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  static async stopListening() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  static setupVoiceRecognition(onResults, onError) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (event) => {
      const results = Array.from(event.results).map(result => result[0].transcript);
      console.log('Speech recognition results:', results);
      onResults(results);
    };

    this.recognition.onerror = (error) => {
      console.error('Speech recognition error:', error);
      if (error.error === 'not-allowed') {
        onError(new Error('Microphone permission denied. Please allow microphone access.'));
      } else if (error.error === 'no-speech') {
        onError(new Error('No speech detected. Please try again.'));
      } else {
        onError(error);
      }
    };
    
    this.recognition.onend = () => {
      console.log('Speech recognition ended');
    };

    this.recognition.onstart = () => {
      console.log('Speech recognition started');
    };
  }

  static cleanup() {
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
  }

  static playSuccessSound() {
    // Create a simple success sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.error('Error playing success sound:', error);
    }
  }

  static playErrorSound() {
    // Create a simple error sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.error('Error playing error sound:', error);
    }
  }
}
