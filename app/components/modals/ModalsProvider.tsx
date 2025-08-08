"use client";

import SendModal from "./SendModal";
import ReceiveModal from "./ReceiveModal";

export default function ModalsProvider() {
  return (
    <>
      <SendModal />
      <ReceiveModal />
    </>
  );
}
