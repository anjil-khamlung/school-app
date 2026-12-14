import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Teacher {
  id: string;
  name: string;
}

interface Class {
  teacherId: string;
}

interface TeacherWorkloadChartProps {
  teachers: Teacher[];
  classes: Class[];
}

const TeacherWorkloadChart = ({
  teachers,
  classes,
}: TeacherWorkloadChartProps) => {
  // Calculate classes handled by each teacher
  const data = teachers.map((teacher) => ({
    name: teacher.name,
    classes: classes.filter(
      (item) => String(item.teacherId) === String(teacher.id),
    ).length,
  }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Teacher Workload
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Number of classes handled by each teacher.
        </p>
      </div>

      {/* Chart */}
      {teachers.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No teacher data available.
        </div>
      ) : (
        <div className="mt-6 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip cursor={{ fill: "#f1f5f9" }} />

              <Bar
                dataKey="classes"
                name="Classes"
                fill="#0d9488"
                radius={[6, 6, 0, 0]}
                barSize={35}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default TeacherWorkloadChart;
