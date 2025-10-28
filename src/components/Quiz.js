// src/components/Quiz.js

import React from 'react';
import './Quiz.css';

/**
 * A utility function to parse the raw quiz text.
 * This function assumes a specific format (e.g., Q1., A., B., C., D.)
 * and structures the text into a more usable format for rendering.
 * @param {string} rawText The raw text returned by the API.
 * @returns {Array<Object>} An array of question objects.
 */
const parseQuizText = (rawText) => {
  if (!rawText) return;

  // This simple regex splits the text into question blocks based on a "Q" followed by a number.
  const questions = rawText.split(/(?=Q\d+\.)/).filter(q => q.trim()!== '');

  return questions.map((questionBlock, index) => {
    const lines = questionBlock.trim().split('\n').filter(line => line.trim()!== '');
    const questionText = lines.length > 0? lines : `Question ${index + 1}`;
    const options = lines.slice(1);
    
    return {
      id: index,
      question: questionText,
      options: options
    };
  });
};

/**
 * This component is responsible for rendering the generated quiz.
 * @param {object} props The component props.
 * @param {string} props.quizText The raw text content of the quiz.
 */
function Quiz({ quizText }) {
  const quiz = parseQuizText(quizText);

  if (!quiz || quiz.length === 0) {
    return <div className="quiz-container">No quiz content to display.</div>;
  }

  return (
    <div className="quiz-container">
      <h2>Generated Quiz</h2>
      {quiz.map((item) => (
        <div key={item.id} className="question-block">
          <p className="question">{item.question}</p>
          <ul className="options-list">
            {item.options.map((option, idx) => (
              <li key={idx} className="option">{option}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default Quiz;