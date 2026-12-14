import { FiCalendar, FiPlus, FiTrash2 } from "react-icons/fi";
import InputField from "../inputs/InputField";
import SelectField from "../inputs/SelectField";
import TextArea from "../inputs/TextArea";
import type {
  Assignment,
  AssignmentFormData,
  AssignmentQuestion,
} from "../../type/AssignmentType";
import { useAssignments } from "../../store/useAssignments";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import type { User } from "../../type/type";
import { useClasses } from "../../store/useClasses";
import { useFieldArray, useForm } from "react-hook-form";
import {
  validateClass,
  validateSubject,
  validateTitle,
  validateDueDate,
  validateDescription,
  validateQuestion,
  validateMarks,
} from "../../lib/utils/validateAssignment";

interface AssignmentModalProps {
  loadData: () => Promise<void>;
  editingAssignmentId: string | null;
  currentUser: User;
  setEditingAssignmentId: React.Dispatch<React.SetStateAction<string | null>>;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  initialQuestions: AssignmentQuestion;
  isAssignmentModalOpen: boolean;
  setIsAssignmentModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  assignments: Assignment[];
}

const initial: AssignmentFormData = {
  title: "",
  classId: "",
  subjectId: "",
  dueDate: "",
  description: "",
  questions: [
    {
      question: "",
      marks: 25,
    },
  ],
};

const AssignmentModal = ({
  loadData,
  editingAssignmentId,
  currentUser,
  setEditingAssignmentId,
  setSearch,
  initialQuestions,
  isAssignmentModalOpen,
  setIsAssignmentModalOpen,
  assignments,
}: AssignmentModalProps) => {
  const {
    register,
    control,
    handleSubmit: submitForm,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AssignmentFormData>({
    defaultValues: initial,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
    keyName: "fieldId",
  });

  const {
    updateAssignment,
    addAssignment,
    addAssignmentQuestions,
    updateAssignmentQuestion,
    getAssignmentQuestions,
    deleteAssignmentQuestion,
  } = useAssignments();
  const { getClass, getSubjects, getClasses, classes } = useClasses();

  const [classOptions, setClassOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [subjectOptions, setSubjectOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const closeModal = () => {
    setIsAssignmentModalOpen(false);
    setEditingAssignmentId(null);
    reset(initial);
    setSearch("");
  };

  // fetch classes and subjects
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

  // Load assignment details when editing and populate the form.
  useEffect(() => {
    if (!isAssignmentModalOpen) return;

    const loadAssignment = async () => {
      if (!editingAssignmentId) {
        reset({
          ...initial,
          questions: [{ ...initialQuestions }],
        });
        return;
      }

      // Find the selected assignment
      const assignment = assignments.find(
        (item) => item.id === editingAssignmentId,
      );

      if (!assignment) return;

      // Fetch existing assignment questions
      const existingQuestions =
        await getAssignmentQuestions(editingAssignmentId);

      // Populate React Hook Form with existing assignment data
      reset({
        title: assignment.title,
        classId: assignment.classes?.classId ?? "",
        subjectId: assignment.classes?.subjectId ?? "",
        dueDate: assignment.dueDate,
        description: assignment.description ?? "",
        questions: existingQuestions,
      });
    };

    loadAssignment();
  }, [
    isAssignmentModalOpen,
    editingAssignmentId,
    assignments,
    getAssignmentQuestions,
    reset,
    initialQuestions,
  ]);

  const addQuestion = () => {
    append(initialQuestions);
  };

  const removeQuestion = (index: number) => {
    remove(index);
  };

  const selectedClassId = watch("classId");

  //classes that are created by user
  const availableClassOptions = classOptions.filter((classItem) =>
    classes.some(
      (item) =>
        item.classId === classItem.value && item.teacherId === currentUser.id,
    ),
  );

  //subjects that are creatd by user
  const availableSubjectOptions = subjectOptions.filter((subject) =>
    classes.some(
      (item) =>
        item.teacherId === currentUser.id &&
        item.classId === selectedClassId &&
        item.subjectId === subject.value,
    ),
  );

  //Create or edit assignment
  const onSubmit = async (data: AssignmentFormData) => {
    const selectedClass = classes.find(
      (item) =>
        item.classId === data.classId &&
        item.subjectId === data.subjectId &&
        item.teacherId === currentUser.id,
    );

    if (!selectedClass) {
      toast.error("Selected class and subject not found");
      return;
    }

    try {
      let assignmentId = editingAssignmentId;

      // EDIT ASSIGNMENT
      if (editingAssignmentId !== null) {
        const originalAssignment = assignments.find(
          (item) => item.id === editingAssignmentId,
        );

        if (!originalAssignment) {
          toast.error("Assignment not found");
          return;
        }

        const existingQuestions =
          await getAssignmentQuestions(editingAssignmentId);

        // Check whether assignment details changed
        const assignmentChanged =
          originalAssignment.title !== data.title ||
          originalAssignment.classSubjectId !== selectedClass.id ||
          originalAssignment.dueDate !== data.dueDate ||
          originalAssignment.description !== data.description;

        // Check whether questions changed
        const questionsChanged =
          existingQuestions.length !== data.questions.length ||
          data.questions.some((item) => {
            if (!item.id) return true;

            const original = existingQuestions.find(
              (question) => question.id === item.id,
            );

            return (
              !original ||
              original.question !== item.question ||
              Number(original.marks) !== Number(item.marks)
            );
          });

        if (!assignmentChanged && !questionsChanged) {
          toast.info("No changes were made");
          closeModal();
          return;
        }

        // Update assignment details
        if (assignmentChanged) {
          const success = await updateAssignment(editingAssignmentId, {
            title: data.title,
            classSubjectId: selectedClass.id,
            dueDate: data.dueDate,
            description: data.description,
          });

          if (!success) {
            toast.error("Failed to update assignment");
            return;
          }
        }

        // Delete removed questions
        const remainingIds = new Set(
          data.questions
            .map((item) => item.id)
            .filter((id): id is string => Boolean(id)),
        );

        const deletedQuestions = existingQuestions.filter(
          (item) => item.id && !remainingIds.has(item.id),
        );

        for (const item of deletedQuestions) {
          if (!item.id) continue;

          const success = await deleteAssignmentQuestion(item.id);

          if (!success) {
            toast.error("Failed to delete question");
            return;
          }
        }

        // Update existing questions or insert new questions
        for (const [index, item] of data.questions.entries()) {
          if (item.id) {
            const original = existingQuestions.find(
              (question) => question.id === item.id,
            );

            if (
              original &&
              (original.question !== item.question ||
                Number(original.marks) !== Number(item.marks))
            ) {
              const success = await updateAssignmentQuestion(
                item.id,
                item.question,
                Number(item.marks),
              );

              if (!success) {
                toast.error("Failed to update question");
                return;
              }
            }
          } else {
            const success = await addAssignmentQuestions(
              editingAssignmentId,
              item.question,
              Number(item.marks),
              index + 1,
            );

            if (!success) {
              toast.error("Failed to add question");
              return;
            }
          }
        }
      } else {
        // CREATE ASSIGNMENT
        const assignment = await addAssignment({
          title: data.title,
          classSubjectId: selectedClass.id,
          description: data.description,
          dueDate: data.dueDate,
          teacherId: currentUser.id,
        });

        if (!assignment) {
          toast.error("Failed to create assignment");
          return;
        }

        assignmentId = assignment.id;

        // Insert assignment questions
        for (const [index, item] of data.questions.entries()) {
          const success = await addAssignmentQuestions(
            assignmentId,
            item.question,
            Number(item.marks),
            index + 1,
          );

          if (!success) {
            toast.error("Failed to add question");
            return;
          }
        }
      }

      toast.success(
        editingAssignmentId !== null
          ? "Assignment updated successfully"
          : "Assignment created successfully",
      );

      await loadData();
      closeModal();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  return (
    isAssignmentModalOpen && (
      <div
        className="modal modal-open bg-black/30 backdrop-blur-xs"
        onClick={closeModal}
      >
        <div
          className="modal-box rounded-2xl max-h-[98vh] max-w-2xl overflow-y-auto scrollbar-hide bg-white"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="w-full text-xl font-bold text-slate-900 text-center">
            {editingAssignmentId !== null
              ? "Edit Assignment"
              : "Create Assignment"}
          </h3>

          <form onSubmit={submitForm(onSubmit)} className="mt-5">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {/* Title */}
              <InputField
                label="Assignment title"
                type="text"
                name="title"
                register={register}
                rules={{
                  validate: validateTitle,
                }}
                placeholder="e.g. Importance of Education"
                error={errors.title?.message}
              />

              {/* Class */}
              <SelectField<AssignmentFormData>
                label="Class"
                name="classId"
                control={control}
                rules={{
                  validate: validateClass,
                }}
                placeholder="Select class"
                options={availableClassOptions}
                error={errors.classId?.message}
              />

              {/* Due Date */}
              <div className="relative min-h-25 cursor-pointer">
                <InputField
                  label="Date"
                  type="date"
                  name="dueDate"
                  register={register}
                  rules={{
                    validate: validateDueDate,
                  }}
                  error={errors.dueDate?.message}
                />

                <FiCalendar
                  className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
              </div>

              {/* Subjects */}
              <SelectField<AssignmentFormData>
                label="Subjects"
                name="subjectId"
                control={control}
                rules={{
                  validate: validateSubject,
                }}
                placeholder="Select subject"
                options={availableSubjectOptions}
                error={errors.subjectId?.message}
              />

              {/* Description */}
              <TextArea
                label="Description"
                name="description"
                register={register}
                rules={{
                  validate: validateDescription,
                }}
                placeholder="Assignment description"
                rows={1}
                error={errors.description?.message}
              />
            </div>

            {/* Questions */}
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900">Questions</h4>
                  <p className="text-sm text-slate-500">
                    Add questions for this assignment.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addQuestion}
                  className="btn btn-sm rounded-xl border-none bg-teal-600 text-white hover:bg-teal-700"
                >
                  <FiPlus size={16} />
                  Add Question
                </button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div
                    key={field.fieldId}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-semibold text-slate-700">
                        Question {index + 1}
                      </span>

                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(index)}
                          className="cursor-pointer rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      )}
                    </div>

                    <TextArea<AssignmentFormData>
                      name={`questions.${index}.question`}
                      register={register}
                      rules={{
                        validate: validateQuestion,
                      }}
                      placeholder="Enter your question..."
                      rows={2}
                      error={errors.questions?.[index]?.question?.message}
                    />

                    <div className="mt-3 flex items-start gap-3">
                      <label className="pt-3 text-sm font-medium text-slate-700">
                        Marks
                      </label>

                      <input
                        type="number"
                        {...register(`questions.${index}.marks`, {
                          valueAsNumber: true,
                          validate: validateMarks,
                        })}
                        className={`input input-bordered border-slate-200 w-17 bg-white focus:outline-none focus:ring-1 ${
                          errors.questions?.[index]?.marks
                            ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                            : "focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                        }`}
                      />
                    </div>
                    {errors.questions?.[index]?.marks?.message && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.questions[index].marks.message}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="modal-action">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={closeModal}
                className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  disabled:opacity-50 hover:scale-105 active:scale-95 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 disabled:opacity-50 hover:scale-105 hover:bg-teal-700 active:scale-95"
              >
                {isSubmitting ? (
                  <span className="loading loading-spinner  loading-sm "></span>
                ) : (
                  <FiPlus size={17} />
                )}

                {editingAssignmentId !== null ? "Save Changes" : "Create"}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
};

export default AssignmentModal;
