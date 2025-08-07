"use client";

import { JSX, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  RadialBarChart,
  RadialBar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
} from "recharts";

// 차트 타입 정의
const CHART_TYPES = [
  "bar",
  "pie",
  "line",
  "area",
  "radar",
  "radialBar",
  "scatter",
] as const;
type ChartType = (typeof CHART_TYPES)[number];

interface FieldConfig {
  key: string;
  chartType: ChartType;
}

interface SectionConfig {
  use: boolean;
  fields: FieldConfig[];
}

type LayoutConfig = {
  main: SectionConfig;
};

// 공통 색상
const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f50"];

// 공통 데이터
const mockData = [
  { name: "남성", value: 60 },
  { name: "여성", value: 40 },
];

const scatterData = [
  { x: 10, y: 30 },
  { x: 20, y: 50 },
  { x: 30, y: 40 },
  { x: 40, y: 80 },
];

// 차트 렌더링 맵
const chartComponentMap: Record<ChartType, () => JSX.Element> = {
  bar: () => (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={mockData}>
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="value" fill={COLORS[0]} />
      </BarChart>
    </ResponsiveContainer>
  ),
  pie: () => (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={mockData} dataKey="value" nameKey="name" outerRadius={80}>
          {mockData.map((entry, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  ),
  line: () => (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={mockData}>
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke={COLORS[2]} />
      </LineChart>
    </ResponsiveContainer>
  ),
  area: () => (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={mockData}>
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="value"
          stroke={COLORS[0]}
          fill={COLORS[1]}
        />
      </AreaChart>
    </ResponsiveContainer>
  ),
  radar: () => (
    <ResponsiveContainer width="100%" height={250}>
      <RadarChart data={mockData}>
        <PolarGrid />
        <PolarAngleAxis dataKey="name" />
        <PolarRadiusAxis />
        <Radar
          name="value"
          dataKey="value"
          stroke={COLORS[0]}
          fill={COLORS[0]}
          fillOpacity={0.6}
        />
        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  ),
  radialBar: () => (
    <ResponsiveContainer width="100%" height={250}>
      <RadialBarChart
        cx="50%"
        cy="50%"
        innerRadius="10%"
        outerRadius="80%"
        barSize={10}
        data={mockData}
      >
        <RadialBar background dataKey="value" fill={COLORS[0]} />
        <Legend iconSize={10} layout="vertical" verticalAlign="middle" />
        <Tooltip />
      </RadialBarChart>
    </ResponsiveContainer>
  ),
  scatter: () => (
    <ResponsiveContainer width="100%" height={200}>
      <ScatterChart>
        <XAxis type="number" dataKey="x" name="x" />
        <YAxis type="number" dataKey="y" name="y" />
        <Tooltip />
        <Scatter data={scatterData} fill={COLORS[0]} />
      </ScatterChart>
    </ResponsiveContainer>
  ),
};

// PreviewPage
export default function PreviewPage() {
  const [layout, setLayout] = useState<LayoutConfig | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("layout");
    if (stored) {
      setLayout(JSON.parse(stored));
    }
  }, []);

  if (!layout) return <p className="p-6">로딩 중...</p>;

  return (
    <div className="min-h-screen p-6 bg-gray-900 text-white">
      <header
        className="relative flex items-center justify-center mb-4"
        style={{ paddingTop: "16px", paddingBottom: "16px" }}
      >
        {/* 왼쪽 고정 이미지 */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2">
          <img
            src="https://playx4-x2q67y.plithus.com/white-logo.svg"
            alt="logo"
            width={100}
            height={25}
          />
        </div>

        {/* 가운데 고정 텍스트 */}
        <span className="text-2xl font-bold text-center flex-1">
          배틀그라운드 모바일
        </span>
      </header>

      <section className="mb-6 border p-4">
        <h2 className="text-lg font-semibold mb-4">MAIN</h2>

        <div className="flex flex-wrap -mx-2">
          {layout.main.fields.map(({ key, chartType }) => {
            const chartRenderer = chartComponentMap[chartType];
            return (
              <div key={key} className="w-full md:w-1/2 px-2 mb-6 box-border">
                <h3 className="text-sm font-semibold mb-2">🔹 {key}</h3>
                {chartRenderer?.()}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
