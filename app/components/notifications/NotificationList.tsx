import React from "react";
import NotificationItem from "./NotificationItem";
import { Shield, Wallet, Bell, CreditCard, Star, X } from "lucide-react";

export interface NotificationData {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  time: string;
  iconBg: string;
  type?: string;
}

interface NotificationListProps {
  activeFilter: string;
}

const NotificationList: React.FC<NotificationListProps> = ({
  activeFilter,
}) => {
  const notifications: NotificationData[] = [
    {
      id: "1",
      icon: (
        <svg
          width="25"
          height="25"
          viewBox="0 0 25 25"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12.5 3.60565L11.992 4.15765C12.1304 4.28485 12.3115 4.35543 12.4995 4.35543C12.6875 4.35543 12.8686 4.28485 13.007 4.15765L12.5 3.60565ZM11.092 8.69565C10.402 8.19265 9.665 7.58065 9.109 6.93565C8.535 6.27065 8.25 5.68165 8.25 5.21465H6.75C6.75 6.23165 7.328 7.16865 7.973 7.91565C8.636 8.68365 9.474 9.37265 10.208 9.90765L11.092 8.69565ZM8.25 5.21465C8.25 4.15565 8.77 3.55165 9.396 3.34165C10.048 3.12165 11.02 3.26365 11.992 4.15765L13.007 3.05365C11.73 1.87965 10.204 1.48765 8.918 1.91965C7.605 2.36165 6.75 3.59565 6.75 5.21465H8.25ZM14.792 9.90765C15.526 9.37365 16.364 8.68365 17.027 7.91565C17.672 7.16865 18.25 6.23165 18.25 5.21465H16.75C16.75 5.68165 16.466 6.27065 15.891 6.93565C15.335 7.58065 14.599 8.19265 13.909 8.69565L14.792 9.90765ZM18.25 5.21465C18.25 3.59565 17.395 2.36165 16.083 1.91965C14.797 1.48765 13.27 1.87965 11.993 3.05365L13.008 4.15765C13.98 3.26365 14.953 3.12165 15.605 3.34165C16.23 3.55165 16.75 4.15565 16.75 5.21465H18.25ZM10.208 9.90765C10.963 10.4577 11.562 10.9257 12.5 10.9257V9.42565C12.135 9.42565 11.935 9.31065 11.092 8.69565L10.208 9.90765ZM13.908 8.69565C13.065 9.31065 12.865 9.42565 12.5 9.42565V10.9257C13.438 10.9257 14.037 10.4587 14.792 9.90765L13.908 8.69565Z"
            fill="#5856D6"
          />
          <path
            opacity="0.5"
            d="M4.5 21.8872H6.76C7.77 21.8872 8.793 21.9932 9.776 22.1952C11.5311 22.5547 13.3367 22.5947 15.106 22.3132C15.974 22.1732 16.826 21.9582 17.598 21.5862C18.294 21.2492 19.147 20.7762 19.72 20.2452C20.292 19.7152 20.888 18.8482 21.31 18.1702C21.674 17.5882 21.498 16.8752 20.924 16.4422C20.6013 16.208 20.2127 16.0819 19.814 16.0819C19.4153 16.0819 19.0267 16.208 18.704 16.4422L16.897 17.8072C16.197 18.3372 15.432 18.8242 14.521 18.9692C14.411 18.9866 14.296 19.0022 14.176 19.0162M14.176 19.0162L14.066 19.0282M14.176 19.0162C14.336 18.9729 14.4828 18.8904 14.603 18.7762C14.7539 18.646 14.8772 18.4869 14.9655 18.3082C15.0538 18.1295 15.1054 17.9349 15.1171 17.7359C15.1289 17.5369 15.1006 17.3376 15.0339 17.1497C14.9672 16.9619 14.8636 16.7893 14.729 16.6422C14.5987 16.4976 14.4469 16.3738 14.279 16.2752C11.482 14.6062 7.129 15.8772 4.5 17.7422M14.176 19.0162C14.1399 19.0243 14.103 19.0283 14.066 19.0282M14.066 19.0282C13.4629 19.0887 12.8554 19.09 12.252 19.0322"
            stroke="#5856D6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
      title: "New claim available",
      description:
        "You have a new claim of $50 from @pluterel. Tap here to begin the claim process.",
      time: "Just now",
      iconBg: "bg-purple-50",
      type: "claim",
    },
    {
      id: "2",
      icon: (
        <div className="relative flex items-center justify-center">
          <Shield className="w-5 h-5 text-green-500" />
          <X className="w-2.5 h-2.5 text-green-500 absolute" />
        </div>
      ),
      title: "Security alert",
      description:
        "New device logged into your account. If this wasn't you, please secure your account.",
      time: "2 hours ago",
      iconBg: "bg-green-50",
      type: "security",
    },
    {
      id: "3",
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
            d="M16 22L15 18M19 13.99C19.2653 13.99 19.5196 13.8846 19.7071 13.6971C19.8947 13.5096 20 13.2552 20 12.99V12C20 11.4696 19.7893 10.9609 19.4142 10.5858C19.0392 10.2107 18.5305 10 18 10H15C14.7348 10 14.4805 9.89464 14.2929 9.70711C14.1054 9.51957 14 9.26522 14 9V4C14 3.46957 13.7893 2.96086 13.4142 2.58579C13.0392 2.21071 12.5305 2 12 2C11.4696 2 10.9609 2.21071 10.5858 2.58579C10.2107 2.96086 10 3.46957 10 4V9C10 9.26522 9.89468 9.51957 9.70714 9.70711C9.51961 9.89464 9.26525 10 9.00003 10H6.00004C5.4696 10 4.96089 10.2107 4.58582 10.5858C4.21075 10.9609 4.00004 11.4696 4.00004 12V12.99C4.00004 13.2552 4.10539 13.5096 4.29293 13.6971C4.48046 13.8846 4.73482 13.99 5.00004 13.99M8.00003 22L9.00003 18M5.00004 14H19L20.973 20.767C21.0083 20.914 21.0097 21.0671 20.9772 21.2148C20.9448 21.3624 20.8792 21.5008 20.7856 21.6195C20.6919 21.7382 20.5726 21.8341 20.4365 21.9C20.3004 21.9659 20.1512 22.0001 20 22H4.00004C3.84885 22.0001 3.69962 21.9659 3.56356 21.9C3.4275 21.8341 3.30815 21.7382 3.2145 21.6195C3.12084 21.5008 3.05532 21.3624 3.02285 21.2148C2.99038 21.0671 2.99181 20.914 3.02703 20.767L5.00004 14Z"
            stroke="#FF8C00"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Bulk Send Completed",
      description:
        "Your bulk send of $5000 to 5 recipients has been completed successfully.",
      time: "Yesterday",
      iconBg: "bg-orange-50",
      type: "transaction",
    },
    {
      id: "4",
      icon: <Wallet className="w-5 h-5 text-green-500" />,
      title: "Wallet backup reminder",
      description: "You haven't backed up your wallet. Create a backup now.",
      time: "Yesterday",
      iconBg: "bg-green-50",
      type: "system",
    },
    {
      id: "5",
      icon: <CreditCard className="w-5 h-5 text-blue-500" />,
      title: "Payment received",
      description: "You received $200 from potluck.near",
      time: "2 days ago",
      iconBg: "bg-blue-50",
      type: "transaction",
    },
    {
      id: "6",
      icon: <Bell className="w-5 h-5 text-red-500" />,
      title: "New feature available",
      description:
        "Try our new bulk send feature to send tokens to multiple recipients at once!",
      time: "3 days ago",
      iconBg: "bg-red-50",
      type: "system",
    },
    {
      id: "7",
      icon: <Star className="w-5 h-5 text-purple-500" />,
      title: "Earn Rewards",
      description: "Invite friends to earn $20 for each referral.",
      time: "3 days ago",
      iconBg: "bg-purple-50",
      type: "reward",
    },
  ];

  // Filter notifications based on active filter
  const filteredNotifications = React.useMemo(() => {
    if (activeFilter === "All") return notifications;
    return notifications.filter(
      (notification) =>
        notification.type?.toLowerCase() === activeFilter.toLowerCase() ||
        (activeFilter === "Transaction" &&
          notification.type === "transaction") ||
        (activeFilter === "System Notification" &&
          notification.type === "system") ||
        (activeFilter === "Latest Event" && notification.type === "reward") ||
        (activeFilter === "Payments" && notification.type === "transaction") ||
        (activeFilter === "Security" && notification.type === "security")
    );
  }, [activeFilter]);

  const handleNotificationClick = (notification: NotificationData) => {
    console.log("Notification clicked:", notification.title);
    // Add your click logic here
  };

  return (
    <div className="relative pb-20">
      {filteredNotifications.map((notification, index) => (
        <div key={notification.id}>
          <NotificationItem
            icon={notification.icon}
            title={notification.title}
            description={notification.description}
            time={notification.time}
            iconBg={notification.iconBg}
            onClick={() => handleNotificationClick(notification)}
          />
          <div className="flex justify-center">
            <div className="h-px bg-gray-100" style={{ width: "85%" }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationList;
