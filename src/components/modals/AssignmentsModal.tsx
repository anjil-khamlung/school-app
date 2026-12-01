import { FiCalendar, FiPlus, FiTrash2 } from "react-icons/fi";
import InputField from "../inputs/InputField";
import SelectField from "../inputs/SelectField";
import TextArea from "../inputs/TextArea";
import type {
  Assignment,
  AssignmentFormData,
  AssignmentFormErrors,
  AssignmentQuestion,
} from "../../type/AssignmentType";
import { validateAssignment } from "../../lib/utils/validateAssignment";
import { useAssignments } from "../../store/useAssignments";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import type { User } from "../../type/type";
import { useClasses } from "../../store/useClasses";

interface AssignmentModalProps {
  formData: AssignmentFormData;
  setFormData: React.Dispatch<React.SetStateAction<AssignmentFormData>>;
  loadData: () => Promise<void>;
  editingAssignmentId: string | null;
  currentUser: User;
  setEditingAssignmentId: React.Dispatch<React.SetStateAction<string | null>>;
  initial: AssignmentFormData;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  questions: AssignmentQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<AssignmentQuestion[]>>;
  initialQuestions: AssignmentQuestion;
  isAssignmentModalOpen: boolean;
  setIsAssignmentModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  assignments: Assignment[];
}

const AssignmentModal = ({
  formData,
  setFormData,
  loadData,
  editingAssignmentId,
  currentUser,
  setEditingAssignmentId,
  initial,
  setSearch,
  questions,
  setQuestions,
  initialQuestions,
  isAssignmentModalOpen,
  setIsAssignmentModalOpen,
  assignments,
}: AssignmentModalProps) => {
  const {
    updateAssignment,
    addAssignment,
    addAssignmentQuestions,
    updateAssignmentQuestion,
    getAssignmentQuestions,
    deleteAssignmentQuestion,
  } = useAssignments();
  const { getClass, getSubjects, getClasses, classes } = useClasses();
  const [errors, setErrors] = useState<AssignmentFormErrors>({});

  const [classOptions, setClassOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [subjectOptions, setSubjectOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [isLoading, setIsLoading] = useState(false);

  const isSubmitting = useRef(false);

  const closeModal = () => {
    setIsAssignmentModalOpen(false);
    setEditingAssignmentId(null);
    setFormData(initial);
    setSearch("");
    setQuestions([initialQuestions]);
    setErrors({});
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

  //Add  question
  const addQuestion = () => {
    setQuestions((prev) => [...prev, initialQuestions]);
  };

  //Remove  question
  const removeQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  //Update question
  const updateQuestion = (
    index: number,
    field: "question" | "marks",
    value: string | number,
  ) => {
    setQuestions((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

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
        item.classId === formData.classId &&
        item.subjectId === subject.value,
    ),
  );

  //Create or edit assignment
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateAssignment(formData, questions);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    const selectedClass = classes.find(
      (item) =>
        item.classId === formData.classId &&
        item.subjectId === formData.subjectId &&
        item.teacherId === currentUser.id,
    );

    if (!selectedClass) {
      toast.error("Selected class and subject not found");
      return;
    }

    //disable rapid clicks
    if (isSubmitting.current) return;

    isSubmitting.current = true;
    setIsLoading(true);

    try {
      let assignmentId = editingAssignmentId;

      // EDIT
      if (editingAssignmentId !== null) {
        // Find original assignment
        const originalAssignment = assignments.find(
          (item) => item.id === editingAssignmentId,
        );

        // Get original questions from database
        const existingQuestions =
          await getAssignmentQuestions(editingAssignmentId);

        if (!originalAssignment) {
          toast.error("Assignment not found");
          return;
        }

        // Check whether assignment details changed
        const assignmentChanged =
          originalAssignment.title !== formData.title ||
          originalAssignment.classSubjectId !== selectedClass.id ||
          originalAssignment.dueDate !== formData.dueDate ||
          originalAssignment.description !== formData.description;

        // Check whether questions were added, deleted, or edited
        const questionsChanged =
          existingQuestions.length !== questions.length ||
          questions.some((item) => {
            // New question
            if (!item.id) return true;

            const original = existingQuestions.find((q) => q.id === item.id);

            return (
              !original ||
              original.question !== item.question ||
              Number(original.marks) !== Number(item.marks)
            );
          });

        // Stop if nothing changed
        if (!assignmentChanged && !questionsChanged) {
          toast.info("No changes were made");
          closeModal();
          return;
        }

        // Update assignment details only if changed
        if (assignmentChanged) {
          const success = await updateAssignment(editingAssignmentId, {
            title: formData.title,
            classSubjectId: selectedClass.id,
            dueDate: formData.dueDate,
            description: formData.description,
          });

          if (!success) {
            toast.error("Failed to update assignment");
            return;
          }
        }

        // Delete removed questions
        const remainingIds = questions.map((item) => item.id).filter(Boolean);

        const deletedQuestions = existingQuestions.filter(
          (item) => !remainingIds.includes(item.id),
        );

        for (const item of deletedQuestions) {
          if (!item.id) {
            continue;
          }

          const success = await deleteAssignmentQuestion(item.id);

          if (!success) {
            toast.error("Failed to delete question");
            return;
          }
        }

        // Add new questions or update changed questions
        for (const [index, item] of questions.entries()) {
          if (item.id) {
            // Find original question
            const original = existingQuestions.find((q) => q.id === item.id);

            // Update only if question or marks changed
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
            // Add new question
            const success = await addAssignmentQuestions(
              editingAssignmentId,
              item.question,
              item.marks,
              index + 1,
            );

            if (!success) {
              toast.error("Failed to add question");
              return;
            }
          }
        }
      } else {
        // CREATE
        const assignment = await addAssignment({
          title: formData.title,
          classSubjectId: selectedClass.id,
          description: formData.description,
          dueDate: formData.dueDate,
          teacherId: currentUser.id,
        });

        if (!assignment) {
          toast.error("Failed to create assignment");
          return;
        }

        assignmentId = assignment.id;
      }

      // Add or update questions (shared logic)
      for (const [index, item] of questions.entries()) {
        if (item.id) {
          // EDIT existing question
          const success = await updateAssignmentQuestion(
            item.id,
            item.question,
            Number(item.marks),
          );

          if (!success) {
            toast.error("Failed to update question");
            return;
          }
        } else {
          // CREATE new question
          const success = await addAssignmentQuestions(
            assignmentId!,
            item.question,
            item.marks,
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

      loadData();

      // Common cleanup
      closeModal();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      isSubmitting.current = false;
      setIsLoading(false);
    }
  };

  return (
    isAssignmentModalOpen && (
      <div
        className="modal modal-open bg-black/30 backdrop-blur-xs"
        onClick={closeModal}
      >
        <div
          className="modal-box rounded-2xl max-h-[98vh] max-w-2xl overflow-y-auto bg-white"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="w-full text-xl font-bold text-slate-900 text-center">
            {editingAssignmentId !== null
              ? "Edit Assignment"
              : "Create Assignment"}
          </h3>

          <form onSubmit={handleSubmit} className="mt-5">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {/* Title */}
              <InputField
                label="Assignment title"
                type="text"
                name="title"
                value={formData.title}
                setFormData={setFormData}
                placeholder="e.g. Importance of Education"
                error={errors.title}
              />

              {/* Class */}
              <SelectField
                label="Class"
                placeholder="Select class"
                value={formData.classId}
                options={availableClassOptions}
                error={errors.classId}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    classId: value,
                  }))
                }
              />

              {/* Due Date */}
              <div className="relative  cursor-pointer">
                <InputField
                  label="Date"
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  setFormData={setFormData}
                  error={errors.dueDate}
                />

                <FiCalendar
                  className="pointer-events-none absolute right-12 top-2/3 -translate-y-1/2 text-slate-400"
                  size={18}
                />
              </div>

              {/* Subjects */}
              <SelectField
                label="Subjects"
                placeholder="Select subject"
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

              {/* Description */}
              <TextArea
                label="Description"
                name="description"
                value={formData.description}
                setFormData={setFormData}
                placeholder="Assignment description"
                rows={1}
                error={errors.description}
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
                  className="btn btn-sm rounded-xl border-none bg-teal-600 text-white transition-all duration-200  hover:scale-105 active:scale-90 hover:bg-teal-700"
                >
                  <FiPlus size={16} />
                  Add Question
                </button>
              </div>

              <div className="space-y-4">
                {questions.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-semibold text-slate-700">
                        Question {index + 1}
                      </span>

                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(index)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 cursor-pointer active:scale-95"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      )}
                    </div>

                    <textarea
                      name={`question-${index}`}
                      value={item.question}
                      onChange={(e) =>
                        updateQuestion(index, "question", e.target.value)
                      }
                      placeholder="Enter your question..."
                      rows={2}
                      className="textarea textarea-bordered w-full min-h-10 resize-none bg-white"
                    />
                    {/* questin error  */}
                    {errors[`question-${index}`] && (
                      <p className="text-sm text-red-500">
                        {errors[`question-${index}`]}
                      </p>
                    )}

                    <div className="mt-3 flex items-start gap-3">
                      <label className="pt-3 text-sm font-medium text-slate-700">
                        Marks
                      </label>

                      <input
                        name={`marks-${index}`}
                        type="number"
                        value={item.marks}
                        onChange={(e) =>
                          updateQuestion(index, "marks", e.target.value)
                        }
                        className="input input-bordered w-20 bg-white [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                    </div>
                    {/* marks error  */}
                    {errors[`marks-${index}`] && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors[`marks-${index}`]}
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
                disabled={isLoading}
                onClick={closeModal}
                className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  disabled:opacity-50 hover:scale-105 active:scale-95 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 disabled:opacity-50 hover:scale-105 hover:bg-teal-700 active:scale-95"
              >
                {isLoading ? (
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
