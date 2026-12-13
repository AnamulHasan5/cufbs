import type { ReactNode } from "react";

interface NoticeProps {
  children: ReactNode;
  tone?: "warn" | "ok";
}

export function Notice({ children, tone = "warn" }: NoticeProps) {
  return (
    <div className={`notice${tone === "ok" ? " notice--ok" : ""}`} role={tone === "warn" ? "alert" : "status"}>
      <p>{children}</p>
    </div>
  );
}
