import { render, screen } from '@testing-library/react';
import App from './App';

describe('App Component', () => {
  test('renders PDF Quiz Generator heading', () => {
    render(<App />);
    const headingElement = screen.getByText(/PDF Quiz Generator/i);
    expect(headingElement).toBeInTheDocument();
  });

  test('renders file upload input', () => {
    render(<App />);
    const fileInput = screen.getByLabelText(/Upload PDF/i);
    expect(fileInput).toBeInTheDocument();
    expect(fileInput).toHaveAttribute('type', 'file');
    expect(fileInput).toHaveAttribute('accept', '.pdf');
  });

  test('renders number of questions input', () => {
    render(<App />);
    const numQuestionsInput = screen.getByLabelText(/Number of Questions/i);
    expect(numQuestionsInput).toBeInTheDocument();
    expect(numQuestionsInput).toHaveAttribute('type', 'number');
    expect(numQuestionsInput).toHaveValue(5);
  });

  test('renders difficulty select', () => {
    render(<App />);
    const difficultySelect = screen.getByLabelText(/Difficulty:/i);
    expect(difficultySelect).toBeInTheDocument();
    expect(difficultySelect).toHaveValue('medium');
  });

  test('renders generate quiz button', () => {
    render(<App />);
    const generateButton = screen.getByRole('button', { name: /Generate Quiz/i });
    expect(generateButton).toBeInTheDocument();
    expect(generateButton).toHaveTextContent('Generate Quiz');
  });
});
