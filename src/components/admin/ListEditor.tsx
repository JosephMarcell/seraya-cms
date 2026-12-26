"use client";

import { arrayMove, SortableItem, SortableList, useListKeys } from "./Sortable";

/**
 * Ordered list editor: drag the ⠿ handle (mouse, touch or keyboard) or use
 * ↑ ↓ to reorder, ✕ to remove, and add new items.
 */
export function ListEditor<T>({
  items,
  onChange,
  render,
  create,
  addLabel = "Tambah",
  max,
  min = 0,
  itemLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, update: (next: T) => void, index: number) => React.ReactNode;
  create?: () => T;
  addLabel?: string;
  max?: number;
  min?: number;
  itemLabel: (item: T, index: number) => string;
}) {
  const list = useListKeys(items.length);
  const move = (from: number, to: number) => {
    list.move(from, to);
    onChange(arrayMove(items, from, to));
  };
  const btn =
    "inline-flex h-7 w-7 items-center justify-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="flex flex-col gap-3">
      <SortableList keys={list.keys} onMove={move}>
        {items.map((item, i) => (
          <SortableItem key={list.keys[i]} id={list.keys[i]} label={itemLabel(item, i)} className="rounded-md border border-neutral-200 bg-neutral-50 p-3">
            {(handle) => (
              <>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1">
                    {handle}
                    <span className="truncate text-xs font-medium text-neutral-600">
                      {i + 1}. {itemLabel(item, i)}
                    </span>
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" className={btn} aria-label="Naikkan" disabled={i === 0} onClick={() => move(i, i - 1)}>
                      ↑
                    </button>
                    <button type="button" className={btn} aria-label="Turunkan" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                      ↓
                    </button>
                    <button
                      type="button"
                      className={`${btn} hover:text-red-600`}
                      aria-label="Hapus"
                      disabled={items.length <= min}
                      onClick={() => {
                        list.remove(i);
                        onChange(items.filter((_, j) => j !== i));
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-3">{render(item, (next) => onChange(items.map((x, j) => (j === i ? next : x))), i)}</div>
              </>
            )}
          </SortableItem>
        ))}
      </SortableList>
      {create && (max === undefined || items.length < max) && (
        <button
          type="button"
          onClick={() => {
            list.add();
            onChange([...items, create()]);
          }}
          className="w-fit rounded-md border border-dashed border-neutral-300 px-3 py-1.5 text-sm text-neutral-600 hover:border-neutral-500 hover:text-neutral-900"
        >
          + {addLabel}
        </button>
      )}
    </div>
  );
}
