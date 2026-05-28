import React, { useState, useEffect, useMemo } from 'react';
import { 
  PiggyBank, 
  Plus, 
  Trash2, 
  Settings2, 
  X, 
  Calendar, 
  DollarSign, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  TrendingDown, 
  RotateCcw,
  ListFilter,
  Lock,
  Unlock,
  CreditCard,
  ShieldCheck,
  Crown,
  Check
} from 'lucide-react';
import { 
  BudgetMode, 
  BudgetConfig, 
  Category, 
  Transaction, 
  SavingsGoal 
} from './types';
import posterImage from './assets/images/pocket_budget_poster_1779949578364.png';

// Valid Tailwind Colors with static compilation mapping
const COLOR_MAPPING: Record<string, { bg: string; text: string; ring: string; fill: string; border: string; bgSoft: string }> = {
  amber: { 
    bg: 'bg-amber-500', 
    text: 'text-amber-700', 
    ring: 'ring-amber-500/20', 
    fill: 'bg-amber-500', 
    border: 'border-amber-200', 
    bgSoft: 'bg-amber-50/70' 
  },
  sky: { 
    bg: 'bg-sky-500', 
    text: 'text-sky-700', 
    ring: 'ring-sky-500/20', 
    fill: 'bg-sky-500', 
    border: 'border-sky-200', 
    bgSoft: 'bg-sky-50/70' 
  },
  rose: { 
    bg: 'bg-rose-500', 
    text: 'text-rose-700', 
    ring: 'ring-rose-500/20', 
    fill: 'bg-rose-500', 
    border: 'border-rose-200', 
    bgSoft: 'bg-rose-50/70' 
  },
  purple: { 
    bg: 'bg-purple-500', 
    text: 'text-purple-700', 
    ring: 'ring-purple-500/20', 
    fill: 'bg-purple-500', 
    border: 'border-purple-200', 
    bgSoft: 'bg-purple-50/70' 
  },
  slate: { 
    bg: 'bg-slate-500', 
    text: 'text-slate-700', 
    ring: 'ring-slate-500/20', 
    fill: 'bg-slate-500', 
    border: 'border-slate-200', 
    bgSoft: 'bg-slate-50/70' 
  },
  emerald: { 
    bg: 'bg-emerald-500', 
    text: 'text-emerald-700', 
    ring: 'ring-emerald-500/20', 
    fill: 'bg-emerald-500', 
    border: 'border-emerald-200', 
    bgSoft: 'bg-emerald-50/60' 
  },
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Food & Cafés', icon: '🍕', defaultAmount: 15, color: 'amber', budgetLimit: 150 },
  { id: 'cat-2', name: 'Transport & Cab', icon: '🚗', defaultAmount: 12, color: 'sky', budgetLimit: 80 },
  { id: 'cat-3', name: 'Shopping & Gear', icon: '🛍️', defaultAmount: 45, color: 'purple', budgetLimit: 200 },
  { id: 'cat-4', name: 'Entertainment', icon: '🍿', defaultAmount: 20, color: 'rose', budgetLimit: 100 },
  { id: 'cat-5', name: 'Groceries', icon: '🛒', defaultAmount: 25, color: 'emerald', budgetLimit: 120 },
  { id: 'cat-6', name: 'Bills & Services', icon: '💡', defaultAmount: 75, color: 'slate', budgetLimit: 180 },
];

// Seed initial data for a gorgeous immediate dashboard visual experience
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', amount: 35.50, categoryId: 'cat-5', date: '2026-05-28', note: 'Weekly fresh ingredients' },
  { id: 'tx-2', amount: 15.00, categoryId: 'cat-1', date: '2026-05-28', note: 'Ramen bowl lunch' },
  { id: 'tx-3', amount: 12.00, categoryId: 'cat-2', date: '2026-05-27', note: 'Uber to work' },
  { id: 'tx-4', amount: 95.00, categoryId: 'cat-3', date: '2026-05-26', note: 'Mechanical Keyboard' },
  { id: 'tx-5', amount: 75.00, categoryId: 'cat-6', date: '2026-05-24', note: 'Internet subscription' },
  { id: 'tx-6', amount: 20.00, categoryId: 'cat-4', date: '2026-05-23', note: 'Cinema tickets' },
];

const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  { id: 'goal-1', name: 'Japan Tokyo Trip', targetAmount: 4000, currentSaved: 1605, targetDate: '2027-04-12', createdAt: '2026-05-01' },
  { id: 'goal-2', name: 'New M4 MacBook Pro', targetAmount: 2200, currentSaved: 1450, targetDate: '2026-11-20', createdAt: '2026-05-15' },
  { id: 'goal-3', name: 'Emergency Fund Safety', targetAmount: 5000, currentSaved: 2500, createdAt: '2026-01-10' },
];

export default function App() {
  // --- Persistent States ---
  const [budgetConfig, setBudgetConfig] = useState<BudgetConfig>(() => {
    const saved = localStorage.getItem('pb_budget_config');
    return saved ? JSON.parse(saved) : { limit: 500, mode: 'monthly', currency: '$' };
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('pb_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('pb_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('pb_savings_goals');
    return saved ? JSON.parse(saved) : INITIAL_SAVINGS_GOALS;
  });

  // --- Premium Activation State (Persistence) ---
  // Default: only 'cat-1' (Food & Cafés) is free. All others are premium-locked!
  const [unlockedCategoryIds, setUnlockedCategoryIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('pb_unlocked_categories');
    return saved ? JSON.parse(saved) : ['cat-1'];
  });

  // --- UI Interactive States ---
  const [showSettings, setShowSettings] = useState(false);
  const [showCustomTxForm, setShowCustomTxForm] = useState(false);
  const [showAddGoalForm, setShowAddGoalForm] = useState(false);
  
  // Custom Transaction Form State
  const [customAmount, setCustomAmount] = useState('');
  const [customCategory, setCustomCategory] = useState(categories[0]?.id || 'cat-1');
  const [customNote, setCustomNote] = useState('');
  const [customDate, setCustomDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Custom Savings Goal Form State
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalTargetDate, setGoalTargetDate] = useState('');

  // Individual goal deposit input map [goalId]: value
  const [depositAmountInputs, setDepositAmountInputs] = useState<Record<string, string>>({});

  // Quick feedback toasts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Filter transactions
  const [txFilterCategory, setTxFilterCategory] = useState<string>('all');

  // --- Paywall & Checkout States ---
  const [paywallActiveCategory, setPaywallActiveCategory] = useState<Category | null>(null);
  const [pricingPlan, setPricingPlan] = useState<'single' | 'all'>('all');
  const [payMethod, setPayMethod] = useState<'card' | 'apple' | 'google'>('card');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [payError, setPayError] = useState('');

  // Sandbox Credit Card Form Input
  const [ccNumber, setCcNumber] = useState('4242 4242 4242 4242');
  const [ccHolder, setCcHolder] = useState('My Pocket Account');
  const [ccExpiry, setCcExpiry] = useState('12/29');
  const [ccCvc, setCcCvc] = useState('184');

  // Sync states to localStorage
  useEffect(() => {
    localStorage.setItem('pb_budget_config', JSON.stringify(budgetConfig));
  }, [budgetConfig]);

  useEffect(() => {
    localStorage.setItem('pb_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('pb_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('pb_savings_goals', JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    localStorage.setItem('pb_unlocked_categories', JSON.stringify(unlockedCategoryIds));
  }, [unlockedCategoryIds]);

  // Toast handler
  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);
    return () => clearTimeout(timer);
  };

  // Check if a category requires premium upgrade
  const isCategoryLocked = (categoryId: string) => {
    return !unlockedCategoryIds.includes(categoryId);
  };

  // --- Financial Computations ---
  const totalSpent = useMemo(() => {
    return transactions.reduce((acc, tx) => acc + tx.amount, 0);
  }, [transactions]);

  const percentageSpent = useMemo(() => {
    const lim = budgetConfig.limit;
    if (!lim) return 0;
    return (totalSpent / lim) * 100;
  }, [totalSpent, budgetConfig.limit]);

  // Group transactions
  const displayedTransactions = useMemo(() => {
    const filtered = txFilterCategory === 'all' 
      ? transactions 
      : transactions.filter(t => t.categoryId === txFilterCategory);
    
    return [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, txFilterCategory]);

  // Expenses per category sums
  const categorySpentSums = useMemo(() => {
    const sums: Record<string, number> = {};
    categories.forEach(cat => { sums[cat.id] = 0; });
    transactions.forEach(tx => {
      if (sums[tx.categoryId] !== undefined) {
        sums[tx.categoryId] += tx.amount;
      } else {
        sums[tx.categoryId] = tx.amount;
      }
    });
    return sums;
  }, [transactions, categories]);

  // Total amount saved across all goals
  const totalAccumulatedSavings = useMemo(() => {
    return savingsGoals.reduce((sum, goal) => sum + goal.currentSaved, 0);
  }, [savingsGoals]);

  // Premium metrics
  const isFullProUnlocked = useMemo(() => {
    // If all default categories are unlocked, user has active Pro Suite
    return categories.every(cat => unlockedCategoryIds.includes(cat.id));
  }, [categories, unlockedCategoryIds]);

  // --- Operation Handlers ---
  
  // Quick Click instant category logger
  const handleQuickTap = (category: Category) => {
    if (isCategoryLocked(category.id)) {
      setPaywallActiveCategory(category);
      setPricingPlan('single');
      return;
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      amount: category.defaultAmount,
      categoryId: category.id,
      date: new Date().toISOString().split('T')[0],
      note: 'Quick Tap logger'
    };
    
    setTransactions(prev => [newTx, ...prev]);
    triggerToast(`Logged ${budgetConfig.currency}${category.defaultAmount} in ${category.name}! 🎉`, 'success');
  };

  // Create custom transaction
  const handleAddCustomTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isCategoryLocked(customCategory)) {
      const activeCat = categories.find(c => c.id === customCategory) || null;
      setPaywallActiveCategory(activeCat);
      setPricingPlan('single');
      return;
    }

    const amountNum = parseFloat(customAmount);
    if (!amountNum || amountNum <= 0) {
      triggerToast('Please enter a valid amount greater than zero.', 'error');
      return;
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      amount: amountNum,
      categoryId: customCategory,
      date: customDate || new Date().toISOString().split('T')[0],
      note: customNote.trim() || undefined
    };

    setTransactions(prev => [newTx, ...prev]);
    setCustomAmount('');
    setCustomNote('');
    setShowCustomTxForm(false);
    triggerToast(`Recorded custom expense beautifully!`, 'success');
  };

  // Delete transaction
  const handleDeleteTransaction = (id: string, label: string) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
    triggerToast(`Removed transaction: ${label}`, 'info');
  };

  // Create savings goal
  const handleCreateSavingsGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTarget);
    if (!goalName.trim()) {
      triggerToast('Please enter a name for your savings goal.', 'error');
      return;
    }
    if (!target || target <= 0) {
      triggerToast('Please specify a positive target goal amount.', 'error');
      return;
    }

    const newGoal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      name: goalName.trim(),
      targetAmount: target,
      currentSaved: 0,
      targetDate: goalTargetDate ? goalTargetDate : undefined,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setSavingsGoals(prev => [...prev, newGoal]);
    setGoalName('');
    setGoalTarget('');
    setGoalTargetDate('');
    setShowAddGoalForm(false);
    triggerToast(`Created "${newGoal.name}" savings goal! 🎯`, 'success');
  };

  // Deposit/Withdraw funds into savings goal
  const handleSavingsAdjustment = (goalId: string, isDeposit: boolean) => {
    const amountStr = depositAmountInputs[goalId] || '';
    const amountVal = parseFloat(amountStr);
    
    if (isNaN(amountVal) || amountVal <= 0) {
      triggerToast('Please enter a valid custom savings amount.', 'error');
      return;
    }

    setSavingsGoals(prev => prev.map(goal => {
      if (goal.id !== goalId) return goal;
      
      let newSaved = goal.currentSaved;
      if (isDeposit) {
        newSaved = Math.min(goal.targetAmount, goal.currentSaved + amountVal);
      } else {
        newSaved = Math.max(0, goal.currentSaved - amountVal);
      }

      return {
        ...goal,
        currentSaved: Math.round(newSaved * 100) / 100
      };
    }));

    // Reset this input
    setDepositAmountInputs(prev => ({ ...prev, [goalId]: '' }));
    
    const goal = savingsGoals.find(g => g.id === goalId);
    if (goal) {
      const formattedDiff = `${budgetConfig.currency}${amountVal}`;
      if (isDeposit) {
        const potentialNewSum = goal.currentSaved + amountVal;
        if (potentialNewSum >= goal.targetAmount) {
          triggerToast(`Goal Achieved! You saved ${goal.name}! 🌟🥳`, 'success');
        } else {
          triggerToast(`Saved ${formattedDiff} towards "${goal.name}"`, 'success');
        }
      } else {
        triggerToast(`Withdrew ${formattedDiff} from "${goal.name}"`, 'info');
      }
    }
  };

  // Fast single-click addition of saved amounts
  const handleQuickSavingsDeposit = (goalId: string, value: number) => {
    setSavingsGoals(prev => prev.map(goal => {
      if (goal.id !== goalId) return goal;
      const targetSaved = Math.min(goal.targetAmount, goal.currentSaved + value);
      return {
        ...goal,
        currentSaved: Math.round(targetSaved * 100) / 100
      };
    }));

    const goal = savingsGoals.find(g => g.id === goalId);
    if (goal) {
      const nextSavedValue = goal.currentSaved + value;
      if (nextSavedValue >= goal.targetAmount) {
        triggerToast(`Goal Reached! Awesome job savings for "${goal.name}" 🏆🎉`, 'success');
      } else {
        triggerToast(`Added ${budgetConfig.currency}${value} towards "${goal.name}"`, 'success');
      }
    }
  };

  // Delete saving goal
  const handleDeleteSavingsGoal = (goalId: string, name: string) => {
    if (confirm(`Are you sure you want to delete the goal "${name}"?`)) {
      setSavingsGoals(prev => prev.filter(g => g.id !== goalId));
      triggerToast(`Deleted goal: "${name}"`, 'info');
    }
  };

  // Sandbox Paywall Submission Process
  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPayError('');
    setPaymentProcessing(true);

    if (payMethod === 'card') {
      if (!ccNumber.replace(/\s/g, '') || !ccHolder || !ccExpiry || ccCvc.length < 3) {
        setPayError('Please fill out all simulated credit card attributes.');
        setPaymentProcessing(false);
        return;
      }
    }

    // Play physical payment processor delay and update local keys
    setTimeout(() => {
      if (pricingPlan === 'all') {
        // Unlock all categories
        const allIds = categories.map(c => c.id);
        setUnlockedCategoryIds(allIds);
        triggerToast('Awesome! Sandbox Approved: Lifetime Pass Active. All categories unlocked! 👑', 'success');
      } else if (paywallActiveCategory) {
        // Unlock single category
        setUnlockedCategoryIds(prev => {
          if (prev.includes(paywallActiveCategory.id)) return prev;
          return [...prev, paywallActiveCategory.id];
        });
        triggerToast(`Sandbox Approved: "${paywallActiveCategory.name}" activated! 🔓`, 'success');
      }

      setPaymentProcessing(false);
      setPaywallActiveCategory(null);
    }, 1800);
  };

  // Reset all application data
  const handleResetAllData = () => {
    if (confirm('Are you sure you want to erase all transactions, savings, and unlocks? This restores standard free mode presets.')) {
      setBudgetConfig({ limit: 500, mode: 'monthly', currency: '$' });
      setCategories(DEFAULT_CATEGORIES);
      setTransactions(INITIAL_TRANSACTIONS);
      setSavingsGoals(INITIAL_SAVINGS_GOALS);
      setUnlockedCategoryIds(['cat-1']); // back to just Food & Cafes free
      triggerToast('All data and licenses restored to live sandbox defaults.', 'info');
      setShowSettings(false);
    }
  };

  // Bypass paywall instantly with a free demo key action
  const handleInstantSandboxBypass = () => {
    const allIds = categories.map(c => c.id);
    setUnlockedCategoryIds(allIds);
    setPaywallActiveCategory(null);
    triggerToast('Developer Mode: Lifetime Pro Suite unlocked free of charge! 🚀', 'success');
  };

  // Date helper
  const getRelativeDateHeader = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (dateStr === today) return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return dateStr;
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] text-stone-850 font-sans selection:bg-amber-100 selection:text-amber-900 leading-normal">
      
      {/* Toast Banner notification */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-full bg-stone-900 text-white text-xs sm:text-sm shadow-xl border border-stone-800 animate-bounce">
          {toast.type === 'success' && <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />}
          {toast.type === 'info' && <Sparkles className="w-4.5 h-4.5 text-sky-450 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4.5 h-4.5 text-rose-450 shrink-0" />}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Navigation & Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-stone-200 pb-5" id="brand-header">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200">
              <PiggyBank className="w-7 h-7 text-amber-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-stone-900">PocketBudget</h1>
                {isFullProUnlocked ? (
                  <span className="inline-flex items-center gap-1 text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold border border-amber-200 shadow-sm">
                    <Crown className="w-3 h-3 text-amber-700 fill-amber-500" />
                    PRO VIP
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] bg-stone-105 text-stone-605 px-2 py-0.5 rounded-full font-semibold border border-stone-200">
                    Free Sandbox
                  </span>
                )}
              </div>
              <p className="text-[10px] text-stone-450 font-bold tracking-widest uppercase">HYPER-MINIMALIST ZERO-CLUTTER LEDGER</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isFullProUnlocked && (
              <button
                onClick={() => {
                  setPaywallActiveCategory(categories[1]); // open on transport
                  setPricingPlan('all');
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-550 border border-amber-600 text-stone-950 font-extrabold hover:bg-amber-450 transition-all text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Crown className="w-3.5 h-3.5 text-stone-900 fill-stone-900" />
                Go Lifetime Pro Pass
              </button>
            )}

            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2.5 rounded-xl border transition-all inline-flex items-center gap-2 text-xs font-bold ${
                showSettings 
                  ? 'bg-stone-900 border-stone-900 text-white' 
                  : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50'
              }`}
              id="settings-toggle-btn"
              title="Configure Limit & Currency"
            >
              <Settings2 className="w-4 h-4" />
              <span>Config Panel</span>
            </button>
          </div>
        </header>

        {/* Collapsible Settings Control Panel */}
        {showSettings && (
          <div className="mb-8 p-5 bg-white rounded-2xl border border-stone-200 shadow-sm animate-fadeIn" id="settings-pnl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-stone-100">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                <Settings2 className="w-4 h-4 text-stone-500" />
                Regional & Sandbox Presets
              </h3>
              <button 
                onClick={() => setShowSettings(false)}
                className="p-1 rounded-md text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
              <div>
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
                  Currency Mode
                </label>
                <select
                  value={budgetConfig.currency}
                  onChange={(e) => setBudgetConfig(prev => ({ ...prev, currency: e.target.value }))}
                  className="w-full h-11 px-3 bg-stone-50 border border-stone-205 rounded-xl text-stone-850 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500"
                >
                  <option value="$">$ USD (Default)</option>
                  <option value="€">€ EUR</option>
                  <option value="£">£ GBP</option>
                  <option value="¥">¥ JPY</option>
                  <option value="₹">₹ INR</option>
                  <option value="₩">₩ KRW</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
                  Budget Cadence
                </label>
                <div className="flex rounded-xl bg-stone-100 p-1">
                  <button
                    type="button"
                    onClick={() => setBudgetConfig(prev => ({ ...prev, mode: 'daily' }))}
                    className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                      budgetConfig.mode === 'daily' 
                        ? 'bg-white text-stone-900 shadow-sm' 
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    Daily
                  </button>
                  <button
                    type="button"
                    onClick={() => setBudgetConfig(prev => ({ ...prev, mode: 'monthly' }))}
                    className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                      budgetConfig.mode === 'monthly' 
                        ? 'bg-white text-stone-900 shadow-sm' 
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
                  Spending Target ({budgetConfig.currency})
                </label>
                <input
                  type="number"
                  min="1"
                  value={budgetConfig.limit}
                  onChange={(e) => setBudgetConfig(prev => ({ ...prev, limit: Math.max(1, parseFloat(e.target.value) || 0) }))}
                  className="w-full h-11 px-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500"
                  placeholder="e.g. 500"
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleResetAllData}
                  className="w-full h-11 border border-rose-200 text-rose-600 bg-rose-50/50 hover:bg-rose-50 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restore Sandbox States
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Paywall / Checkout Sheet Overlay */}
        {paywallActiveCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn" id="paywall-overlay">
            <div className="relative w-full max-w-lg bg-stone-900 text-white rounded-3xl border border-stone-800 shadow-2xl p-6 sm:p-8 overflow-hidden">
              
              {/* Absolut Crown highlight badge */}
              <div className="absolute top-0 right-0 p-12 translate-x-12 -translate-y-12 bg-amber-550/10 rounded-full blur-2xl" />

              {/* Close paywall */}
              <button 
                onClick={() => setPaywallActiveCategory(null)}
                className="absolute top-4 right-4 p-2 text-stone-450 hover:text-white hover:bg-stone-800 rounded-full transition-all"
                title="Dismiss Paywall"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-2 mb-6">
                <span className="inline-flex p-2.5 rounded-2xl bg-amber-550/10 border border-amber-500/20 text-amber-400">
                  <Lock className="w-6 h-6 animate-pulse" />
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">Active Category License Sandbox</h3>
                <p className="text-xs text-stone-400 max-w-sm mx-auto">
                  Tapping <strong className="text-stone-200">“{paywallActiveCategory.name}”</strong> or other indicators requires standard developer license key activation.
                </p>
              </div>

              {/* Distribute Free vs Premium explanation */}
              <div className="bg-stone-850 p-4 rounded-2xl border border-stone-805/60 space-y-2 mb-6 text-xs text-stone-300">
                <div className="flex justify-between items-center pb-2 border-b border-stone-800">
                  <span className="text-stone-400 font-bold uppercase tracking-wide text-[10px]">Distribution Framework</span>
                  <span className="text-[10px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">HYBRID FREE/PAID</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-left pt-1 font-medium">
                  <div className="p-2 bg-stone-900 rounded-lg border border-stone-800">
                    <span className="text-emerald-400 block text-[10px] font-bold">🍕 Food & Cafés</span>
                    <span className="text-[9px] text-stone-500 font-bold uppercase">100% Free Forever</span>
                  </div>
                  <div className="p-2 bg-stone-904 rounded-lg border border-stone-800">
                    <span className="text-amber-405 block text-[10px] font-bold">🚗🛍️🍿 Groceries & Others</span>
                    <span className="text-[9px] text-stone-500 font-bold uppercase">Paid / Locked Status</span>
                  </div>
                </div>
              </div>

              {/* License Option Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                
                {/* Options 1: Single licensing */}
                <button
                  type="button"
                  onClick={() => setPricingPlan('single')}
                  className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                    pricingPlan === 'single'
                      ? 'border-amber-500 bg-stone-850 shadow-md ring-1 ring-amber-500/20'
                      : 'border-stone-800 bg-stone-900 hover:border-stone-700'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-stone-300 uppercase tracking-widest text-[9px]">A: Single Cat</span>
                      {pricingPlan === 'single' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <h4 className="text-sm font-extrabold text-white">Unlock "{paywallActiveCategory.name}"</h4>
                    <p className="text-[10px] text-stone-400 mt-1 leading-snug">Allows 1-click ledger logging for this specific category only.</p>
                  </div>
                  <div className="mt-3">
                    <span className="text-lg font-bold text-white">$1.49</span>
                    <span className="text-[9px] text-stone-505 block">One-time payment</span>
                  </div>
                </button>

                {/* Option 2: Full licensing */}
                <button
                  type="button"
                  onClick={() => setPricingPlan('all')}
                  className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                    pricingPlan === 'all'
                      ? 'border-amber-500 bg-stone-850 shadow-md ring-1 ring-amber-500/20'
                      : 'border-stone-800 bg-stone-900 hover:border-stone-700'
                  }`}
                >
                  <span className="absolute top-2 right-2 bg-gradient-to-r from-amber-500 to-rose-500 text-stone-950 text-[9px] font-bold px-1.5 py-0.5 rounded leading-none spin-grad uppercase">
                    PRO
                  </span>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-stone-300 uppercase tracking-widest text-[9px]">B: Full Suite</span>
                      {pricingPlan === 'all' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <h4 className="text-sm font-extrabold text-white">Lifetime Pro Suite</h4>
                    <p className="text-[10px] text-stone-400 mt-1 leading-snug">Instantly unlocks ALL professional categories, saving goals, and priority stats.</p>
                  </div>
                  <div className="mt-3">
                    <span className="text-lg font-bold text-yellow-405">$3.99</span>
                    <span className="text-[9px] text-stone-500 block">Single lifetime sponsorship</span>
                  </div>
                </button>

              </div>

              {/* Checkout Form Container (Card details) */}
              <form onSubmit={handleProcessPayment} className="space-y-4">
                
                {/* Method selector tab */}
                <div className="grid grid-cols-3 gap-2 p-1 bg-stone-850 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPayMethod('card')}
                    className={`py-1 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${
                      payMethod === 'card' ? 'bg-stone-900 text-amber-400' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Credit Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPayMethod('apple');
                      setCcHolder('Apple Wallet Account');
                    }}
                    className={`py-1 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${
                      payMethod === 'apple' ? 'bg-stone-900 text-[#00d2ff]' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    <span> Apple Pay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPayMethod('google');
                      setCcHolder('Google G-Pay Account');
                    }}
                    className={`py-1 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${
                      payMethod === 'google' ? 'bg-stone-900 text-emerald-450' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    <span>G-Pay Express</span>
                  </button>
                </div>

                {payMethod === 'card' ? (
                  <div className="space-y-3 p-3 bg-stone-850 rounded-xl border border-stone-800">
                    <div>
                      <label className="block text-[8px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                        Mock Credit Card Number
                      </label>
                      <input
                        type="text"
                        required
                        value={ccNumber}
                        onChange={(e) => setCcNumber(e.target.value)}
                        className="w-full h-8 px-2.5 bg-stone-900 border border-stone-750 rounded-lg text-[11px] text-white focus:outline-none focus:border-amber-500"
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[8px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          required
                          value={ccHolder}
                          onChange={(e) => setCcHolder(e.target.value)}
                          className="w-full h-8 px-2.5 bg-stone-900 border border-stone-750 rounded-lg text-[11px] text-white focus:outline-none focus:border-amber-500"
                          placeholder="Neetu Gothwal"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                          Expiry / CVV
                        </label>
                        <div className="flex gap-1">
                          <input
                            type="text"
                            required
                            value={ccExpiry}
                            onChange={(e) => setCcExpiry(e.target.value)}
                            className="w-1/2 h-8 px-1 bg-stone-900 border border-stone-750 rounded-lg text-[11px] text-center text-white focus:outline-none focus:border-amber-500"
                            placeholder="MM/YY"
                          />
                          <input
                            type="text"
                            maxLength={3}
                            required
                            value={ccCvc}
                            onChange={(e) => setCcCvc(e.target.value)}
                            className="w-1/2 h-8 px-1 bg-stone-900 border border-stone-750 rounded-lg text-[11px] text-center text-white focus:outline-none focus:border-amber-500"
                            placeholder="CVC"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-850/80 rounded-xl text-center space-y-2 border border-stone-800">
                    <span className="text-lg">⚡</span>
                    <p className="text-[11px] text-stone-300 font-semibold">
                      One-Tap Express enabled!
                    </p>
                    <p className="text-[9px] text-stone-500 max-w-sm mx-auto">
                      Press "Pay / Authorize sandbox" below to proceed with your pre-authenticated secure payment key.
                    </p>
                  </div>
                )}

                {payError && (
                  <p className="text-rose-450 text-[10px] font-bold text-center bg-rose-500/10 py-1.5 rounded-lg">
                    {payError}
                  </p>
                )}

                {/* Confirm Actions */}
                <div className="space-y-2 pt-2 border-t border-stone-800">
                  <button
                    type="submit"
                    disabled={paymentProcessing}
                    className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 disabled:bg-stone-700 text-stone-950 font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    {paymentProcessing ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-stone-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a10 10 0 0110-10V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Authenticating Ledger Cryptography...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4.5 h-4.5 text-stone-950 shrink-0" />
                        <span>Pay {pricingPlan === 'all' ? '$3.99' : '$1.49'} & Unlock Sandbox</span>
                      </>
                    )}
                  </button>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={handleInstantSandboxBypass}
                      className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 hover:underline"
                    >
                      💡 Bypass Free (Dev Key)
                    </button>
                    <span className="text-[9px] text-[#78716c] flex items-center gap-1">
                      🔒 Secure Stripe End-to-End Encryption
                    </span>
                  </div>
                </div>

              </form>

            </div>
          </div>
        )}

        {/* Bento Grid layouts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ================= LEFT COLUMN: EXPENSE ENGINE (7/12) ================= */}
          <div className="lg:col-span-7 space-y-8" id="expense-tracking-column">
            
            {/* Minimal High-impact Global Progress Gauge */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4 font-normal" id="main-budget-gauge">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#a8a29e]">
                    Spent Overall Target ({budgetConfig.mode})
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-4xl font-black tracking-tight text-stone-900">
                      {budgetConfig.currency}{totalSpent.toFixed(2)}
                    </span>
                    <span className="text-stone-400 text-sm font-semibold">
                      / {budgetConfig.currency}{budgetConfig.limit}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#a8a29e]">Safety Level</span>
                  <div className="mt-1">
                    {budgetConfig.limit - totalSpent >= 0 ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                        {budgetConfig.currency}{(budgetConfig.limit - totalSpent).toFixed(2)} left
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-100">
                        {budgetConfig.currency}{Math.abs(budgetConfig.limit - totalSpent).toFixed(2)} Over
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Master visual progress gauge bar */}
              <div className="relative w-full h-4 bg-stone-105 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    percentageSpent > 100 
                      ? 'bg-rose-500 shadow-[0_0_12px_rgba(239,68,68,0.2)]' 
                      : percentageSpent > 80 
                        ? 'bg-amber-500' 
                        : 'bg-stone-850'
                  }`}
                  style={{ width: `${Math.min(100, percentageSpent)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs font-bold text-stone-400">
                <span>0%</span>
                <span className={`${percentageSpent > 100 ? 'text-rose-600 font-extrabold' : percentageSpent > 80 ? 'text-amber-600 font-extrabold' : 'text-stone-600'}`}>
                  {percentageSpent.toFixed(1)}% Limit Used
                </span>
                <span>100%</span>
              </div>
            </div>

            {/* QUICK-TAP INSTANT ADD SECTION */}
            <div className="space-y-4" id="quick-tap-box">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-stone-900 tracking-tight flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4 text-amber-500" />
                    Quick-Logging Ledger Category Buttons
                  </h2>
                  <p className="text-xs text-stone-500">
                    Choose category to record instantly or manage licenses. 
                    <span className="font-extrabold text-amber-600">🍕 Food & Cafés is Free!</span>
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={() => setShowCustomTxForm(!showCustomTxForm)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-stone-700 hover:text-stone-950 bg-stone-100 hover:bg-stone-200/80 px-3.5 py-1.5 rounded-xl transition-all border border-stone-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Custom Record
                </button>
              </div>

              {/* Grid of category triggers */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {categories.map((cat) => {
                  const design = COLOR_MAPPING[cat.color] || COLOR_MAPPING.slate;
                  const spentSum = categorySpentSums[cat.id] || 0;
                  const categoryLimit = cat.budgetLimit || 100;
                  const catPct = Math.min(100, (spentSum / categoryLimit) * 100);
                  const isLocked = isCategoryLocked(cat.id);

                  return (
                    <div 
                      key={cat.id} 
                      className={`bg-white p-3.5 rounded-2xl border relative flex flex-col justify-between hover:border-stone-300 shadow-sm hover:shadow-md transition-all group overflow-hidden ${
                        isLocked ? 'border-dashed border-stone-200 bg-stone-50/50 hover:bg-white' : 'border-stone-200/80 shadow'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleQuickTap(cat)}
                        className="w-full text-left focus:outline-none flex flex-col h-full justify-between gap-3"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`text-2xl p-1.5 bg-stone-100 rounded-xl transition-transform ${isLocked ? 'grayscale opacity-70 group-hover:scale-105' : 'group-hover:scale-110'}`}>
                            {cat.icon}
                          </span>
                          
                          {isLocked ? (
                            <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase text-amber-600 bg-amber-50/70 border border-amber-200 rounded px-1.5 py-0.5 leading-none">
                              <Lock className="w-2.5 h-2.5 inline text-amber-600" />
                              $1.49 Active
                            </span>
                          ) : cat.id === 'cat-1' ? (
                            <span className="text-[8px] font-black uppercase text-emerald-650 bg-emerald-50 px-1.5 py-0.5 rounded leading-none border border-emerald-200">
                              FREE
                            </span>
                          ) : (
                            <span className="text-[8px] font-black uppercase text-slate-500 bg-stone-100 px-1.5 py-0.5 rounded leading-none border border-stone-200">
                              ACTIVE
                            </span>
                          )}
                        </div>

                        <div>
                          <p className="text-xs font-bold text-stone-900 truncate">
                            {cat.name}
                          </p>
                          <p className="text-[10px] text-stone-450 font-bold block">
                            {isLocked ? (
                              <span className="text-stone-400">Unlock Premium Class</span>
                            ) : (
                              <span>{budgetConfig.currency}{spentSum.toFixed(0)} spent ({catPct.toFixed(0)}%)</span>
                            )}
                          </p>
                        </div>
                      </button>

                      {/* Mini Category-specific Progress Bar */}
                      <div className="w-full h-1 bg-stone-100 rounded-full mt-3 overflow-hidden">
                        <div 
                          className={`h-full ${catPct >= 100 ? 'bg-rose-500' : design.fill} transition-all duration-500`}
                          style={{ width: `${isLocked ? 0 : catPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COLLAPSIBLE CUSTOM TRANSACTION FORM */}
            {showCustomTxForm && (
              <form 
                onSubmit={handleAddCustomTransaction}
                className="bg-stone-900 text-white p-5 rounded-3xl border border-stone-800 shadow-xl space-y-4 animate-slideDown"
              >
                <div className="flex justify-between items-center border-b border-stone-800 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-bold tracking-tight">Record Custom Expense</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setShowCustomTxForm(false)}
                    className="p-1 rounded-full hover:bg-stone-800 text-stone-400"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 font-sans">
                      Expense Amount ({budgetConfig.currency})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      min="0.01"
                      placeholder="0.00"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      className="w-full h-10 px-3 bg-stone-800 border border-stone-700 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1 font-sans">
                      Choose Category
                    </label>
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full h-10 px-2 bg-stone-800 border border-stone-700 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
                    >
                      {categories.map(c => {
                        const locked = isCategoryLocked(c.id);
                        return (
                          <option key={c.id} value={c.id} className="text-stone-900 bg-white">
                            {locked ? '🔒' : '🔓'} {c.icon} {c.name} {locked ? '(Premium)' : '(Free Access)'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                      Date of Transaction
                    </label>
                    <input
                      type="date"
                      required
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="w-full h-10 px-3 bg-stone-800 border border-stone-700 rounded-xl text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                      Note / Description (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Starbucks coffee, etc."
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      className="w-full h-10 px-3 bg-stone-800 border border-stone-700 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2 border-t border-stone-800">
                  <button
                    type="button"
                    onClick={() => setShowCustomTxForm(false)}
                    className="px-4 py-2 text-stone-405 hover:text-stone-200 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-900 rounded-xl text-xs font-black transition-all"
                  >
                    Log Item
                  </button>
                </div>
              </form>
            )}

            {/* TRANSACTIONS HISTORY FEED */}
            <div className="space-y-4" id="history-feed-section">
              <div className="flex justify-between items-center border-b border-stone-200 pb-2 lg:pt-1">
                <div className="flex items-center gap-1.5">
                  <ListFilter className="w-4 h-4 text-stone-600" />
                  <h3 className="text-base font-bold text-stone-900 tracking-tight">Recent spend ledger records</h3>
                </div>

                {/* Filter controls */}
                <select
                  value={txFilterCategory}
                  onChange={(e) => setTxFilterCategory(e.target.value)}
                  className="bg-transparent border-none text-xs font-bold text-stone-500 hover:text-stone-900 focus:outline-none cursor-pointer"
                >
                  <option value="all">⚡ Show All Classes</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>

              {displayedTransactions.length === 0 ? (
                <div className="p-8 text-center bg-stone-50 border border-stone-200 rounded-2xl">
                  <span className="text-2xl">💸</span>
                  <p className="text-sm font-semibold text-stone-600 mt-2">No expenses logged in this view.</p>
                  <p className="text-xs text-stone-400 mt-1">Tap quick buttons above or create a custom transaction.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto scrollbar-thin pr-1">
                  {displayedTransactions.map((tx) => {
                    const matchedCat = categories.find(c => c.id === tx.categoryId) || { icon: '💰', name: 'Unknown', color: 'slate' };
                    const theme = COLOR_MAPPING[matchedCat.color] || COLOR_MAPPING.slate;

                    return (
                      <div 
                        key={tx.id} 
                        className="bg-white px-4 py-3.5 rounded-2xl border border-stone-200/70 hover:border-stone-300 shadow-sm flex items-center justify-between group transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-xl p-1.5 rounded-xl ${theme.bgSoft} border ${theme.border}`}>
                            {matchedCat.icon}
                          </span>
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block leading-tight">
                              {matchedCat.name} • {getRelativeDateHeader(tx.date)}
                            </span>
                            <span className="text-sm font-bold text-stone-800 truncate block mt-0.5">
                              {tx.note || 'Recorded expense item'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black text-stone-905 whitespace-nowrap">
                            -{budgetConfig.currency}{tx.amount.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTransaction(tx.id, `${matchedCat.icon} ${tx.note || matchedCat.name}`)}
                            className="p-1 rounded text-stone-400 hover:text-rose-500 hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* ================= RIGHT COLUMN: SAVINGS GOALS (5/12) ================= */}
          <div className="lg:col-span-5 space-y-6" id="savings-goals-column">
            
            <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm hover:shadow-md transition-all space-y-6">
              
              {/* Goals Sub-Header */}
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100">
                    <PiggyBank className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-stone-900 tracking-tight">Active Savings Target Goals</h2>
                    <p className="text-xs text-stone-500 font-medium">
                      Accumulated: {budgetConfig.currency}{totalAccumulatedSavings.toLocaleString()} saved
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddGoalForm(!showAddGoalForm)}
                  className="p-1.5 rounded-lg border border-stone-200 hover:border-stone-300 text-stone-605 hover:text-stone-950 hover:bg-stone-50 transition-all flex items-center justify-center gap-1 text-xs font-bold"
                  id="add-goal-btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Goal</span>
                </button>
              </div>

              {/* COLLAPSIBLE SAVINGS GOAL ADDITION FORM */}
              {showAddGoalForm && (
                <form 
                  onSubmit={handleCreateSavingsGoal}
                  className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3 animate-slideDown"
                >
                  <div className="flex justify-between items-center text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    <span>New Savings Objective</span>
                    <button 
                      type="button"
                      onClick={() => setShowAddGoalForm(false)}
                      className="text-stone-450 hover:text-stone-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-stone-500 uppercase tracking-widest mb-1 font-sans">
                      Objective Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Kyoto Getaway, DJ Synthesizer"
                      required
                      value={goalName}
                      onChange={(e) => setGoalName(e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-stone-205 rounded-xl text-stone-850 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-stone-500 uppercase tracking-widest mb-1">
                        Amount ({budgetConfig.currency})
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 1500"
                        required
                        min="1"
                        value={goalTarget}
                        onChange={(e) => setGoalTarget(e.target.value)}
                        className="w-full h-10 px-3 bg-white border border-stone-205 rounded-xl text-stone-800 text-xs focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-stone-500 uppercase tracking-widest mb-1">
                        Target Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={goalTargetDate}
                        onChange={(e) => setGoalTargetDate(e.target.value)}
                        className="w-full h-10 px-2 bg-white border border-stone-205 rounded-xl text-stone-800 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-1.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddGoalForm(false)}
                      className="px-3 py-1.5 text-stone-400 hover:text-stone-605 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all"
                    >
                      Record Target
                    </button>
                  </div>
                </form>
              )}

              {/* SAVINGS GOALS LIST */}
              {savingsGoals.length === 0 ? (
                <div className="p-8 text-center bg-stone-50 border border-stone-200 rounded-2xl">
                  <span className="text-2xl">🐷</span>
                  <p className="text-sm font-semibold text-stone-600 mt-2 flex items-center justify-center gap-1.5">No savings goals yet</p>
                  <p className="text-xs text-stone-400 mt-1">Define your targets to build visual progression bars.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {savingsGoals.map((goal) => {
                    const goalPct = goal.targetAmount > 0 
                      ? Math.min(100, (goal.currentSaved / goal.targetAmount) * 100) 
                      : 0;
                    
                    const isCompleted = goalPct >= 100;

                    let relativeRemainingText = '';
                    if (goal.targetDate) {
                      const diffTime = new Date(goal.targetDate).getTime() - Date.now();
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      if (diffDays > 0) {
                        relativeRemainingText = `${diffDays} days left`;
                      } else if (diffDays === 0) {
                        relativeRemainingText = 'Target day is today!';
                      } else {
                        relativeRemainingText = 'Target day passed';
                      }
                    }

                    return (
                      <div 
                        key={goal.id} 
                        className={`p-4 rounded-2xl border transition-all ${
                          isCompleted
                            ? 'bg-emerald-50/50 border-emerald-250 shadow-emerald-500/5'
                            : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        {/* Title, Percentage & Lock / Trash */}
                        <div className="flex justify-between items-start gap-4 mb-2">
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                              {isCompleted ? '🏆' : '🎯'}
                              <span>{goal.name}</span>
                            </h4>
                            
                            {goal.targetDate && (
                              <div className="flex items-center gap-1 mt-1 text-[9px] text-[#78716c] font-black uppercase tracking-wider">
                                <Calendar className="w-3 h-3 text-stone-400" />
                                <span>Target: {goal.targetDate} ({relativeRemainingText})</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              isCompleted 
                                ? 'bg-emerald-110 text-emerald-800' 
                                : 'bg-stone-200 text-stone-800'
                            }`}>
                              {goalPct.toFixed(1)}%
                            </span>
                            
                            <button
                              type="button"
                              onClick={() => handleDeleteSavingsGoal(goal.id, goal.name)}
                              className="p-1 rounded text-stone-400 hover:text-stone-750 hover:bg-stone-200"
                              title="Delete goal"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Interactive dynamic progress bar container */}
                        <div className="w-full h-3 bg-stone-200 rounded-full overflow-hidden mb-3">
                          <div 
                            className={`h-full rounded-full transition-all duration-750 ease-out ${
                              isCompleted 
                                ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
                                : 'bg-emerald-600'
                            }`}
                            style={{ width: `${goalPct}%` }}
                          />
                        </div>

                        {/* Money figures */}
                        <div className="flex justify-between items-center text-xs text-stone-500 mb-4 font-semibold border-b border-stone-105 pb-2">
                          <span>
                            Saved: <strong className="text-stone-800 font-extrabold">{budgetConfig.currency}{goal.currentSaved.toLocaleString()}</strong>
                          </span>
                          <span>
                            Target: <span className="font-bold">{budgetConfig.currency}{goal.targetAmount.toLocaleString()}</span>
                          </span>
                        </div>

                        {/* Active Controls */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest">Sponsorship Contribution</span>
                            
                            {/* Fast-add buttons */}
                            {!isCompleted && (
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleQuickSavingsDeposit(goal.id, 25)}
                                  className="px-2 py-0.5 text-[9px] font-black border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 rounded-lg transition-all"
                                >
                                  +{budgetConfig.currency}25
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickSavingsDeposit(goal.id, 100)}
                                  className="px-2 py-0.5 text-[9px] font-black border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 rounded-lg transition-all"
                                >
                                  +{budgetConfig.currency}100
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400 text-xs font-bold">
                                {budgetConfig.currency}
                              </span>
                              <input
                                type="number"
                                placeholder="Amount value..."
                                min="1"
                                value={depositAmountInputs[goal.id] || ''}
                                onChange={(e) => setDepositAmountInputs(prev => ({ ...prev, [goal.id]: e.target.value }))}
                                className="w-full h-8 pl-6 pr-2 bg-white border border-stone-202 rounded-lg text-stone-850 text-xs focus:outline-none"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSavingsAdjustment(goal.id, true)}
                              className="h-8 px-3.5 bg-emerald-650 hover:bg-emerald-550 text-white rounded-lg text-xs font-bold transition-all inline-flex items-center"
                            >
                              Contribute
                            </button>

                            {goal.currentSaved > 0 && (
                              <button
                                type="button"
                                onClick={() => handleSavingsAdjustment(goal.id, false)}
                                className="h-8 px-2 bg-stone-200 hover:bg-stone-305 text-stone-700 rounded-lg text-xs font-bold transition-all"
                                title="Withdraw funds"
                              >
                                Take out
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
              
            </div>

            {/* Hyper-minimalist guidelines panel (Zero-clutter branding tips) */}
            <div className="p-4 bg-amber-50 border border-amber-200/55 rounded-2xl space-y-2">
              <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5 uppercase tracking-wide font-sans">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                Hybrids, Paid Categories & Paywalls
              </h4>
              <p className="text-[11.5px] text-stone-605 leading-relaxed font-semibold">
                By allowing free tracking on standard basic features (Food & Cafés) while protecting deeper, more technical categories behind activation tags, users don't suffer high subscription prices. You keep full offline persistence in local sandbox keys! 🏆
              </p>
            </div>

            {/* Launch Poster & App Design Guidelines Preview Card */}
            <div className="p-5 bg-white border border-stone-200/90 rounded-3xl shadow-sm space-y-4 animate-fadeIn" id="concept-poster-preview-card">
              <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                <h4 className="text-xs font-black text-stone-800 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  Launch Poster & Screen Preview
                </h4>
                <span className="text-[9px] font-bold text-stone-400 bg-stone-150 px-2 py-0.5 rounded uppercase font-mono">
                  16:9 Aspect
                </span>
              </div>
              
              <div className="relative overflow-hidden rounded-2xl bg-amber-50/20 border border-stone-200/60 p-1">
                <img
                  src={posterImage}
                  alt="PocketBudget Premium Launch Concept Poster"
                  className="w-full h-48 object-cover object-center rounded-xl shadow-sm hover:scale-[1.01] transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="space-y-1.5">
                <h5 className="text-xs font-extrabold text-stone-900 font-sans">Scandinavian Sand Aesthetics Motif</h5>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Our front-screen marketing blueprint showcases clean Scandinavian pastel nodes, warm off-white textures, and soft geometry. This visual asset guides our balance progress bars and piggy bank counters, proving that elegant layouts can cultivate healthy budgeting habits without the corporate clutter.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
