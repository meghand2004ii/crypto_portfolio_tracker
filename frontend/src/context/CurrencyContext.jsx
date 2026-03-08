import axios from "axios";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const SUPPORTED_CURRENCIES = ["USD", "INR", "EUR"];
const CURRENCY_STORAGE_KEY = "pref_currency";
const DEFAULT_RATES = {
  USD: 1,
  INR: 83.0,
  EUR: 0.92
};

const CurrencyContext = createContext(null);

const normalizeCurrency = (currency) => {
  const normalized = String(currency || "USD").toUpperCase().trim();
  return SUPPORTED_CURRENCIES.includes(normalized) ? normalized : "USD";
};

const getStoredCurrency = () => {
  const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
  return normalizeCurrency(stored);
};

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrencyState] = useState(getStoredCurrency);
  const [rates, setRates] = useState(DEFAULT_RATES);

  const setCurrency = (nextCurrency) => {
    const normalized = normalizeCurrency(nextCurrency);
    setCurrencyState(normalized);
    localStorage.setItem(CURRENCY_STORAGE_KEY, normalized);
  };

  const refreshRates = async () => {
    try {
      const { data } = await axios.get("/api/market/exchange-rates", {
        params: {
          base: "USD",
          symbols: SUPPORTED_CURRENCIES.join(",")
        }
      });

      const nextRates = { ...DEFAULT_RATES };
      SUPPORTED_CURRENCIES.forEach((code) => {
        const value = Number(data?.rates?.[code]);
        if (Number.isFinite(value) && value > 0) {
          nextRates[code] = value;
        }
      });

      setRates(nextRates);
    } catch (_error) {
      setRates((prev) => ({ ...DEFAULT_RATES, ...prev }));
    }
  };

  useEffect(() => {
    refreshRates();
    const intervalId = window.setInterval(refreshRates, 30 * 60 * 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const getRate = (code = currency) => {
    const normalized = normalizeCurrency(code);
    return rates[normalized] || 1;
  };

  const convertFromUsd = (amount, targetCurrency = currency) => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount)) return 0;
    return numericAmount * getRate(targetCurrency);
  };

  const convertToUsd = (amount, sourceCurrency = currency) => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount)) return 0;
    const rate = getRate(sourceCurrency);
    return rate > 0 ? numericAmount / rate : numericAmount;
  };

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      rates,
      getRate,
      convertFromUsd,
      convertToUsd
    }),
    [currency, rates]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used inside CurrencyProvider");
  return context;
};
