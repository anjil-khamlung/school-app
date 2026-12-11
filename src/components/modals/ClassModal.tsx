import { FiPlus } from "react-icons/fi";
import SelectField from "../inputs/SelectField";
import type { ClassFormData, CreateClass } from "../../type/classType";
import { useEffect, useState } from "react";
import { useClasses } from "../../store/useClasses";
import { toast } from "react-toastify";
import type { User } from "../../type/type";
import { useForm, type SubmitHandler } from "react-hook-form";
import { time } from "../../data/classTimeOptions";
import { validateClass } from "../../lib/utils/validateClass";

interface ClassModalProps {
  editingClassId: string | null;
  currentUser: User;
  setEditingClassId: React.Dispatch<React.SetStateAction<string | null>>;
  setSearch: React.Dispatch<React.SetStateAction<string | "">>;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const ClassModal = ({
  editingClassId,
  currentUser,
  setEditingClassId,
  setSearch,
  isOpen,
  setIsOpen,
}: ClassModalProps) => {
  const initial: ClassFormData = {
    classId: "",
    subjectId: "",
    time: "",
  };

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ClassFormData>({
    defaultValues: initial,
    mode: "onBlur",
    reValidateMode: "onChange",
  });
  const { addClass, updateClass, getClass, getClasses, getSubjects, classes } =
    useClasses();
  const [classOptions, setClassOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [subjectOptions, setSubjectOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const closeModal = () => {
    setIsOpen(false);
    setEditingClassId(null);
    reset(initial);
    setSearch("");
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

  // Reset form values whenever the modal opens or the selected class changes
  useEffect(() => {
    if (!isOpen) return;

    // EDIT: Populate the form with the selected class's existing values
    if (editingClassId) {
      const selectedClass = classes.find((item) => item.id === editingClassId);

      if (selectedClass) {
        reset({
          classId: selectedClass.classId,
          subjectId: selectedClass.subjectId,
          time: selectedClass.time,
        });
      }
    } else {
      reset(initial);
    }
  }, [isOpen, editingClassId, classes, reset]);

  // Watch the selected class ID and update whenever the class selection changes
  const selectedClassId = watch("classId");

  // filter subjects
  const availableSubjectOptions = subjectOptions.filter(
    (subject) =>
      !classes.some(
        (item) =>
          item.id !== editingClassId &&
          item.classId === selectedClassId &&
          item.subjectId === subject.value,
      ),
  );

  // Filter time
  const availableTimeOptions = time.filter(
    (time) =>
      !classes.some(
        (item) =>
          item.id !== editingClassId &&
          item.classId === selectedClassId &&
          item.time === time,
      ),
  );

  // Handle form submission for creating a new class or updating an existing class
  const onSubmit: SubmitHandler<ClassFormData> = async (formData) => {
    try {
      // EDIT
      if (editingClassId !== null) {
        const originalClass = classes.find((cls) => cls.id === editingClassId);

        const hasChanges =
          originalClass &&
          (originalClass.classId !== formData.classId ||
            originalClass.subjectId !== formData.subjectId ||
            originalClass.time !== formData.time);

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

      closeModal();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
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

            <form onSubmit={handleSubmit(onSubmit)} className="mt-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField<ClassFormData>
                  label="Class"
                  name="classId"
                  control={control}
                  rules={{
                    validate: (value) => validateClass(value, classOptions),
                  }}
                  options={classOptions}
                  placeholder="Select class"
                  error={errors.classId?.message}
                />

                <SelectField<ClassFormData>
                  label="Subject"
                  name="subjectId"
                  control={control}
                  rules={{
                    validate: (value) =>
                      validateClass(value, availableSubjectOptions),
                  }}
                  options={availableSubjectOptions}
                  placeholder="Select subject"
                  error={errors.subjectId?.message}
                />

                <SelectField<ClassFormData>
                  label="Time"
                  name="time"
                  control={control}
                  rules={{
                    validate: (value) =>
                      validateClass(value, availableTimeOptions),
                  }}
                  options={availableTimeOptions}
                  placeholder="Select time"
                  error={errors.time?.message}
                />
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={closeModal}
                  className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  active:scale-95 hover:scale-105  hover:bg-slate-200  disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200  hover:scale-105 active:scale-95 hover:bg-teal-700 disabled:opacity-50"
                >
                  {isSubmitting ? (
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
