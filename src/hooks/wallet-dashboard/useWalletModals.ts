import { useState, useCallback } from 'react';

interface ModalState {
  send: boolean;
  receive: boolean;
  details: boolean;
  qr: boolean;
  security: boolean;
  export: boolean;
  backup: boolean;
  networkSwitch: boolean;
}

interface UseWalletModalsReturn {
  modals: ModalState & { selectedWallet: any };
  openModal: (modalType: keyof ModalState, wallet?: any) => void;
  closeModal: (modalType: keyof ModalState) => void;
  closeAllModals: () => void;
}

export const useWalletModals = (): UseWalletModalsReturn => {
  // EXACT SAME STATE AS ORIGINAL (lines 69-99)
  const [modals, setModals] = useState<ModalState & { selectedWallet: any }>({
    send: false,
    receive: false,
    details: false,
    qr: false,
    security: false,
    export: false,
    backup: false,
    networkSwitch: false,
    selectedWallet: null
  });

  const openModal = useCallback((modalType: keyof ModalState, wallet?: any) => {
    console.log('🔍 openModal called:', { modalType, wallet: wallet?.name });
    setModals(prev => {
      const newState = {
        ...prev,
        [modalType]: true,
        selectedWallet: wallet || prev.selectedWallet
      };
      console.log('🔍 Modal state updated:', newState);
      return newState;
    });
  }, []);

  const closeModal = useCallback((modalType: keyof ModalState) => {
    setModals(prev => ({
      ...prev,
      [modalType]: false,
      selectedWallet: modalType === 'send' || modalType === 'receive' ? null : prev.selectedWallet
    }));
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({
      send: false,
      receive: false,
      details: false,
      qr: false,
      security: false,
      export: false,
      backup: false,
      networkSwitch: false,
      selectedWallet: null
    });
  }, []);

  return {
    modals,
    openModal,
    closeModal,
    closeAllModals
  };
};







