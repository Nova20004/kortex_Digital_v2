"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type LeadIntent = "DIAGNOSTIC" | "AUDIT";

export type LeadModalOptions = {
  message?: string;
  source?: string;
};

type LeadModalContextValue = {
  open: boolean;
  intent: LeadIntent;
  prefillMessage?: string;
  source?: string;
  /** Incremented on every openModal call so consumers can reset prefilled fields. */
  requestId: number;
  openModal: (intent: LeadIntent, options?: LeadModalOptions) => void;
  closeModal: () => void;
};

const LeadModalContext = createContext<LeadModalContextValue | null>(null);

export function LeadModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<LeadIntent>("DIAGNOSTIC");
  const [options, setOptions] = useState<LeadModalOptions>({});
  const [requestId, setRequestId] = useState(0);

  const openModal = useCallback((nextIntent: LeadIntent, nextOptions?: LeadModalOptions) => {
    setIntent(nextIntent);
    setOptions({ message: nextOptions?.message, source: nextOptions?.source });
    setRequestId((id) => id + 1);
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      open,
      intent,
      prefillMessage: options.message,
      source: options.source,
      requestId,
      openModal,
      closeModal,
    }),
    [open, intent, options, requestId, openModal, closeModal],
  );

  return <LeadModalContext.Provider value={value}>{children}</LeadModalContext.Provider>;
}

export function useLeadModal() {
  const context = useContext(LeadModalContext);
  if (!context) {
    throw new Error("useLeadModal must be used within LeadModalProvider");
  }
  return context;
}
