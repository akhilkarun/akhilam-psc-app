export type ApiError = {
  status: number;
  code: string;
  message: string;
  isNetworkError: boolean;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
};

export type ApiPaginationMeta = {
  current_page: number;
  last_page: number;
  per_page?: number;
  total: number;
};

export type ApiSuccessEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    request_id?: string;
    pagination?: ApiPaginationMeta;
    current_page?: number;
    last_page?: number;
    total?: number;
    [key: string]: unknown;
  };
};

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error' | 'offline';

export type QuestionItem = {
  id: string;
  question: string;
  options: readonly string[];
  correct: number;
  explanation: string;
};
