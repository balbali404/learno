"use client";

import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const attentionData = [
  { name: 'Focused',    value: 55, color: '#54C3EF' },
  { name: 'Neutral',    value: 30, color: '#94a3b8' },
  { name: 'Distracted', value: 15, color: '#f59e0b' },
];

export function AttentionSplit() {
  return (
    <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
      <h2 className="font-semibold text-slate-800 text-base">Attention Split</h2>
      <p className="text-slate-400 text-xs mt-0.5 mb-4">Current session snapshot</p>
      
      <div className="h-[150px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie 
              data={attentionData} 
              cx="50%" 
              cy="50%" 
              innerRadius={48} 
              outerRadius={68} 
              paddingAngle={4} 
              dataKey="value"
            >
              {attentionData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => `${value}%`}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8h0', fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2 mt-4">
        {attentionData.map(item => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-sm text-slate-500 font-medium">{item.name}</span>
            </div>
            <span className="text-sm font-semibold text-slate-700">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
