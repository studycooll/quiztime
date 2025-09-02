export interface Question {
  question: string;
  options: string[];
  answer: string;
  type: 'MCQ' | 'True/False' | 'Fill-in-the-blank';
  explanation?: string;
  userAnswer?: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  date: string;
}
