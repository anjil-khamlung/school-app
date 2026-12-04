import type { IconType } from "react-icons";
import { FiArrowRight } from "react-icons/fi";

interface DashboardCardProps {
  title: string;
  subject?:string,
  value?: number;
  icon: IconType;
  iconStyle?: string;
  textStyle?: string;
  buttonText?: string;
  onClick?: () => void;
}

const DashboardCard = ({
  title,
  subject,
  value,
  icon: Icon,
  iconStyle,
  textStyle,
  onClick,
  buttonText,
}: DashboardCardProps) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-base font-medium text-slate-500">{title}</p>

          {subject && (
            <p className=" text-sm font-medium text-orange-500">{subject}</p>
          )}

          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        </div>

        <button
          type="button"
          onClick={onClick}
          className={`flex cursor-pointer h-12 w-12 items-center justify-center rounded-xl ${iconStyle}`}
        >
          {Icon && <Icon size={20} />}
        </button>
      </div>

      {/* Optional button */}
      {buttonText && (
        <button
          type="button"
          onClick={onClick}
          className={`mt-5 flex cursor-pointer items-center gap-1 text-sm font-semibold transition-all duration-200  hover:scale-105 active:scale-95   ${textStyle}`}
        >
          {buttonText}
          <FiArrowRight size={15} />
        </button>
      )}
    </div>
  );
};

export default DashboardCard;
