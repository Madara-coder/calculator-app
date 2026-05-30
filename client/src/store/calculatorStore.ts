import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CalcMode, HistoryEntry, NumberBase } from '../types';
import { api, getErrorMessage } from '../services/api';

interface CalcState {
  // Display state
  expression: string;
  result: string;
  error: string | null;
  isLoading: boolean;
  hasResult: boolean;

  // Mode
  mode: CalcMode;
  base: NumberBase; // For programmer mode

  // History
  history: HistoryEntry[];
  isHistoryOpen: boolean;

  // Theme
  isDark: boolean;

  // Actions
  setExpression: (expr: string) => void;
  appendToExpression: (char: string) => void;
  deleteLast: () => void;
  clearExpression: () => void;
  clearAll: () => void;
  calculate: () => Promise<void>;
  loadFromHistory: (entry: HistoryEntry) => void;

  setMode: (mode: CalcMode) => void;
  setBase: (base: NumberBase) => void;

  fetchHistory: () => Promise<void>;
  removeHistoryEntry: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  toggleHistory: () => void;

  toggleTheme: () => void;
}

export const useCalcStore = create<CalcState>()(
  persist(
    (set, get) => ({
      expression: '',
      result: '',
      error: null,
      isLoading: false,
      hasResult: false,
      mode: 'standard',
      base: 'DEC',
      history: [],
      isHistoryOpen: false,
      isDark: window.matchMedia('(prefers-color-scheme: dark)').matches,

      setExpression: (expr) => set({ expression: expr, error: null, hasResult: false }),

      appendToExpression: (char) =>
        set((s) => ({
          expression: s.hasResult ? char : s.expression + char,
          error: null,
          hasResult: false,
          result: s.hasResult ? '' : s.result,
        })),

      deleteLast: () =>
        set((s) => ({
          expression: s.expression.slice(0, -1),
          error: null,
          hasResult: false,
        })),

      clearExpression: () => set({ expression: '', error: null, hasResult: false }),

      clearAll: () => set({ expression: '', result: '', error: null, hasResult: false }),

      calculate: async () => {
        const { expression, mode } = get();
        if (!expression.trim()) return;

        set({ isLoading: true, error: null });
        try {
          const data = await api.evaluate(expression, mode);
          set({ result: data.result, hasResult: true, isLoading: false });
          // Refresh history after a successful calculation.
          get().fetchHistory();
        } catch (err) {
          set({ error: getErrorMessage(err), isLoading: false });
        }
      },

      loadFromHistory: (entry) =>
        set({
          expression: entry.expression,
          result: entry.result,
          hasResult: true,
          error: null,
          mode: entry.mode,
        }),

      setMode: (mode) => set({ mode, expression: '', result: '', error: null, hasResult: false }),

      setBase: (base) => set({ base }),

      fetchHistory: async () => {
        try {
          const entries = await api.getHistory(100);
          set({ history: entries });
        } catch { /* silently fail — history is non-critical */ }
      },

      removeHistoryEntry: async (id) => {
        await api.deleteEntry(id);
        set((s) => ({ history: s.history.filter((e) => e.id !== id) }));
      },

      clearHistory: async () => {
        await api.clearHistory();
        set({ history: [] });
      },

      toggleHistory: () => set((s) => ({ isHistoryOpen: !s.isHistoryOpen })),

      toggleTheme: () =>
        set((s) => {
          const next = !s.isDark;
          document.documentElement.classList.toggle('dark', next);
          return { isDark: next };
        }),
    }),
    {
      name: 'calc-store',
      partialize: (s) => ({ isDark: s.isDark, mode: s.mode, base: s.base }),
    }
  )
);
