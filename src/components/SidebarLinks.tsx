import { NavLink } from "react-router-dom";
import type { SidebarLink } from "../type/type";

interface SidebarLinksProps {
  links: SidebarLink[];
  collapsed?: boolean;
  onNavigate?: () => void;
}

const SidebarLinks = ({ links, collapsed = false, onNavigate }: SidebarLinksProps) => (
  <div className="flex flex-col gap-2">
    {links.map(({ path, name, icon: Icon, end }) => (
      <NavLink
        key={path}
        to={path}
        end={end}
        title={collapsed ? name : undefined}
        onClick={onNavigate}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-xl p-3 text-sm font-medium transition ${
            collapsed ? "justify-center px-0" : ""
          } ${
            isActive
              ? "bg-teal-100 text-teal-700"
              : "text-slate-600 hover:bg-slate-200 hover:text-teal-600"
          }`
        }
      >
        {({ isActive }) => (
          <>
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all ${
                isActive
                  ? "bg-teal-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-500 group-hover:bg-teal-50 group-hover:text-teal-600"
              }`}
            >
              <Icon size={18} />
            </div>
            {!collapsed && <span className="truncate">{name}</span>}
          </>
        )}
      </NavLink>
    ))}
  </div>
);

export default SidebarLinks;