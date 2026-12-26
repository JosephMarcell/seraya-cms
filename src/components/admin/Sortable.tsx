"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useId, useState } from "react";

/**
 * Drag-and-drop list (pointer, touch and keyboard: focus the ⠿ handle, Space to
 * pick up, arrows to move, Space to drop). Items keep ↑ ↓ buttons as well.
 */

let counter = 0;
const newKey = () => `k${++counter}`;

/**
 * Stable React/dnd keys for a list of plain values that have no id of their own.
 * Keys follow items through moves and removals made via the returned helpers.
 */
export function useListKeys(length: number) {
  const [keys, setKeys] = useState<string[]>(() => Array.from({ length }, newKey));
  // Length changed from outside (reset, restore): adjust during render, React re-renders immediately.
  if (keys.length !== length) {
    setKeys(keys.length > length ? keys.slice(0, length) : [...keys, ...Array.from({ length: length - keys.length }, newKey)]);
  }
  const safe = keys.length === length ? keys : Array.from({ length }, (_, i) => keys[i] ?? `tmp${i}`);
  return {
    keys: safe,
    move: (from: number, to: number) => setKeys((k) => arrayMove(k, from, to)),
    remove: (index: number) => setKeys((k) => k.filter((_, i) => i !== index)),
    add: () => setKeys((k) => [...k, newKey()]),
  };
}

export function arrayMove<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const announcements: Announcements = {
  onDragStart: ({ active }) => `Mengangkat item ${active.id}.`,
  onDragOver: ({ active, over }) => (over ? `Item ${active.id} di atas posisi ${over.id}.` : `Item ${active.id} di luar daftar.`),
  onDragEnd: ({ active, over }) => (over ? `Item ${active.id} dipindah.` : `Item ${active.id} dijatuhkan.`),
  onDragCancel: ({ active }) => `Batal memindah item ${active.id}.`,
};

export function SortableList({
  keys,
  onMove,
  children,
}: {
  keys: string[];
  onMove: (from: number, to: number) => void;
  children: React.ReactNode;
}) {
  const id = useId(); // stable aria ids across server and client render
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onMove(keys.indexOf(String(active.id)), keys.indexOf(String(over.id)));
  };
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: "Tekan Spasi untuk mengangkat, panah untuk memindah, Spasi lagi untuk menaruh, Escape untuk batal." },
      }}
    >
      <SortableContext items={keys} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

/** One draggable row. `children` receives the drag handle to place anywhere in the row. */
export function SortableItem({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: (handle: React.ReactNode) => React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`Seret untuk memindah ${label}`}
      className="inline-flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-neutral-400 hover:bg-neutral-200 hover:text-neutral-800 active:cursor-grabbing"
    >
      ⠿
    </button>
  );
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`${className ?? ""} ${isDragging ? "relative z-10 shadow-lg ring-1 ring-neutral-300" : ""}`}
    >
      {children(handle)}
    </div>
  );
}
