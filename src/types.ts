/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BudgetMode = 'daily' | 'monthly';

export interface BudgetConfig {
  limit: number;
  mode: BudgetMode;
  currency: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Emoji character or Lucide icon key
  defaultAmount: number;
  color: string; // Tailwind color class prefix (e.g., 'emerald', 'sky')
  budgetLimit?: number; // Optional limit specifically for this category
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  date: string; // ISO date string (YYYY-MM-DD or full ISO)
  note?: string;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  totalSpent: number;
  budgetLimit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentSaved: number;
  targetDate?: string; // ISO date string or YYYY-MM-DD
  createdAt: string;
}

