import { ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useSendModalStore from "@/stores/send-modal";
import Link from "next/link";

const SendModal = () => {
  const { isOpen, close } = useSendModalStore();

  const sendOptions = [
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
            d="M11.25 20C11.25 20.1989 11.329 20.3897 11.4697 20.5303C11.6103 20.671 11.8011 20.75 12 20.75C12.1989 20.75 12.3897 20.671 12.5303 20.5303C12.671 20.3897 12.75 20.1989 12.75 20H11.25ZM12.75 20V4H11.25V20H12.75Z"
            fill="#FF3B30"
          />
          <path
            d="M18 10L12 4L6 10"
            stroke="#FF3B30"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      bgColor: "bg-red-500/10",
      title: "Send to Contact",
      description: "Send to Socials, contact or address",
      onClick: () => console.log("Send to Address clicked"),
      href: "/send",
    },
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
            d="M7 15.5H14M14 15.5L11 13M14 15.5L11 18M7 8.5H14M14 8.5L11 6M14 8.5L11 11"
            stroke="#34C759"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 6V18"
            stroke="#34C759"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            opacity="0.5"
            d="M2 12C2 7.286 2 4.929 3.464 3.464C4.93 2 7.286 2 12 2C16.714 2 19.071 2 20.535 3.464C22 4.93 22 7.286 22 12C22 16.714 22 19.071 20.535 20.535C19.072 22 16.714 22 12 22C7.286 22 4.929 22 3.464 20.535C2 19.072 2 16.714 2 12Z"
            stroke="#34C759"
            strokeWidth="1.5"
          />
        </svg>
      ),
      bgColor: "bg-green-500/10",
      title: "Bulk Send",
      description: "Send to multiple recipients at once",
      onClick: () => console.log("Scan QR Code clicked"),
      href: "#",
    },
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
            d="M19.505 17.943V10.362C19.8266 10.3504 20.1357 10.2351 20.3863 10.0332C20.6368 9.8313 20.8153 9.55373 20.895 9.24199C20.9839 8.92403 20.9632 8.58539 20.8363 8.28063C20.7093 7.97587 20.4834 7.72273 20.195 7.56199L12.745 3.26199C12.5175 3.13408 12.261 3.06689 12 3.06689C11.739 3.06689 11.4825 3.13408 11.255 3.26199L3.805 7.56199C3.5166 7.72273 3.29072 7.97587 3.16374 8.28063C3.03675 8.58539 3.01606 8.92403 3.105 9.24199C3.18741 9.56351 3.37483 9.8483 3.6375 10.0512C3.90018 10.2541 4.22309 10.3635 4.555 10.362H4.685V17.932H4.565C4.16717 17.932 3.78564 18.09 3.50434 18.3713C3.22303 18.6526 3.065 19.0342 3.065 19.432C3.065 19.8298 3.22303 20.2113 3.50434 20.4926C3.78564 20.774 4.16717 20.932 4.565 20.932H19.435C19.8108 20.9098 20.1645 20.7471 20.4259 20.4762C20.6873 20.2053 20.8373 19.8461 20.8461 19.4697C20.855 19.0934 20.7219 18.7275 20.4735 18.4446C20.225 18.1618 19.8793 17.9828 19.505 17.943ZM4.555 9.36199C4.44478 9.36058 4.33805 9.32315 4.2511 9.25541C4.16414 9.18768 4.10174 9.09335 4.07341 8.98683C4.04508 8.8803 4.05238 8.76744 4.09419 8.66545C4.13601 8.56347 4.21004 8.47796 4.305 8.42199L11.755 4.13299C11.8288 4.08792 11.9135 4.06408 12 4.06408C12.0864 4.06408 12.1712 4.08792 12.245 4.13299L19.7 8.42199C19.799 8.47532 19.8771 8.56044 19.9217 8.66362C19.9663 8.76681 19.9749 8.88202 19.946 8.99066C19.9171 9.09931 19.8525 9.19505 19.7625 9.26242C19.6725 9.32979 19.5624 9.36487 19.45 9.36199H4.555ZM18.505 10.362V17.932H14.9V10.362H18.505ZM13.895 10.362V17.932H10.285V10.362H13.895ZM9.285 10.362V17.932H5.685V10.362H9.285ZM19.435 19.932H4.565C4.43239 19.932 4.30521 19.8793 4.21144 19.7855C4.11767 19.6918 4.065 19.5646 4.065 19.432C4.065 19.2994 4.11767 19.1722 4.21144 19.0784C4.30521 18.9847 4.43239 18.932 4.565 18.932H19.435C19.5676 18.932 19.6948 18.9847 19.7885 19.0784C19.8823 19.1722 19.935 19.2994 19.935 19.432C19.935 19.5646 19.8823 19.6918 19.7885 19.7855C19.6948 19.8793 19.5676 19.932 19.435 19.932Z"
            fill="#3B82F6"
          />
        </svg>
      ),
      bgColor: "bg-blue-500/10",
      title: "Off-ramp",
      description: "Send stablecoins to your bank account",
      onClick: () => console.log("Send to Username clicked"),
      href: "#",
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send</DialogTitle>
        </DialogHeader>
        <div className="space-y-8 py-4">
          {sendOptions.map((option, index) => (
            <Link
              href={option.href}
              key={index}
              className="w-full flex items-center justify-between"
              onClick={(e) => {
                if (option.onClick) {
                  option.onClick();
                }

                if (option.href === "#") {
                  e.preventDefault();
                } else {
                  close();
                }
              }}
            >
              <button
                className="flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={option.href === "#"}
              >
                <div
                  className={`flex items-center justify-center h-10 w-10 rounded-full ${option.bgColor}`}
                >
                  {option.icon}
                </div>
                <div className="text-left space-y-1">
                  <div className="text-sm font-semibold leading-none">
                    {option.title}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {option.description}
                  </div>
                </div>
              </button>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SendModal;
