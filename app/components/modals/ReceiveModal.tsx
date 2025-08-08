import { ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useReceiveModalStore from "@/stores/receive-modal";
import Link from "next/link";

const ReceiveModal = () => {
  const { isOpen, close } = useReceiveModalStore();

  const receiveOptions = [
    {
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            opacity="0.5"
            d="M11.25 4C11.25 3.80109 11.329 3.61032 11.4697 3.46967C11.6103 3.32902 11.8011 3.25 12 3.25C12.1989 3.25 12.3897 3.32902 12.5303 3.46967C12.671 3.61032 12.75 3.80109 12.75 4V20H11.25V4Z"
            fill="#34C759"
          />
          <path
            d="M18 14L12 20L6 14"
            stroke="#34C759"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      bgColor: "bg-green-500/10",
      title: "Receive Payment",
      description: "Receive payments to your wallet",
      disabled: true,
      href: "#",
    },
    {
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            opacity="0.5"
            d="M1 11C1 6.286 1 3.929 2.464 2.464C3.93 1 6.286 1 11 1C15.714 1 18.071 1 19.535 2.464C21 3.93 21 6.286 21 11C21 15.714 21 18.071 19.535 19.535C18.072 21 15.714 21 11 21C6.286 21 3.929 21 2.464 19.535C1 18.072 1 15.714 1 11Z"
            stroke="#FF9500"
            strokeWidth="1.5"
          />
          <path
            d="M14 11H11M11 11H8M11 11V8M11 11V14"
            stroke="#FF9500"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
      bgColor: "bg-[#FF9500]/10",
      title: "Top Up",
      description:
        "Add funds to your wallet from Bank, ACH, Card or Crypto wallet",
      disabled: false,
      href: "/deposit",
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle>Receive</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {receiveOptions.map((option, index) => (
            <Link
              href={option.href}
              key={index}
              className="w-full flex items-center justify-between"
              onClick={(e) => {
                if (option.href === "#") {
                  e.preventDefault();
                } else {
                  close();
                }
              }}
            >
              <button
                className={`flex items-center space-x-3 w-full text-left ${
                  option.disabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={option.disabled}
              >
                <div
                  className={`flex items-center justify-center h-10 w-10 rounded-full ${option.bgColor}`}
                >
                  {option.icon}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-sm font-semibold leading-none truncate">
                    {option.title}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {option.description}
                  </div>
                </div>
              </button>
              <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
            </Link>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiveModal;
