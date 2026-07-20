/* ============================================
   CONFIG - App Configuration
   ============================================ */
const CONFIG = {
  APP_NAME: 'Rudra Pan Parlour',
  VERSION: '2.0.0',
  AUTHOR: 'Rudra',

  DEFAULT_CREDENTIALS: {
    username: 'admin',
    password: 'admin123'
  },

  KEYS: {
    TRANSACTIONS: 'rudra_transactions',
    CREDENTIALS: 'rudra_credentials',
    THEME: 'rudra_theme',
    REMEMBER_ME: 'rudra_remember',
    LOGGED_IN: 'rudra_logged_in',
    CURRENT_USER: 'rudra_current_user',
    SETTINGS: 'rudra_settings',
    NOTIFICATIONS: 'rudra_notifications'
  },

  INCOME_CATEGORIES: [
    { name: 'Cash', icon: '💵', color: '#10B981' },
    { name: 'Online', icon: '📲', color: '#0F3CC9' },
    { name: 'Others', icon: '📦', color: '#64748B' }
  ],

  EXPENSE_CATEGORIES: [
    { name: 'Stock (Maal)', icon: '📦', color: '#D97706' },
    { name: 'Cold Drink', icon: '🥤', color: '#0288D1' },
    { name: 'Others', icon: '📋', color: '#64748B' }
  ],

  PAYMENT_MODES: [
    { name: 'Cash', icon: '💵' },
    { name: 'UPI', icon: '📲' },
    { name: 'Card', icon: '💳' },
    { name: 'Credit', icon: '📝' }
  ],

  COLORS: {
    primary: '#00C853',
    secondary: '#1B5E20',
    accent: '#FFD600',
    income: '#00E676',
    expense: '#FF1744',
    profit: '#00B0FF',
    purple: '#D500F9',
    orange: '#FF6D00',
    pink: '#F50057',
    teal: '#1DE9B6'
  }
};