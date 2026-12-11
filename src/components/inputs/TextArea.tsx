import type {
  FieldValues,
  Path,
  UseFormRegister,
  RegisterOptions,
} from "react-hook-form";

interface TextAreaProps<T extends FieldValues> {
  label?: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  rules?: RegisterOptions<T, Path<T>>;
  placeholder: string;
  rows?: number;
  error?: string;
  disabled?: boolean;
}

const TextArea = <T extends FieldValues>({
  label,
  name,
  register,
  rules,
  placeholder,
  rows = 4,
  error,
  disabled = false,
}: TextAreaProps<T>) => {
  return (
    <div className="sm:col-span-2">
      {label && (
        <label
          htmlFor={name}
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          {label}
        </label>
      )}

      <textarea
        id={name}
        {...register(name, rules)}
        disabled={disabled}
        placeholder={placeholder}
        rows={rows}
        className={`w-full resize-none rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400
    ${
      error
        ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
        : "border-slate-200 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
    }`}
      />

      {error && <p className="ml-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default TextArea;
