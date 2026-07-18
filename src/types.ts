/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SymbolId = 'WG' | 'Ruby' | 'Emerald' | 'Sapphire' | 'A' | 'K' | 'Q' | 'J';

export interface SymbolDef {
  id: SymbolId;
  name: string;
  payout3: number; // payout for 3-of-a-kind
  color: string;
  gradient: string;
  borderColor: string;
}

export interface Payline {
  id: number;
  name: string;
  coords: [number, number][]; // [col, row][]
  color: string;
}

export interface WinLineResult {
  payline: Payline;
  symbol: SymbolId;
  payout: number;
  amount: number;
}

export interface SpinResult {
  grid: SymbolId[][]; // 3x3 matrix: columns[3][3]
  multiplier: number; // multiplier from 4th reel (e.g. 1, 2, 3, 5, 10, 15)
  winLines: WinLineResult[];
  totalWin: number;
  baseWin: number;
}
