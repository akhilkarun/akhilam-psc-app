export type ApiError = {
  status: number;
  code: string;
  message: string;
  isNetworkError: boolean;
};

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error' | 'offline';

export type QuestionItem = {
  id: string;
  question: string;
  options: readonly string[];
  correct: number;
  explanation: string;
};
