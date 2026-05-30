import axios from 'axios';
import type {
  EvaluateResponse,
  GraphResponse,
  ConvertResponse,
  HistoryEntry,
  CalcMode,
  NumberBase,
} from '../types';

const client = axios.create({ baseURL: '/api' });

export const api = {
  evaluate: (expression: string, mode: CalcMode = 'standard') =>
    client
      .post<EvaluateResponse>('/calculator/evaluate', { expression, mode })
      .then((r) => r.data),

  graph: (expression: string, xMin: number, xMax: number, steps = 300) =>
    client
      .post<GraphResponse>('/calculator/graph', { expression, xMin, xMax, steps })
      .then((r) => r.data),

  convert: (value: string, fromBase: NumberBase, toBase: NumberBase) =>
    client
      .post<ConvertResponse>('/calculator/convert', { value, fromBase, toBase })
      .then((r) => r.data),

  getHistory: (limit = 50, offset = 0, mode?: CalcMode) =>
    client
      .get<{ entries: HistoryEntry[] }>('/history', { params: { limit, offset, mode } })
      .then((r) => r.data.entries),

  deleteEntry: (id: string) =>
    client.delete(`/history/${id}`).then((r) => r.data),

  clearHistory: () =>
    client.delete('/history').then((r) => r.data),
};

// Extract user-facing error text from axios errors.
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.error ?? err.message;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}
