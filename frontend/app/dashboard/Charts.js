"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";

export default function Charts({ data }) {
  const formatted = [
    { name: "Drivers", active: data.activeDrivers, inactive: data.inactiveDrivers },
    { name: "Vehicles", active: data.activeVehicles, inactive: data.inactiveVehicles }
  ];

  return (
    <BarChart width={400} height={300} data={formatted}>
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="active" fill="#4caf50" />
      <Bar dataKey="inactive" fill="#f44336" />
    </BarChart>
  );
}
