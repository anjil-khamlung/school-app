import { FiBell, FiCalendar, FiEdit2, FiTrash2 } from "react-icons/fi";

import type { Announcement } from "../../type/AnnouncementType";
import { Link } from "react-router-dom";
import { useSchoolStore } from "../../store/useSchoolStore";

interface AnnouncementCardProps {
  announcement: Announcement;
  isAdmin: boolean;
  handleEdit: (AnnouncementId: string) => void;
  handleDeleteClick: (announcementId: string) => void;
}

const AnnouncementCard = ({
  announcement,
  isAdmin,
  handleEdit,
  handleDeleteClick,
}: AnnouncementCardProps) => {
  const { currentUser } = useSchoolStore();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Icon */}
        <Link
          to={`/${currentUser?.role}/announcements/${announcement.id}`}
          aria-label={`Open announcement: ${announcement.title}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-lg text-teal-600 transition-all duration-200 hover:scale-105 hover:bg-teal-600 hover:text-white active:scale-95 sm:h-12 sm:w-12 sm:text-xl"
        >
          <FiBell />
        </Link>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="wrap-break-word font-bold text-slate-900">
                <Link
                  to={`/${currentUser?.role}/announcements/${announcement.id}`}
                  className="transition hover:text-teal-600"
                >
                  {announcement.title}
                </Link>
              </h2>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                <FiCalendar size={13} className="shrink-0" />

                <span>
                  {new Date(announcement.date).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>

                {announcement.createdBy && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>By {announcement.createdBy}</span>
                  </>
                )}
              </div>
            </div>

            {/* Admin actions */}
            {isAdmin && (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(announcement.id)}
                  className="btn btn-sm flex-1 gap-2 rounded-xl border-none bg-orange-50 text-orange-600 transition-all duration-200 hover:scale-105 hover:bg-orange-200 active:scale-95 sm:flex-none"
                >
                  <FiEdit2 size={14} className="shrink-0" />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteClick(announcement.id)}
                  className="btn btn-sm flex-1 gap-2 rounded-xl border-none bg-red-50 text-red-600 transition-all duration-200 hover:scale-105 hover:bg-red-200 active:scale-95 sm:flex-none"
                >
                  <FiTrash2 size={14} className="shrink-0" />
                  Delete
                </button>
              </div>
            )}
          </div>

          <p className="mt-3 line-clamp-2 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-600 sm:mt-4">
            {announcement.message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementCard;
