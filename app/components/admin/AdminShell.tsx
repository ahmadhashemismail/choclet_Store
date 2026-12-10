import type { ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";

/**
 * Shared frame for admin routes. The real admin layout and the standalone
 * product/category tools both use it so the navigation never changes shape.
 */
export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="adm-shell">
      <AdminSidebar />
      <div className="adm-main">{children}</div>
    </div>
  );
}
