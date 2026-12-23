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

// The device time zone tells us the country without asking for location permission.
const TIME_ZONE_CURRENCIES = [
  ['ILS', /^Asia\/(Jerusalem|Tel_Aviv)$/],
  ['CLP', /^(America\/(Santiago|Punta_Arenas|Coyhaique)|Pacific\/Easter)$/],
  ['ARS', /^America\/(Argentina\/.+|Buenos_Aires|Cordoba|Mendoza|Catamarca|Jujuy)$/],
  ['BRL', /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Santarem|Araguaina|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Eirunepe|Noronha)$/],
  ['COP', /^America\/Bogota$/],
  ['PEN', /^America\/Lima$/],
  ['UYU', /^America\/Montevideo$/],
  ['PYG', /^America\/Asuncion$/],
  ['BOB', /^America\/La_Paz$/],
  ['JPY', /^Asia\/Tokyo$/],
  // Ecuador and Panama use the US dollar.
  ['USD', /^(America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Guayaquil|Panama)|Pacific\/(Honolulu|Galapagos))$/],
  ['EUR', /^(Europe\/(Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Athens|Dublin|Helsinki|Sofia|Zagreb|Nicosia|Tallinn|Riga|Vilnius|Luxembourg|Malta|Bratislava|Ljubljana)|Atlantic\/(Canary|Madeira|Azores))$/],
];

export const currencyForTimeZone = (timeZone) =>
  TIME_ZONE_CURRENCIES.find(([, pattern]) => pattern.test(timeZone))?.[0] ?? null;

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currencyCode, setCurrencyCodeState] = useState(() =>
    localStorage.getItem('app_currency') || 'ILS'
  );

  const currencySymbol = CURRENCY_SYMBOLS[currencyCode] || '₪';

  // Default for new expenses: 'same' (display currency), 'auto' (by time zone) or a currency code.
  const [entryPreference, setEntryPreferenceState] = useState(() =>
    localStorage.getItem('app_entry_currency') || 'same'
  );

  const setEntryPreference = (value) => {
    localStorage.setItem('app_entry_currency', value);
    setEntryPreferenceState(value);
  };

  const detected = entryPreference === 'auto'
    ? currencyForTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
    : entryPreference;
  const entryCurrency = SUPPORTED_CURRENCIES.includes(detected) ? detected : currencyCode;

  const setCurrencyCode = (code) => {
    localStorage.setItem('app_currency', code);
    setCurrencyCodeState(code);
  };

  const fmt = (n) =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(n);

  return (
    <CurrencyContext.Provider value={{ currencyCode, currencySymbol, setCurrencyCode, fmt, entryCurrency, entryPreference, setEntryPreference }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
