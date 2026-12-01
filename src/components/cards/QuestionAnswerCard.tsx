import type { Dispatch, SetStateAction } from "react";
import type { AssignmentAnswer, AssignmentQuestion } from "../../type/AssignmentType";


interface QuestionAnswerCardProps {
  questions: AssignmentQuestion[];
  mode: "student" | "teacher";

  // Student props
  answers?: Record<string, string>;
  setAnswers?: Dispatch<SetStateAction<Record<string, string>>>;
  isSubmitted?: boolean;
  isPastDueDate?: boolean;

  // Teacher props
  assignmentAnswers?: AssignmentAnswer[];
  questionMarks?: Record<string, string>;
  setQuestionMarks?: Dispatch<SetStateAction<Record<string, string>>>;
  isGraded?: boolean;
}

const QuestionAnswerCard = ({
  questions,
  mode,
  answers = {},
  setAnswers,
  isSubmitted = false,
  isPastDueDate = false,
  assignmentAnswers = [],
  questionMarks = {},
  setQuestionMarks,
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
              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Your answer
                </label>

                <textarea
                  value={answers[questionId] ?? ""}
                  onChange={(e) =>
                    setAnswers?.((prev) => ({
                      ...prev,
                      [questionId]: e.target.value,
                    }))
                  }
                  disabled={isSubmitted || isPastDueDate}
                  placeholder="Write your answer here..."
                  rows={2}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:opacity-70"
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
                      value={questionMarks[questionId] ?? ""}
                      onChange={(e) =>
                        setQuestionMarks?.((prev) => ({
                          ...prev,
                          [questionId]: e.target.value,
                        }))
                      }
                      className="w-20 rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-sm outline-none focus:border-teal-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  )}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default QuestionAnswerCard;
