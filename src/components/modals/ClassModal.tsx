import { FiPlus } from "react-icons/fi";
import SelectField from "../inputs/SelectField";
import type {
  ClassFormData,
  ClassFormErrors,
  CreateClass,
} from "../../type/classType";
import { validateClass } from "../../lib/utils/validateClass";
import { useEffect, useRef, useState } from "react";
import { useClasses } from "../../store/useClasses";
import { toast } from "react-toastify";
import type { User } from "../../type/type";

interface ClassModalProps {
  formData: ClassFormData;
  setFormData: React.Dispatch<React.SetStateAction<ClassFormData>>;
  time: string[];
  editingClassId: string | null;
  currentUser: User;
  setEditingClassId: React.Dispatch<React.SetStateAction<string | null>>;
  initial: ClassFormData;
  setSearch: React.Dispatch<React.SetStateAction<string | "">>;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const ClassModal = ({
  formData,
  setFormData,
  time,
  editingClassId,
  currentUser,
  setEditingClassId,
  initial,
  setSearch,
  isOpen,
  setIsOpen,
}: ClassModalProps) => {
  const { addClass, updateClass, getClass, getClasses, getSubjects, classes } =
    useClasses();
  const [errors, setErrors] = useState<ClassFormErrors>({});
  const [classOptions, setClassOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [subjectOptions, setSubjectOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [isLoading, setIsLoading] = useState(false);
  const isSubmitting = useRef(false);

  const closeModal = () => {
    setIsOpen(false);
    setEditingClassId(null);
    setFormData(initial);
    setSearch("");
    setErrors({});
  };

  //fetch classes and subjects
  useEffect(() => {
    const loadOptions = async () => {
      const classes = await getClass();
      const subjects = await getSubjects();

      setClassOptions(
        classes.map((item) => ({
          label: item.className,
          value: item.id,
        })),
      );

      setSubjectOptions(
        subjects.map((item) => ({
          label: item.subjectName,
          value: item.id,
        })),
      );
    };

    loadOptions();
    getClasses();
  }, [getClass, getSubjects, getClasses]);

  // filter subjects
  const availableSubjectOptions = subjectOptions.filter(
    (subject) =>
      !classes.some(
        (item) =>
          item.id !== editingClassId &&
          item.classId === formData.classId &&
          item.subjectId === subject.value,
      ),
  );

  // Filter time
  const availableTimeOptions = time.filter(
    (time) =>
      !classes.some(
        (item) =>
          item.id !== editingClassId &&
          item.classId === formData.classId &&
          item.time === time,
      ),
  );

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validation
    const validationErrors = validateClass(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Prevent rapid clicks
    if (isSubmitting.current) return;

    isSubmitting.current = true;
    setIsLoading(true);

    try {
      // EDIT
      if (editingClassId !== null) {
        // Find the original class
        const originalClass = classes.find(
          (cls) => cls.id === editingClassId,
        );

        // Check whether any field has changed
        const hasChanges =
          originalClass &&
          (originalClass.classId !== formData.classId ||
            originalClass.subjectId !== formData.subjectId ||
            originalClass.time !== formData.time);

        // Stop if no changes were made
        if (!hasChanges) {
          toast.info("No changes were made");
          closeModal();
          return;
        }

        const success = await updateClass(editingClassId, {
          classId: formData.classId,
          subjectId: formData.subjectId,
          time: formData.time,
        });

        if (!success) {
          toast.error("Failed to update class");
          return;
        }

        toast.success("Class updated successfully");
      } else {
        // CREATE
        const newClass: CreateClass = {
          classId: formData.classId,
          subjectId: formData.subjectId,
          time: formData.time,
          teacherId: currentUser.id,
        };

        const success = await addClass(newClass);

        if (!success) {
          toast.error("Failed to create a class");
          return;
        }

        toast.success("Class created successfully");
      }

      // Reset after successful create or edit
      closeModal();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      // Allow another submission
      isSubmitting.current = false;
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Modal */}
      {isOpen && (
        <div
          className="modal modal-open bg-black/30 backdrop-blur-xs"
          onClick={() => {
            closeModal();
          }}
        >
          <div
            className="modal-box max-w-2xl rounded-2xl overflow-visible bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-slate-900 text-center">
              {editingClassId !== null ? "Edit Class" : "Create New Class"}
            </h3>

            <form onSubmit={handleSubmit} className="mt-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Class"
                  placeholder="Select Class"
                  value={formData.classId}
                  options={classOptions}
                  error={errors.classId}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      classId: value,
                    }))
                  }
                />

                <SelectField
                  label="Subject"
                  placeholder="Select Subject"
                  value={formData.subjectId}
                  options={availableSubjectOptions}
                  error={errors.subjectId}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      subjectId: value,
                    }))
                  }
                />

                <SelectField
                  label="Time"
                  placeholder="Select Time"
                  value={formData.time}
                  options={availableTimeOptions}
                  error={errors.time}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      time: value,
                    }))
                  }
                />
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={closeModal}
                  className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  active:scale-95 hover:scale-105  hover:bg-slate-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200  hover:scale-105 active:scale-95 hover:bg-teal-700"
                >
                  {isLoading ? (
                    <span className="loading loading-spinner loading-sm"></span>
                  ) : (
                    <FiPlus size={17} />
                  )}

                  {editingClassId !== null ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ClassModal;
