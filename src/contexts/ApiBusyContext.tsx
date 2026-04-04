import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface ApiBusyContextValue {
  apiBusy: boolean;
  setApiBusy: (busy: boolean) => void;
}

const ApiBusyContext = createContext<ApiBusyContextValue | null>(null);

export function ApiBusyProvider({ children }: { children: React.ReactNode }) {
  const [apiBusy, setApiBusyState] = useState(false);
  const setApiBusy = useCallback((busy: boolean) => {
    setApiBusyState(busy);
  }, []);

  const value = useMemo(
    () => ({ apiBusy, setApiBusy }),
    [apiBusy, setApiBusy]
  );

  return (
    <ApiBusyContext.Provider value={value}>{children}</ApiBusyContext.Provider>
  );
}

export function useApiBusy(): ApiBusyContextValue {
  const ctx = useContext(ApiBusyContext);
  if (ctx == null) {
    throw new Error('useApiBusy must be used within ApiBusyProvider');
  }
  return ctx;
}
