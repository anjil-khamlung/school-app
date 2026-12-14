import { FiMail, FiUser } from "react-icons/fi";
import type { Role, User } from "../type/type";
import { useSchoolStore } from "../store/useSchoolStore";

type TeacherUser = User & {
  classes?: string[];
};

interface UsersTableProps {
  users: (User | TeacherUser)[];
  totalUsers: number;
  role?: Role;
  forDisplay: "student" | "teacher";
}

const UsersTable = ({
  users,
  totalUsers,
  role,
  forDisplay,
}: UsersTableProps) => {
  const { currentUser } = useSchoolStore();
  const isTeacher = currentUser?.role === "teacher";
  const isAdmin = currentUser?.role === "admin";
  const showEmail = role !== "student";

  const getUserDisplay = (user: User | TeacherUser) =>
    forDisplay === "student"
      ? user.class?.className || "Not Assigned"
      : (user as TeacherUser).classes?.join(", ") || "No Classes";

  const UserAvatar = ({ name }: { name: string }) => (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-teal-600 to-emerald-600 font-semibold text-white">
      {name?.charAt(0).toUpperCase() || "U"}
    </div>
  );

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Empty state */}
      {users.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FiUser size={24} />
          </div>

          <h2 className="mt-4 font-bold text-slate-900">No users found</h2>

          <p className="mt-1 text-sm text-slate-500">
            {totalUsers === 0 && isTeacher
              ? "You haven't created any classes to show students yet."
              : isAdmin
                ? "No users have been registered yet."
                : "Try changing your search."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile view */}
          <div className="divide-y divide-slate-100 md:hidden">
            {users.map((user) => (
              <div key={user.id} className="p-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.name} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-800">
                      {user.name}
                    </p>

                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                      <FiMail size={14} />
                      <span className="truncate">{user.email}</span>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                    {user.role}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {forDisplay === "student" ? "Class" : "Classes"}
                  </span>

                  <span className="max-w-[65%] truncate text-right text-sm font-medium text-slate-600">
                    {getUserDisplay(user)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop view */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full table-fixed">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-4 pl-10 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    User
                  </th>

                  {showEmail && (
                    <th className="py-4 pl-10 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Email
                    </th>
                  )}

                  <th className="py-4 pl-10 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    Role
                  </th>

                  <th className="py-4 pl-10 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    {forDisplay === "student" ? "Class" : "Classes"}
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-teal-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={user.name} />

                        <p className="font-semibold text-slate-800">
                          {user.name}
                        </p>
                      </div>
                    </td>

                    {showEmail && (
                      <td className="py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <FiMail size={15} className="shrink-0"/>
                          {user.email}
                        </div>
                      </td>
                    )}

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {getUserDisplay(user)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default UsersTable;
