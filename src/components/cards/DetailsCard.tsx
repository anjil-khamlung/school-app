import type { ReactNode } from "react";

interface DetailsInfo {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  color?: string;
  subText?: string;
  subTextColor?: string;
}

interface DetailsCardProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  description?: string;
  info: DetailsInfo[];
}

const DetailsCard = ({
  icon,
  title,
  subtitle,
  description,
  info,
}: DetailsCardProps) => {
  return (
    <div className="mt-6 mb-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:p-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          {icon}
        </div>

        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm font-medium text-teal-600">{subtitle}</p>
        </div>
      </div>

      {/* Description */}
      {description && (
        <p className="mt-5 text-sm leading-6 text-slate-600">{description}</p>
      )}

      {/* Info */}
      <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
        {info.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className={item.color || "text-teal-500"}>{item.icon}</div>

            <div>
              <p className="text-xs text-slate-400">{item.label}</p>

              <p className="text-sm font-semibold text-slate-700">
                {item.value}
              </p>

              {item.subText && (
                <p
                  className={`text-xs font-medium ${
                    item.subTextColor || "text-slate-500"
                  }`}
                >
                  {item.subText}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DetailsCard;
