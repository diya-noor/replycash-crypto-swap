import { create } from "zustand";

interface SendModalStore {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const useSendModalStore = create<SendModalStore>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));

export default useSendModalStore;
