import { Field, Input, Label } from "@headlessui/react";
import type {
  FieldValues,
  Path,
  RegisterOptions,
  UseFormRegister,
} from "react-hook-form";
import { FiEye, FiEyeOff } from "react-icons/fi";

interface InputFieldProps<T extends FieldValues> {
  label: string;
  type: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  rules?: RegisterOptions<T, Path<T>>;
  placeholder?: string;
  style?: string;
  icon?: React.ElementType;
  error?: string;
  readOnly?: boolean;
  disabled?: boolean;

  // Password visibility
  showPasswordToggle?: boolean;
  showPassword?: boolean;
  setShowPassword?: React.Dispatch<React.SetStateAction<boolean>>;
}

const InputField = <T extends FieldValues>({
  label,
  type,
  name,
  register,
  rules,
  placeholder,
  style,
  icon: Icon,
  error,
  readOnly = false,
  disabled = false,
  showPasswordToggle = false,
  showPassword = false,
  setShowPassword,
}: InputFieldProps<T>) => {
  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <Field>
      <Label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </Label>

      <div className="relative">
        {Icon && (
          <Icon
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <Input
          id={name}
          type={inputType}
          placeholder={placeholder}
          readOnly={readOnly}
          disabled={disabled}
          {...register(name, rules)}
          className={`w-full rounded-xl border bg-slate-50 py-3.5 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 ${
            error
              ? "border-red-500 focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-500/10"
              : "border-slate-200 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
          } ${
            style || (Icon ? "pl-11" : "pl-4")
          } ${readOnly ? "cursor-default" : ""} ${
            disabled ? "cursor-not-allowed opacity-60" : ""
          }`}
        />

        {showPasswordToggle && setShowPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? <FiEyeOff size={19} /> : <FiEye size={19} />}
          </button>
        )}
      </div>

      {error && <p className="ml-2 mt-1 text-sm text-red-500">{error}</p>}
    </Field>
  );
};

export default InputField;
