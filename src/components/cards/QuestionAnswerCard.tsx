import type {
  AssignmentAnswer,
  AssignmentQuestion,
  StudentAnswerForm,
  TeacherMarksForm,
} from "../../type/AssignmentType";
import TextArea from "../inputs/TextArea";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

interface QuestionAnswerCardProps {
  questions: AssignmentQuestion[];
  mode: "student" | "teacher";
  errors?: FieldErrors<StudentAnswerForm>;

  // Student props
  register?: UseFormRegister<StudentAnswerForm>;
  isSubmitted?: boolean;
  isPastDueDate?: boolean;

  // Teacher props
  assignmentAnswers?: AssignmentAnswer[];
  teacherRegister?: UseFormRegister<TeacherMarksForm>;
  teacherErrors?: FieldErrors<TeacherMarksForm>;
  isGraded?: boolean;
}

const QuestionAnswerCard = ({
  questions,
  mode,
  register,
  errors,
  isSubmitted = false,
  isPastDueDate = false,
  assignmentAnswers = [],
  teacherRegister,
  teacherErrors,
  isGraded = false,
}: QuestionAnswerCardProps) => {
  const sortedQuestions =
    mode === "teacher"
      ? [...questions].sort(
          (a, b) => (a.questionNumber ?? 0) - (b.questionNumber ?? 0),
        )
      : questions;

  return (
    <div className="mt-6 max-h-[60vh] space-y-4 overflow-y-auto pr-1">
      {sortedQuestions.map((item, index) => {
        const questionId = item.id ?? "";

        const studentAnswer = assignmentAnswers.find(
          (answer) => answer.questionId === questionId,
        );

        return (
          <div
            key={questionId || index}
            className={`rounded-2xl border border-slate-200 p-4 shadow-sm sm:p-5 ${
              mode === "teacher" ? "bg-slate-50" : "bg-white"
            }`}
          >
            {/* Question header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-semibold text-teal-700">
                  {item.questionNumber ?? index + 1}
                </span>

                <p className="min-w-0 wrap-break-word pt-1 font-medium leading-6 text-slate-800">
                  {item.question}
                </p>
              </div>

              <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                {item.marks} marks
              </span>
            </div>

            {/* STUDENT MODE */}
            {mode === "student" && (
              <div className="mt-3">
                <TextArea<StudentAnswerForm>
                  label="Your answer"
                  name={`answers.${questionId}`}
                  register={register!}
                  rules={{
                    validate: (value) =>
                      (typeof value === "string" && value.trim() !== "") ||
                      "Answer is required",
                  }}
                  placeholder="Write your answer here..."
                  rows={2}
                  disabled={isSubmitted || isPastDueDate}
                  error={errors?.answers?.[questionId]?.message}
                />
              </div>
            )}

            {/* TEACHER MODE */}
            {mode === "teacher" && (
              <>
                {/* Student answer */}
                <div className="mt-4 rounded-xl bg-white px-4 py-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                    Answer
                  </p>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {studentAnswer?.answer || "No answer provided"}
                  </p>
                </div>

                {/* Marks input */}
                <div className="mt-4 flex items-center justify-between">
                  <span className="ml-2 text-sm font-medium text-slate-600">
                    Marks obtained
                  </span>

                  {isGraded ? (
                    <span className="rounded-lg bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-700">
                      {studentAnswer?.marksObtained ?? 0} / {item.marks}
                    </span>
                  ) : (
                    <input
                      type="number"
                      min={0}
                      max={item.marks}
                      {...teacherRegister?.(`questionMarks.${questionId}`, {
                        valueAsNumber: true,
                        required: "Marks is required",
                        min: {
                          value: 0,
                          message: "Marks cannot be negative",
                        },
                        max: {
                          value: item.marks,
                          message: `Maximum marks is ${item.marks}`,
                        },
                      })}
                      className={`w-20 rounded-lg border bg-white px-3 py-2 text-center text-sm outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
                        teacherErrors?.questionMarks?.[questionId]
                          ? "border-red-500 focus:border-red-500 focus-within:ring-4 focus-within:ring-red-500/10"
                          : "border-slate-200 focus:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10"
                      }`}
                    />
                  )}
                </div>
                {teacherErrors?.questionMarks?.[questionId]?.message && (
                  <p className="mt-1 text-xs text-red-500 flex justify-end">
                    {teacherErrors.questionMarks[questionId].message}
                  </p>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default QuestionAnswerCard;
