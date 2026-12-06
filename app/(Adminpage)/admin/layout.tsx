import type { ReactNode } from "react";
import AdminSidebar from "../_components/AdminSidebar";

export default  function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell">
     <AdminSidebar /> 
      
      <div className="admin-shell__main">{children}</div>
    </div>
  );
}
