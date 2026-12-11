import { FiPlus } from "react-icons/fi";
import TextArea from "../inputs/TextArea";
import InputField from "../inputs/InputField";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import { validateAnnouncementMessage, validateAnnouncementTitle } from "../../lib/utils/validateAnnouncement";
import type { AnnouncementFormData } from "../../type/AnnouncementType";


type AnnouncementModalProps = {
  isOpen: boolean;
  onClose: () => void;
  register: UseFormRegister<AnnouncementFormData>;
  errors: FieldErrors<AnnouncementFormData>;
  handleSubmit: React.FormEventHandler<HTMLFormElement>;
  editingAnnouncementId: string | null;
  isLoading: boolean;
};

const AnnouncementModal = ({
  isOpen,
  onClose,
  register,
  errors,
  handleSubmit,
  editingAnnouncementId,
  isLoading,
}: AnnouncementModalProps) => {
  if (!isOpen) return null;

  const isEditing = editingAnnouncementId !== null;

  return (
    <div className="modal modal-open bg-black/30 backdrop-blur-xs p-3 sm:p-4">
      <div className="modal-box w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 shadow-xl">
        {/* Header */}
        <div className="mb-2">
          <h2 className="text-lg font-bold text-slate-900 text-center">
            {isEditing ? "Edit Announcement" : "Create Announcement"}
          </h2>
        </div>

        <p className="text-sm text-slate-500">
          Share an important update with students and teachers.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <InputField
            label="Title"
            type="text"
            name="title"
            register={register}
            rules={{
              validate:validateAnnouncementTitle,
            }}
            placeholder="Enter announcement title"
            error={errors.title?.message}
          />

          <TextArea
            label="Message"
            name="message"
            register={register}
            rules={{
              validate: validateAnnouncementMessage,
            }}
            placeholder="Write your announcement..."
            rows={6}
            error={errors.message?.message}
          />

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isLoading}
              onClick={onClose}
              className="btn w-full sm:w-auto bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200 hover:bg-slate-200 hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="btn w-full sm:w-auto border-none rounded-xl text-white transition-all duration-200 hover:scale-105 active:scale-95 bg-teal-600 hover:bg-teal-700 disabled:opacity-50"
            >
              {isLoading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <FiPlus size={17} />
              )}
              {isEditing ? "Save Changes" : "Create"}
            </button>
          </div>
        </form>
      </div>

      {/* Backdrop */}
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
};

export default AnnouncementModal;
