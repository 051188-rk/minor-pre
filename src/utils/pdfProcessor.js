import { GoogleGenerativeAI } from '@google/generative-ai';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';

// You must set the worker source for pdf.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

// Initialize Google Generative AI with API key from environment variables

export async function processPdf(file) {
  if (!file) {
    throw new Error("No file provided.");
  }
  const arrayBuffer = await file.arrayBuffer();
  const pdfData = new Uint8Array(arrayBuffer);

  try {
    const pdf = await pdfjsLib.getDocument(pdfData).promise;
    let textContent = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const text = await page.getTextContent();
      textContent += text.items.map(item => item.str).join(' ') + ' ';
    }
    return textContent;
  } catch (err) {
    console.error("Error processing PDF:", err);
    throw new Error("Failed to process PDF.");
  }
}

export async function generateQuiz(pdfText, difficulty = 'medium', numQuestions = 5) {
  if (!pdfText) {
    return { error: "No text extracted from PDF. Cannot generate a quiz." };
  }

  const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
  
  try {
    // Using a more stable model with specific configuration
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
      ]
    });

    const difficultyInstructions = {
      easy: "Create straightforward questions that test basic understanding. Focus on key terms, definitions, and main ideas.",
      medium: "Create questions that require some analysis and application of concepts. Include some questions that require connecting different ideas.",
      hard: "Create challenging questions that require critical thinking, analysis, and synthesis of information. Include scenario-based questions where appropriate."
    };

    const prompt = `Generate a multiple-choice quiz with exactly ${numQuestions} questions in JSON format based on the following text. 
    
    Difficulty Level: ${difficulty}
    ${difficultyInstructions[difficulty] || ''}
    
    Requirements:
    - The JSON should have a 'questions' array where each question has:
      - 'question': The question text
      - 'options': An array of 4 options (A, B, C, D)
      - 'answer': The letter of the correct option (e.g., 'A', 'B', etc.)
      - 'explanation': A brief explanation of why the answer is correct
    - Questions should cover different aspects of the text
    - Options should be plausible and not too obvious
    - Format the response as valid JSON only, without any markdown code blocks
    
    Example format:
    {
      "questions": [
        {
          "question": "What is the capital of France?",
          "options": ["London", "Berlin", "Paris", "Madrid"],
          "answer": "C",
          "explanation": "Paris is the capital of France, known as the 'City of Light' and home to the Eiffel Tower."
        }
      ]
    }
    
    Text from PDF:
    "${pdfText}"`;

    // Add retry logic for rate limits
    const maxRetries = 3;
    let retries = 0;
    let lastError;
    
    while (retries < maxRetries) {
      try {
        console.log(`Attempt ${retries + 1} of ${maxRetries}: Sending request to Gemini API...`);
        
        const result = await model.generateContent({
          contents: [{ 
            role: 'user', 
            parts: [{ text: prompt }] 
          }]
        });
        
        if (!result?.response?.text) {
          throw new Error('Invalid response from Gemini API');
        }
        
        let jsonOutput = result.response.text().trim();
        console.log("Raw API response received:", jsonOutput);
        
        // Try to extract JSON if it's wrapped in markdown code blocks
        const jsonMatch = jsonOutput.match(/```(?:json)?\n([\s\S]*?)\n```/);
        if (jsonMatch?.[1]) {
          jsonOutput = jsonMatch[1].trim();
        }
        
        // Clean up the JSON string
        jsonOutput = jsonOutput
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/```$/i, '')
          .replace(/^\s*[\r\n]+/g, '')
          .replace(/[\r\n]+\s*$/g, '')
          .trim();
          
        if (!jsonOutput) {
          throw new Error('Empty response after processing');
        }
        
        // Parse and validate the response
        const quizData = JSON.parse(jsonOutput);
        
        if (!quizData?.questions || !Array.isArray(quizData.questions)) {
          throw new Error('Invalid response format: missing questions array');
        }
        
        // Validate each question
        const isValid = quizData.questions.every(q => 
          q?.question && 
          Array.isArray(q.options) && 
          q.options.length >= 2 &&
          typeof q.answer === 'string' &&
          q.options.includes(q.answer)
        );
        
        if (!isValid) {
          throw new Error('One or more questions have invalid format');
        }
        
        return quizData;
        
      } catch (error) {
        lastError = error;
        console.error(`Attempt ${retries + 1} failed:`, error);
        
        // If it's a rate limit error, wait before retrying
        if (error.message.includes('429') || error.response?.status === 429) {
          const waitTime = Math.pow(2, retries) * 1000; // Exponential backoff
          console.log(`Rate limited. Waiting ${waitTime}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          retries++;
        } else {
          // For other errors, don't retry
          break;
        }
      }
    }
    
    // If we get here, all retries failed or we encountered a non-retriable error
    const errorMessage = lastError?.message || 'Unknown error occurred';
    let userMessage = 'Failed to generate quiz';
    
    if (errorMessage.includes('429')) {
      userMessage = 'API rate limit exceeded. Please wait a few minutes and try again.';
    } else if (errorMessage.includes('quota')) {
      userMessage = 'API quota exceeded. Please check your billing and quota settings.';
    } else if (errorMessage.includes('JSON')) {
      userMessage = 'Error processing the quiz data. Please try again.';
    }
    
    return {
      error: userMessage,
      details: errorMessage,
      code: lastError?.response?.status || 'API_ERROR'
    };
    
  } catch (error) {
    console.error('Unexpected error in generateQuiz:', error);
    return {
      error: 'An unexpected error occurred',
      details: error.message || 'No error details available',
      code: 'UNEXPECTED_ERROR'
    };
  }
}