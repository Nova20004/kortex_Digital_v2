"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type LeadIntent = "DIAGNOSTIC" | "AUDIT";

/** Saisie du simulateur ROI ; le serveur recalcule l'estimation à partir de ces deux valeurs. */
export type RoiInput = { collaborators: number; hoursPerWeek: number };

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
  /** Dernière saisie du simulateur au moment de l'ouverture, null si le simulateur n'a pas été utilisé. */
  roi: RoiInput | null;
  reportRoi: (input: RoiInput) => void;
  openModal: (intent: LeadIntent, options?: LeadModalOptions) => void;
  closeModal: () => void;
};

const LeadModalContext = createContext<LeadModalContextValue | null>(null);

export function LeadModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<LeadIntent>("DIAGNOSTIC");
  const [options, setOptions] = useState<LeadModalOptions>({});
  const [requestId, setRequestId] = useState(0);
  const [roi, setRoi] = useState<RoiInput | null>(null);
  const roiRef = useRef<RoiInput | null>(null);

  const reportRoi = useCallback((input: RoiInput) => {
    roiRef.current = input;
  }, []);

  const openModal = useCallback((nextIntent: LeadIntent, nextOptions?: LeadModalOptions) => {
    setIntent(nextIntent);
    setRoi(roiRef.current);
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
      roi,
      reportRoi,
      openModal,
      closeModal,
    }),
    [open, intent, options, requestId, roi, reportRoi, openModal, closeModal],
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
