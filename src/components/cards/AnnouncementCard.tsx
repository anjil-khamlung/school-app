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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <Link
          to={`/${currentUser?.role}/announcements/${announcement.id}`}
          className="flex h-12 w-12 text-xl cursor-pointer items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-all duration-200 active:scale-95 hover:scale-105 hover:bg-teal-600 hover:text-white "
        >
          <FiBell />
        </Link>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">{announcement.title}</h2>

              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                <FiCalendar size={13} />

                <span>
                  {new Date(announcement.date).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>

                {announcement.createdBy && (
                  <>
                    <span>•</span>
                    <span>By {announcement.createdBy}</span>
                  </>
                )}
              </div>
            </div>

            {/* Admin can delete */}
            {isAdmin && (
              <div className="flex items-center gap-2">
                {/* Edit */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleEdit(announcement.id);
                  }}
                  className="btn min-w-0 flex-1  rounded-xl border-none bg-orange-50 text-orange-600 transition-all duration-200  hover:scale-105 active:scale-95 hover:bg-orange-200"
                >
                  <FiEdit2 size={14} className="shrink-0" />
                  Edit
                </button>

                {/* Delete */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDeleteClick(announcement.id);
                  }}
                  className="btn min-w-0 flex-1 gap-2 rounded-xl border-none bg-red-50 text-red-600 transition-all duration-200  hover:scale-105 active:scale-95  hover:bg-red-200"
                >
                  <FiTrash2 size={14} className="shrink-0" />
                  Delete
                </button>
              </div>
            )}
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600 line-clamp-2">
            {announcement.message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementCard;
