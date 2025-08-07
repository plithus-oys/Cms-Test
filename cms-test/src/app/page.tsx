"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { v4 as uuidv4 } from "uuid";

const FIXED_FIELDS = [
  { key: "gender", label: "성별" },
  { key: "age", label: "나이" },
  { key: "region", label: "지역" },
  { key: "blood", label: "향색형" },
] as const;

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
  id: string;
  key: string;
  chartType: ChartType;
}

function SortableItem({
  field,
  onRemove,
  onChartTypeChange,
  onEdit,
}: {
  field: FieldConfig;
  onRemove: (id: string) => void;
  onChartTypeChange: (id: string, chartType: ChartType) => void;
  onEdit: (field: FieldConfig) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    touchAction: "none",
    zIndex: isDragging ? 10 : "auto",
  };

  const fieldInfo = FIXED_FIELDS.find((f) => f.key === field.key);

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      className={`w-full md:w-[calc(50%-0.5rem)] min-w-[300px] p-4 bg-white border rounded cursor-move
        ${
          isDragging
            ? "border-blue-500 shadow-lg ring-2 ring-blue-300"
            : "border-gray-300"
        }`}
    >
      <p className="text-sm font-medium">{fieldInfo?.label}</p>

      <label className="text-xs block mt-2">
        차트 타입:
        <select
          value={field.chartType}
          onChange={(e) =>
            onChartTypeChange(field.id, e.target.value as ChartType)
          }
          onPointerDown={(e) => e.stopPropagation()}
          className="ml-2 border px-2 py-1 text-sm"
        >
          {CHART_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onEdit(field)}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-blue-500 text-xs"
        >
          ✏️ 편집
        </button>
        <button
          onClick={() => onRemove(field.id)}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-red-500 text-xs"
        >
          ❌ 삭제
        </button>
      </div>
    </div>
  );
}

function ChartOptionModal({
  isOpen,
  onClose,
  onSubmit,
  editingField,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (fieldKey: string, chartType: ChartType, id?: string) => void;
  editingField: FieldConfig | null;
}) {
  const [selectedKey, setSelectedKey] = useState<string>(
    editingField?.key ?? "gender"
  );
  const [selectedChart, setSelectedChart] = useState<ChartType>(
    editingField?.chartType ?? "bar"
  );

  // 모달 열릴 때마다 초기값 재설정
  useEffect(() => {
    if (editingField) {
      setSelectedKey(editingField.key);
      setSelectedChart(editingField.chartType);
    } else {
      setSelectedKey("gender");
      setSelectedChart("bar");
    }
  }, [editingField]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-lg w-[90%] max-w-md">
        <h3 className="text-lg font-bold mb-4">
          {editingField ? "블럭 편집" : "필드와 차트 타입을 선택해주세요"}
        </h3>

        <label className="block mb-3">
          필드:
          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
            className="block w-full border px-2 py-1 mt-1"
          >
            {FIXED_FIELDS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block mb-3">
          차트 타입:
          <select
            value={selectedChart}
            onChange={(e) => setSelectedChart(e.target.value as ChartType)}
            className="block w-full border px-2 py-1 mt-1"
          >
            {CHART_TYPES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <div className="flex justify-end gap-2">
          <button
            className="px-4 py-2 text-sm bg-gray-300 rounded"
            onClick={onClose}
          >
            취소
          </button>
          <button
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded"
            onClick={() => {
              onSubmit(selectedKey, selectedChart, editingField?.id);
              onClose();
            }}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EditorPage() {
  const router = useRouter();
  const [fields, setFields] = useState<FieldConfig[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<FieldConfig | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over?.id);
      setFields(arrayMove(fields, oldIndex, newIndex));
    }
  };

  const handleAddOrEditField = (
    fieldKey: string,
    chartType: ChartType,
    id?: string
  ) => {
    if (id) {
      // 편집
      setFields(
        fields.map((f) =>
          f.id === id ? { ...f, key: fieldKey, chartType } : f
        )
      );
    } else {
      // 추가
      const newField: FieldConfig = {
        id: uuidv4(),
        key: fieldKey,
        chartType,
      };
      setFields([...fields, newField]);
    }
    setEditingField(null); // 편집모드 종료
  };

  const handleRemoveField = (fieldId: string) => {
    setFields(fields.filter((f) => f.id !== fieldId));
  };

  const handleChartTypeChange = (fieldId: string, chartType: ChartType) => {
    setFields(fields.map((f) => (f.id === fieldId ? { ...f, chartType } : f)));
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <header className="border-b pb-4 mb-4">
        <h1 className="text-xl font-bold mb-2">페이지 레이아웃 설정</h1>
        <button
          className="mt-2 bg-green-600 text-white px-4 py-2 rounded"
          onClick={() => {
            localStorage.setItem(
              "layout",
              JSON.stringify({ main: { use: true, fields } })
            );
            router.push("/preview");
          }}
        >
          🔍 미리보기 페이지로 이동
        </button>
      </header>

      <div className="flex gap-4">
        <aside className="w-1/4 border p-4">
          <h2 className="text-lg font-bold mb-2">필드 추가</h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="block w-full bg-gray-100 hover:bg-gray-200 p-2 mb-2 text-left"
          >
            ➕ 필드 추가
          </button>
        </aside>

        <main className="flex-1 border p-4">
          <h2 className="text-lg font-bold mb-4">미리보기 - 메인 영역</h2>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={fields.map((f) => f.id)}
              strategy={rectSortingStrategy}
            >
              <div className="flex flex-wrap gap-4">
                {fields.map((field) => (
                  <SortableItem
                    key={field.id}
                    field={field}
                    onRemove={handleRemoveField}
                    onChartTypeChange={handleChartTypeChange}
                    onEdit={(field) => {
                      setEditingField(field);
                      setIsModalOpen(true);
                    }}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <hr className="my-4" />
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded"
            onClick={() =>
              console.log(
                JSON.stringify({ main: { use: true, fields } }, null, 2)
              )
            }
          >
            📆 JSON 출력 (컬솔)
          </button>
        </main>
      </div>

      <ChartOptionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingField(null);
        }}
        onSubmit={handleAddOrEditField}
        editingField={editingField}
      />
    </div>
  );
}
