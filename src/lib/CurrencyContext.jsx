import React, { createContext, useContext, useState } from 'react';

export const CURRENCY_SYMBOLS = {
  ILS: '₪', USD: '$', EUR: '€',
  JPY: '¥',
  ARS: 'AR$',
  BOB: 'Bs',
  BRL: 'R$',
  CLP: 'CL$',
  COP: 'CO$',
  PEN: 'S/',
  PYG: '₲',
  UYU: '$U',
};

export const CURRENCY_NAMES_HE = {
  ILS: 'שקל', USD: 'דולר אמריקאי', EUR: 'יורו',
  JPY: 'ין יפני', ARS: 'פזו ארגנטינאי', BOB: 'בוליביאנו', BRL: 'ריאל ברזילאי', CLP: "פזו צ'יליאני",
  COP: 'פזו קולומביאני', PEN: 'סול פרואני', PYG: 'גוארני פרגוואי', UYU: 'פזו אורוגוואי',
};

export const SUPPORTED_CURRENCIES = Object.keys(CURRENCY_SYMBOLS);

// Weak currencies (e.g. CLP to ILS) have tiny rates, so keep 4 significant digits.
export const formatRate = (rate) => (rate < 1 ? rate.toPrecision(4) : rate.toFixed(4));

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currencyCode, setCurrencyCodeState] = useState(() =>
    localStorage.getItem('app_currency') || 'ILS'
  );

  const currencySymbol = CURRENCY_SYMBOLS[currencyCode] || '₪';

  const setCurrencyCode = (code) => {
    localStorage.setItem('app_currency', code);
    setCurrencyCodeState(code);
  };

  const fmt = (n) =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(n);

  return (
    <CurrencyContext.Provider value={{ currencyCode, currencySymbol, setCurrencyCode, fmt }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
