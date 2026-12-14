import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface UserDistributionChartProps {
  students: number;
  teachers: number;
  admins: number;
}

const COLORS = ["#0d9488", "#10b981", "#f59e0b"];

const UserDistributionChart = ({
  students,
  teachers,
  admins,
}: UserDistributionChartProps) => {
  const data = [
    { name: "Students", value: students },
    { name: "Teachers", value: teachers },
    { name: "Admins", value: admins },
  ];

  const totalUsers = students + teachers + admins;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          User Distribution
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Distribution of users by role.
        </p>
      </div>

      {/* Chart */}
      {totalUsers === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No user data available.
        </div>
      ) : (
        <div className="mt-4">
          <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((item, index) => (
                    <Cell key={item.name} fill={COLORS[index]} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Total */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-800">
                {totalUsers}
              </span>
              <span className="text-xs text-slate-500">Total Users</span>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 space-y-3">
            {data.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-slate-600">{item.name}</span>
                </div>

                <span className="text-sm font-semibold text-slate-800">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDistributionChart;
