import React, { useState } from 'react';
import { FileProcessor } from '../services/FileProcessor';

const FileUploadScreen = ({ onWordsUploaded, onNavigateBack, onNavigateToLearning }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedWords, setExtractedWords] = useState([]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    await processFile(file);
    event.target.value = ''; // Reset file input
  };

  const processFile = async (file) => {
    setIsProcessing(true);
    try {
      let result;
      
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv')) {
        result = await FileProcessor.processExcelFile(file);
      } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc') || file.name.endsWith('.txt')) {
        result = await FileProcessor.processWordFile(file);
      } else if (file.type.startsWith('image/')) {
        result = await FileProcessor.processImageFile(file);
      } else {
        throw new Error('Unsupported file type');
      }

      if (result.success && result.words.length > 0) {
        setExtractedWords(result.words);
        onWordsUploaded(result.words);
        
        // Show success message and learning mode options
        const shouldProceed = window.confirm(
          `Success! Found ${result.words.length} words.\n\nChoose your learning mode:\n\nOK = Learn with Pictures\nCancel = Practice Spelling`
        );
        
        if (shouldProceed) {
          onNavigateToLearning('a');
        } else {
          onNavigateToLearning('b');
        }
      } else {
        alert(`Error: ${result.error || 'No words found in the file'}`);
      }
    } catch (error) {
      alert(`Failed to process file: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container fade-in">
      <div className="text-center mb-20">
        <div className="title">📁 Upload Your Words</div>
        <div className="subtitle">Choose a file with English words to learn!</div>
      </div>
      
      <div className="card">
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <div className="file-upload">
            <label htmlFor="excel-upload" className="file-label">
              📊 Excel/CSV File
            </label>
            <input 
              id="excel-upload" 
              type="file" 
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="file-input"
            />
          </div>
          
          <div className="file-upload">
            <label htmlFor="word-upload" className="file-label">
              📄 Word/Text File
            </label>
            <input 
              id="word-upload" 
              type="file" 
              accept=".docx,.doc,.txt"
              onChange={handleFileUpload}
              className="file-input"
            />
          </div>
          
          <div className="file-upload">
            <label htmlFor="image-upload" className="file-label">
              📷 Image File
            </label>
            <input 
              id="image-upload" 
              type="file" 
              accept="image/*"
              onChange={handleFileUpload}
              className="file-input"
            />
          </div>
        </div>
        
        {isProcessing && (
          <div className="text-center mt-20">
            <div className="spinner" style={{ margin: '0 auto' }}></div>
            <div style={{ color: '#8B4513', marginTop: '15px' }}>Processing your file...</div>
          </div>
        )}
        
        {extractedWords.length > 0 && (
          <div className="words-preview">
            <h3 style={{ color: '#8B4513', marginBottom: '15px' }}>
              Found {extractedWords.length} words:
            </h3>
            {extractedWords.slice(0, 10).map((word, index) => (
              <div key={word.id} className="word-item">
                <span className="word-item-text">{word.text}</span>
                <span className="word-item-translation">{word.translation}</span>
              </div>
            ))}
            {extractedWords.length > 10 && (
              <div style={{ textAlign: 'center', marginTop: '10px', color: '#8B4513', opacity: 0.7 }}>
                ... and {extractedWords.length - 10} more
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="card">
        <h3 style={{ color: '#8B4513', marginBottom: '20px' }}>📋 File Format Tips:</h3>
        <div className="features">
          <div className="feature-item">
            <div className="feature-icon">📊</div>
            <div className="feature-text">
              <strong>Excel/CSV:</strong><br/>
              Column A = English words<br/>
              Column B = Vietnamese translations
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📄</div>
            <div className="feature-text">
              <strong>Word/Text:</strong><br/>
              Format as "English word - Vietnamese translation"
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📷</div>
            <div className="feature-text">
              <strong>Image:</strong><br/>
              Clear text with good lighting<br/>
              (OCR feature coming soon)
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center">
        <button className="btn secondary" onClick={onNavigateBack}>
          ← Back to Home
        </button>
      </div>
    </div>
  );
};

export default FileUploadScreen;
