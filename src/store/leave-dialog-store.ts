"use client";

import { create } from "zustand";

/** Whether the "keep going or go back?" popup is showing. Not saved. */
export const useLeaveDialogStore = create<{ open: boolean; setOpen: (open: boolean) => void }>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
