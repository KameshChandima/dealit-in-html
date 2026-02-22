import type { ReactNode } from "react";
import AdminPanelLayout from "@/components/admin/layout/AdminPanelLayout";

export default function Layout({ children }: { children: ReactNode }) {
  return <AdminPanelLayout>{children}</AdminPanelLayout>;
}
