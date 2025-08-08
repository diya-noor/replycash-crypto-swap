import { create } from "zustand";

interface ReceiveModalStore {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const useReceiveModalStore = create<ReceiveModalStore>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));

export default useReceiveModalStore;
