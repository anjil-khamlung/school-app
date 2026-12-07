import { Outlet } from "react-router-dom";
import DashboardSidebar from "../DashboardSidebar";
import { useState } from "react";

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false); //  mini mode
  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-w-0 flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
