export type CalcMode = 'standard' | 'scientific' | 'programmer' | 'graphing';

export type NumberBase = 'DEC' | 'HEX' | 'OCT' | 'BIN';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  mode: CalcMode;
  created_at: number;
}

export interface EvaluateResponse {
  expression: string;
  result: string;
  type: 'numeric' | 'unit';
}

export interface GraphPoint {
  x: number;
  y: number | null;
}

export interface GraphResponse {
  expression: string;
  points: GraphPoint[];
}

export interface ConvertResponse {
  value: string;
  fromBase: NumberBase;
  toBase: NumberBase;
  result: string;
}

export interface ApiError {
  error: string;
}
