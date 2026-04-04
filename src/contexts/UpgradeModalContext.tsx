import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DEFAULT_PLAN_ID } from '../config/subscriptionPlans';

interface UpgradeModalContextValue {
  upgradeModalOpen: boolean;
  openUpgradeModal: () => void;
  closeUpgradeModal: () => void;
  selectedPlanId: string;
  setSelectedPlanId: (id: string) => void;
}

const UpgradeModalContext = createContext<UpgradeModalContextValue | null>(null);

export function UpgradeModalProvider({ children }: { children: React.ReactNode }) {
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(DEFAULT_PLAN_ID);

  const openUpgradeModal = useCallback(() => {
    setUpgradeModalOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModalOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      upgradeModalOpen,
      openUpgradeModal,
      closeUpgradeModal,
      selectedPlanId,
      setSelectedPlanId,
    }),
    [upgradeModalOpen, openUpgradeModal, closeUpgradeModal, selectedPlanId]
  );

  return (
    <UpgradeModalContext.Provider value={value}>
      {children}
    </UpgradeModalContext.Provider>
  );
}

export function useUpgradeModal(): UpgradeModalContextValue {
  const ctx = useContext(UpgradeModalContext);
  if (ctx == null) {
    throw new Error('useUpgradeModal must be used within UpgradeModalProvider');
  }
  return ctx;
}
