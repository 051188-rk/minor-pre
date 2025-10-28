// src/components/QuizGenerator.js

import React, { useState } from 'react';
import Quiz from './Quiz';
import { generateQuiz } from '../utils/pdfProcessor';
import './QuizGenerator.css';

/**
 * This component provides the UI for generating a quiz from a PDF file.
 * It manages the file input, loading state, and displays the generated quiz.
 */
function QuizGenerator() {
  const [pdfFile, setPdfFile] = useState(null);
  const [quizText, setQuizText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [difficulty, setDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(5);

  /**
   * Handles the file selection event.
   * @param {React.ChangeEvent<HTMLInputElement>} event The file input change event.
   */
  const handleFileChange = (event) => {
    setPdfFile(event.target.files[0]);
    setQuizText('');
    setError(null);
  };

  /**
   * Handles the "Generate Quiz" button click.
   * It prevents the form from submitting, sets the loading state, and
   * calls the generateQuiz function from pdfProcessor.js.
   */
  const handleGenerate = async (event) => {
    event.preventDefault();
    if (!pdfFile) {
      setError('Please select a PDF file first.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setQuizText('');

    try {
      const generatedContent = await generateQuiz(pdfFile, difficulty, numQuestions);
      if (generatedContent.error) {
        setError(generatedContent.error);
      } else {
        setQuizText(generatedContent);
      }
    } catch (err) {
      console.error('Failed to generate quiz:', err);
      setError('An error occurred while generating the quiz. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="quiz-generator-container">
      <form onSubmit={handleGenerate} className="upload-form">
        <div className="form-group">
          <label htmlFor="difficulty">Difficulty:</label>
          <select 
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="form-control"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="numQuestions">Number of Questions:</label>
          <input
            type="number"
            id="numQuestions"
            min="1"
            max="20"
            value={numQuestions}
            onChange={(e) => setNumQuestions(Math.min(20, Math.max(1, parseInt(e.target.value) || 5)))}
            className="form-control"
          />
        </div>
        
        <div className="form-group">
          <input 
            type="file" 
            accept="application/pdf" 
            onChange={handleFileChange} 
            disabled={isLoading} 
            className="form-control"
          />
        </div>
        <button type="submit" disabled={isLoading || !pdfFile}>
          {isLoading ? 'Generating...' : 'Generate Quiz'}
        </button>
      </form>
      
      {error && <div className="error-message">{error}</div>}

      {quizText && <Quiz quizText={quizText} />}
    </div>
  );
}

export default QuizGenerator;