export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Salary Tracker'
export const USER_NAME = import.meta.env.VITE_USER_NAME || 'Surya'
export const DEFAULT_CURRENCY = import.meta.env.VITE_DEFAULT_CURRENCY || 'INR'
export const DEFAULT_BUDGET = Number(import.meta.env.VITE_DEFAULT_MONTHLY_BUDGET) || 40000

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const CATEGORY_TYPES = {
  personal: {
    label: 'Personal',
    color: '#7c5cfc',
    soft: '#ede8ff',
    subcategories: [
      'Food & Dining', 'Petrol', 'Shopping', 'Recharge', 'Entertainment',
      'Travel', 'Subscription', 'Health', 'Education', 'Others',
    ],
  },
  mom: {
    label: 'Mom',
    color: '#f472a4',
    soft: '#ffe9f1',
    subcategories: [
      'Home Expenses', 'Medicine', 'Electricity', 'Groceries', 'Rent',
      'House Maintenance', 'Others',
    ],
  },
  others: {
    label: 'Others',
    color: '#5cb8fc',
    soft: '#e3f2ff',
    subcategories: [
      'Friends', 'Gift', 'Donation', 'Investment', 'Unexpected', 'Miscellaneous',
    ],
  },
}

export const CHART_COLORS = [
  '#7c5cfc', '#f8a5c2', '#8fe3cf', '#ffd166', '#b89cff',
  '#5cb8fc', '#ff9e7d', '#9adf8f', '#f472a4', '#7dd3fc',
]

export const CURRENCIES = {
  INR: { symbol: '₹', locale: 'en-IN' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
}
