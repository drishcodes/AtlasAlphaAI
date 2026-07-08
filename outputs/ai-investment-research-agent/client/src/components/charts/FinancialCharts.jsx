import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const money = (value) => (value ? `$${Math.round(value / 1e9)}B` : "N/A");

export function RevenueChart({ annual = [] }) {
  return (
    <div className="metric-card">
      <h3 className="mb-4 font-semibold">Revenue</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={annual}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
          <XAxis dataKey="year" />
          <YAxis tickFormatter={money} />
          <Tooltip formatter={(value) => money(value)} />
          <Bar dataKey="revenue" radius={[6, 6, 0, 0]} fill="#4f8cff" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function EpsChart({ annual = [] }) {
  return (
    <div className="metric-card">
      <h3 className="mb-4 font-semibold">EPS</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={annual}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip />
          <Line dataKey="eps" stroke="#62d9a5" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CashFlowChart({ annual = [] }) {
  return (
    <div className="metric-card">
      <h3 className="mb-4 font-semibold">Free Cash Flow</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={annual}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
          <XAxis dataKey="year" />
          <YAxis tickFormatter={money} />
          <Tooltip formatter={(value) => money(value)} />
          <Bar dataKey="freeCashFlow" radius={[6, 6, 0, 0]}>
            {annual.map((item) => (
              <Cell key={item.year} fill={item.freeCashFlow >= 0 ? "#62d9a5" : "#ff7a66"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
