import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mosque Admin",
  manifest: "/admin-manifest.webmanifest",
  icons: {
    icon: "/icons/admin-icon.png",
    apple: "/icons/admin-icon.png",
  },
};

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}