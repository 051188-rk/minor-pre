// src/App.js

import React from 'react';
import QuizGenerator from './components/QuizGenerator';
import './App.css';

/**
 * The main application component.
 * This component acts as the root of the React application,
 * rendering the primary QuizGenerator component.
 */
function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>PDF-to-Quiz Generator</h1>
      </header>
      <main>
        <QuizGenerator />
      </main>
    </div>
  );
}

export default App;