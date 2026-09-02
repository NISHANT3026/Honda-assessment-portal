export interface GradingResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  questionResults: Record<string, QuestionResult>;
}

export interface QuestionResult {
  questionId: string;
  questionText: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

import { Question } from '../data/types';

export class GradingService {
  /**
   * TODO [SECURITY_INTEGRITY]: Move this grading logic to the backend.
   * Sending `correctAnswer` in the payload to the browser compromises test integrity.
   * The backend should grade the submission and only return the GradingResult.
   */
  static gradeModule(questions: Question[], answers: Record<string, string>): GradingResult {
    let score = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    const questionResults: Record<string, QuestionResult> = {};

    questions.forEach(q => {
      const selectedAnswer = answers[q.id] || null;
      const isCorrect = selectedAnswer === q.correctAnswer;

      if (isCorrect) {
        score++;
        correctCount++;
      } else if (selectedAnswer) {
        incorrectCount++;
      } else {
        unansweredCount++;
      }

      questionResults[q.id] = {
        questionId: q.id,
        questionText: q.questionText,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation
      };
    });

    const totalQuestions = questions.length;
    const percentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;

    return {
      score,
      totalQuestions,
      percentage,
      correctCount,
      incorrectCount,
      unansweredCount,
      questionResults
    };
  }
}
