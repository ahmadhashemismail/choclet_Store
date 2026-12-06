import { Suspense } from "react";
import type { ReactNode } from "react";
import AdminSidebar from "../_components/AdminSidebar";

export default  function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell">
     <Suspense fallback={<aside className="admin-side" aria-hidden="true" />}>
       <AdminSidebar />
     </Suspense>
      
      <div className="admin-shell__main">{children}</div>
    </div>
  );
}
