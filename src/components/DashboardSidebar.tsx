import type { Dispatch, SetStateAction } from "react";
import { FiLogOut, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";
import { toast } from "react-toastify";
import SidebarLinks from "./SidebarLinks";
import { useSchoolStore } from "../store/useSchoolStore";
import { adminLinks, studentLinks, teacherLinks } from "../data/sidebarLinks";

interface DashboardSidebarProps {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
}

const linksByRole = {
  admin: adminLinks,
  teacher: teacherLinks,
  student: studentLinks,
};

const DashboardSidebar = ({
  collapsed,
  setCollapsed,
}: DashboardSidebarProps) => {
  const { currentUser, logout } = useSchoolStore();

  if (!currentUser) return null;

  const links = linksByRole[currentUser.role];
  const mainLinks = links.slice(0, -1);
  const settingsLinks = links.slice(-1);

  const handleNavigate = () => {
    if (window.innerWidth < 1024) setCollapsed(true);
  };

  const handleLogout = () => {
    logout();
    toast.info("You have been logged out");
  };

  return (
    <div
      className={`w-20 shrink-0 transition-all duration-300 ${
        collapsed ? "" : "lg:w-72"
      }`}
    >
      {/* Backdrop: only on mobile, only when expanded */}
      {!collapsed && (
        <div
          onClick={() => setCollapsed((prev) => !prev)}
          className="fixed inset-0 top-16 z-30 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] flex-col
        border-r border-slate-200 bg-white transition-all duration-300
        lg:sticky lg:z-30
        ${collapsed ? "w-20" : "w-72 max-w-[85vw] shadow-xl lg:shadow-none"}`}
      >
        <nav
          className={`flex-1 overflow-y-auto overflow-x-hidden py-2 scrollbar-none [&::-webkit-scrollbar]:hidden ${
            collapsed ? "px-3" : "px-4"
          }`}
        >
          <div
            className={`mb-1 flex items-center ${
              collapsed ? "justify-center" : "justify-between pl-3"
            }`}
          >
            {!collapsed && (
              <p className="text-base font-bold uppercase tracking-widest text-slate-400">
                Main Menu
              </p>
            )}

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-slate-200 active:scale-90"
              title={collapsed ? "Expand" : "Collapse"}
            >
              {collapsed ? (
                <FiChevronsRight size={30} />
              ) : (
                <FiChevronsLeft size={30} />
              )}
            </button>
          </div>
          <SidebarLinks
            links={mainLinks}
            collapsed={collapsed}
            onNavigate={handleNavigate}
          />

          <div className="mt-4">
            {collapsed ? (
              <div className="mb-2 border-t border-slate-200" />
            ) : (
              <p className="mb-2 px-3 text-base font-bold uppercase tracking-widest text-slate-400">
                System
              </p>
            )}
            <SidebarLinks
              links={settingsLinks}
              collapsed={collapsed}
              onNavigate={handleNavigate}
            />
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? "Logout" : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-100 ${
                collapsed ? "justify-center px-0" : ""
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 transition group-hover:bg-white">
                <FiLogOut size={18} />
              </div>
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </nav>
      </aside>
    </div>
  );
};

export default DashboardSidebar;
