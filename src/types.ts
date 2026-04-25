export interface Question {
  id: number;
  text: string;
  options: { [key: string]: string }; // A: "...", B: "..."
  correctAnswer: string;
  tag?: string;
  difficulty?: string;
  explanation?: string;
  originalMapping?: { [randomKey: string]: string }; // randomKey -> originalKey
}

export interface TestConfig {
  id: string;
  title: string;
  questions: Question[];
  timeLimit: number; // in seconds
  createdAt: string;
}

export interface StudentResponse {
  questionId: number;
  selectedOption: string;
  timeTaken: number; // in seconds
  needsAttention: boolean;
  feedback: 'too-difficult' | 'recap' | 'none';
}

export interface StudentResult {
  studentName: string;
  testId: string;
  responses: StudentResponse[];
  totalTime: number;
  timestamp: string;
}

export interface ClassAnalytics {
  totalStudents: number;
  avgScore: number;
  medianScore: number;
  avgTimePerQuestion: number;
  questionPerformance: {
    questionId: number;
    correctCount: number;
    avgTime: number;
    needsAttentionCount: number;
  }[];
}
