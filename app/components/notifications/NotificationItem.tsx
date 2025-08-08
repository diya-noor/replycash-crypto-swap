import React from "react";

interface NotificationItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  time: string;
  iconBg: string;
  onClick?: () => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  icon,
  title,
  description,
  time,
  iconBg,
  onClick,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 transition-all duration-200 cursor-pointer ${
        isHovered ? "bg-blue-50 scale-[0.98]" : "bg-white"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${iconBg}`}
        style={{ borderColor: "#E5E7EB" }}
      >
        {icon}
      </div>
      <div className="flex-1" style={{ maxWidth: "240px" }}>
        <h3
          style={{
            fontFamily: "Inter",
            fontWeight: 700,
            fontSize: "14px",
            lineHeight: "20px",
            color: "#21201C",
            letterSpacing: "0%",
          }}
        >
          {title}
        </h3>
        <p
          className="mt-1"
          style={{
            fontFamily: "Inter",
            fontWeight: 400,
            fontSize: "12px",
            lineHeight: "16px",
            color: "#A3A3A3",
            letterSpacing: "0%",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordWrap: "break-word",
          }}
        >
          {description}
        </p>
      </div>
      <span
        className="flex items-center"
        style={{
          fontFamily: "Inter",
          fontWeight: 400,
          fontSize: "12px",
          lineHeight: "20px",
          color: "#A3A3A3",
          letterSpacing: "0%",
          textAlign: "right",
        }}
      >
        {time}
      </span>
    </div>
  );
};

export default NotificationItem;
