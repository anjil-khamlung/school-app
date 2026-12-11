import { Listbox } from "@headlessui/react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import {
  Controller,
  type FieldValues,
  type Path,
  type Control,
  type RegisterOptions,
} from "react-hook-form";

type SelectOption = string | { value: string; label: string };

interface SelectFieldProps<T extends FieldValues> {
  label: string;
  name: Path<T>;
  control: Control<T>;
  rules?: RegisterOptions<T, Path<T>>;
  placeholder?: string;
  options: SelectOption[];
  error?: string;
}

const SelectField = <T extends FieldValues>({
  label,
  name,
  control,
  rules,
  placeholder,
  options,
  error,
}: SelectFieldProps<T>) => {
  return (
    <div className="relative">
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field }) => {
          const selectedOption = options.find((option) =>
            typeof option === "string"
              ? option === field.value
              : option.value === field.value,
          );

          const selectedLabel =
            typeof selectedOption === "string"
              ? selectedOption
              : selectedOption?.label;

          return (
            <Listbox value={field.value ?? ""} onChange={field.onChange}>
              <div className="relative">
                <Listbox.Button
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border bg-slate-50 px-4 py-3.5 text-left text-sm outline-none transition ${
                    error
                      ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                      : "border-slate-200 hover:border-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                  }`}
                >
                  <span
                    className={
                      selectedLabel ? "text-slate-900" : "text-slate-400"
                    }
                  >
                    {selectedLabel || placeholder}
                  </span>

                  <FiChevronDown className="text-slate-400" size={18} />
                </Listbox.Button>

                <Listbox.Options className="absolute left-0 top-full z-50 mt-2 max-h-30 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl outline-none">
                  {options.map((option) => {
                    const optionValue =
                      typeof option === "string" ? option : option.value;

                    const optionLabel =
                      typeof option === "string" ? option : option.label;

                    return (
                      <Listbox.Option
                        key={optionValue}
                        value={optionValue}
                        className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-700 data-focus:bg-teal-50 data-focus:text-teal-700"
                      >
                        <span>{optionLabel}</span>

                        <FiCheck
                          size={17}
                          className="invisible text-teal-600 group-data-selected:visible"
                        />
                      </Listbox.Option>
                    );
                  })}
                  {options.length === 0 && (
                    <Listbox.Option value="" disabled className="py-1 px-2">
                      Select Class first
                    </Listbox.Option>
                  )}
                </Listbox.Options>
              </div>
            </Listbox>
          );
        }}
      />

      {error && <p className="mt-1.5 ml-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default SelectField;
