interface TextAreaProps {
  label?: string;
  name: string;
  placeholder: string;
  rows?: number;
  value: string;
  error?: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  disabled?: boolean;
}
const TextArea = ({
  label,
  name,
  placeholder,
  rows = 4,
  value,
  error,
  onChange,
  disabled = false,
}: TextAreaProps) => {
  return (
    <div className="sm:col-span-2">
      {label && (
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}

      <textarea
        disabled={disabled}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
      />

      {error && <p className="ml-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default TextArea;
