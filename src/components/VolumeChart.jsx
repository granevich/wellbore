import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { BarChart3 } from 'lucide-react';

const COLORS = {
  inner: '#0066CC', // VIDA chart blue
  outer: '#00A651'  // VIDA chart green
};

export default function VolumeChart({ results }) {
  const data = [
    { name: 'Inner Volume', value: parseFloat(results.totalInnerVolume.toFixed(1)), color: COLORS.inner },
    { name: 'Outer Volume', value: parseFloat(results.totalOuterVolume.toFixed(1)), color: COLORS.outer }
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-900">{payload[0].name}</p>
          <p className="text-lg text-slate-700">{payload[0].value} bbl</p>
          <p className="text-sm text-slate-600">
            {((payload[0].value / results.totalCirculatedVolume) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-2 mb-4">
        <BarChart3 className="w-5 h-5 text-slate-700" />
        <h3 className="text-lg font-semibold text-slate-900">Volume Distribution</h3>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.inner }}></div>
          <span className="text-sm text-slate-700">Inner Geometry</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.outer }}></div>
          <span className="text-sm text-slate-700">Outer Geometry</span>
        </div>
      </div>
    </div>
  );
}
