import { FiBell, FiPlus } from "react-icons/fi";
import ConfirmModal from "../../components/modals/ConfirmModal";
import { useSchoolStore } from "../../store/useSchoolStore";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useAnnouncements } from "../../store/useAnnouncements";
import AnnouncementCard from "../../components/cards/AnnouncementCard";
import type {
  AnnouncementFormErrors,
  CreateAnnouncement,
} from "../../type/AnnouncementType";
import { validateAnnouncement } from "../../lib/utils/validateAnnouncement";
import AnnouncementModal from "../../components/modals/AnnouncementModal";
import Loader from "../../components/Loader";

const Announcements = () => {
  const { currentUser } = useSchoolStore();
  const {
    announcements,
    getAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useAnnouncements();

  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    string | null
  >(null);
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<
    string | null
  >(null);
  const [errors, setErrors] = useState<AnnouncementFormErrors>({});
  const isSubmitting = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const isAdmin = currentUser?.role === "admin";

  const initial = {
    title: "",
    message: "",
  };

  const [formData, setFormData] = useState(initial);

  const closeModal = () => {
    setIsAnnouncementModalOpen(false);
    setEditingAnnouncementId(null);
    setFormData(initial);
    setErrors({});
  };

  //fetch announcements
  useEffect(() => {
    setLoading(true);
    const loadData = async () => {
      try {
        await getAnnouncements();
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [getAnnouncements]);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validation
    const validationErrors = validateAnnouncement(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    // Prevent rapid clicks
    if (isSubmitting.current) return;

    isSubmitting.current = true;
    setIsLoading(true);

    try {
      let success: boolean;

      if (editingAnnouncementId !== null) {
        // Find the original announcement
        const originalAnnouncement = announcements.find(
          (item) => item.id === editingAnnouncementId,
        );

        if (!originalAnnouncement) return;

        // Check whether any field has changed
        const hasChanges =
          originalAnnouncement.title !== formData.title.trim() ||
          originalAnnouncement.message !== formData.message.trim();

        // Stop if nothing has changed
        if (!hasChanges) {
          toast.info("No changes were made");
          closeModal();
          return;
        }

        // EDIT
        success = await updateAnnouncement(editingAnnouncementId, {
          title: formData.title,
          message: formData.message,
        });

        if (!success) {
          toast.error("Failed to update announcement");
          return;
        }

        toast.success("Announcement updated successfully");
      } else {
        // CREATE
        const newAnnouncement: CreateAnnouncement = {
          title: formData.title,
          message: formData.message,
          createdBy: currentUser!.name,
          date: new Date(),
        };

        success = await addAnnouncement(newAnnouncement);

        if (!success) {
          toast.error("Failed to add announcement");
          return;
        }

        toast.success("Announcement created successfully");
      }

      // Common reset after successful create or edit
      closeModal();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      isSubmitting.current = false;
      setIsLoading(false);
    }
  };

  // edit announcement
  const handleEdit = (announcementId: string) => {
    const announcement = announcements.find(
      (item) => item.id === announcementId,
    );

    if (!announcement) return;

    setEditingAnnouncementId(announcementId);

    setFormData({
      title: announcement.title,
      message: announcement.message,
    });

    setIsAnnouncementModalOpen(true);
  };

  // delete announcement
  const confirmDelete = async () => {
    if (!selectedAnnouncementId) return;

    const success = await deleteAnnouncement(selectedAnnouncementId);

    if (!success) {
      toast.error("Failed to delete Announcement");
      return;
    }
    setSelectedAnnouncementId(null);

    toast.success("Announcement deleted successfully");
  };

  //Form toggle
  const handleFormToggle = () => {
    if (isAnnouncementModalOpen) {
      // Cancel
      setFormData(initial);
      setEditingAnnouncementId(null);
      setIsAnnouncementModalOpen(false);
    } else {
      // Open create form
      setFormData(initial);
      setEditingAnnouncementId(null);
      setIsAnnouncementModalOpen(true);
    }
  };

  // loading spinner
  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl p-2 lg:p-4">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-600">
              {isAdmin ? "Administration" : "School Updates"}
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Announcements
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {isAdmin
                ? "Create and manage school announcements."
                : "View the latest school announcements."}
            </p>
          </div>

          {/* Admin only */}
          {isAdmin && (
            <button
              type="button"
              onClick={handleFormToggle}
              className="btn rounded-xl border-none bg-teal-600 text-sm text-white transition-all duration-200  hover:scale-105 active:scale-95 hover:bg-teal-700"
            >
              <FiPlus size={18} />
              Create
            </button>
          )}
        </div>

        {/* Create Form - Admin only */}
        {isAdmin && (
          <AnnouncementModal
            isLoading={isLoading}
            isOpen={isAnnouncementModalOpen}
            onClose={closeModal}
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            handleSubmit={handleSubmit}
            editingAnnouncementId={editingAnnouncementId}
          />
        )}

        {/* Announcements */}
        <div className="mt-8 space-y-4">
          {announcements.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FiBell size={24} />
              </div>

              <h2 className="mt-4 font-bold text-slate-900">
                No announcements
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                There are no announcements available yet.
              </p>
            </div>
          ) : (
            announcements
              .filter(
                (announcement) => announcement.id !== editingAnnouncementId,
              )
              .map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  announcement={announcement}
                  isAdmin={isAdmin}
                  handleEdit={handleEdit}
                  handleDeleteClick={(announcementId) => {
                    setSelectedAnnouncementId(announcementId);
                  }}
                />
              ))
          )}
        </div>
      </div>

      {/* confirm delete  */}
      {selectedAnnouncementId && (
        <ConfirmModal
          type="delete"
          confirmButtonText="Delete"
          title="Delete announcement?"
          message="Are you sure you want to delete this announcement? This action cannot be undone."
          onCancel={() => {
            setSelectedAnnouncementId(null);
          }}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
};

export default Announcements;
