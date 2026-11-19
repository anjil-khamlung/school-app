import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FiBell, FiCalendar, FiClock, FiUser } from "react-icons/fi";
import { useAnnouncements } from "../store/useAnnouncements";
import Loader from "../components/Loader";
import BackLink from "../components/BackLink";

const AnnouncementDetails = () => {
  const { id } = useParams();
  const { announcements, getAnnouncements } = useAnnouncements();
  const [loading, setLoading] = useState(announcements.length === 0);

  // Fetch only if the store is empty
  useEffect(() => {
    if (announcements.length > 0) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        await getAnnouncements();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <Loader />;

  const announcement = announcements.find((item) => item.id === id);

  // Not found
  if (!announcement) {
    return (
      <div className="mx-auto w-full max-w-3xl p-2 lg:p-4">
        <BackLink text="Back to announcements" />
        
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FiBell size={24} />
          </div>
          <h2 className="mt-4 font-bold text-slate-900">
            Announcement not found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            It may have been deleted or the link is incorrect.
          </p>
        </div>
      </div>
    );
  }

  const date = new Date(announcement.date);

  const formattedDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTime = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto w-full max-w-3xl p-2 lg:p-4">
      <BackLink text="Back to announcements" />

      <article className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header */}
        <header className="border-b border-slate-100 px-6 py-6 sm:px-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <FiBell size={22} />
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {announcement.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <FiUser size={15} className="text-slate-400" />
              {announcement.createdBy}
            </span>
            <span className="flex items-center gap-1.5">
              <FiCalendar size={15} className="text-slate-400" />
              {formattedDate}
            </span>
            <span className="flex items-center gap-1.5">
              <FiClock size={15} className="text-slate-400" />
              {formattedTime}
            </span>
          </div>
        </header>

        {/* Message */}
        <div className="px-6 py-6 sm:px-8">
          <p className="whitespace-pre-wrap wrap-break-word text-base leading-7 text-slate-700">
            {announcement.message}
          </p>
        </div>
      </article>
    </div>
  );
};

export default AnnouncementDetails;
