"use client";

import { type PointerEvent, useCallback, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListFilter, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CataloguePriceFilter({
  minBound,
  maxBound,
  initialMin,
  initialMax,
}: {
  minBound: number;
  maxBound: number;
  initialMin: number;
  initialMax: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = 100;
  const safeMinBound = Math.max(0, Math.floor(minBound / step) * step);
  const safeMaxBound = Math.max(step, Math.ceil(maxBound / step) * step);
  const trackRef = useRef<HTMLDivElement>(null);
  const [minPrice, setMinPrice] = useState(
    clamp(initialMin, safeMinBound, safeMaxBound - step),
  );
  const [maxPrice, setMaxPrice] = useState(
    clamp(initialMax, safeMinBound + step, safeMaxBound),
  );
  const [draggingHandle, setDraggingHandle] = useState<"min" | "max" | null>(null);

  const rangeStyle = useMemo(() => {
    const span = safeMaxBound - safeMinBound || 1;
    return {
      left: `${((minPrice - safeMinBound) / span) * 100}%`,
      right: `${100 - ((maxPrice - safeMinBound) / span) * 100}%`,
    };
  }, [maxPrice, minPrice, safeMaxBound, safeMinBound]);

  const minHandleStyle = useMemo(
    () => ({ left: valueToPercent(minPrice, safeMinBound, safeMaxBound) }),
    [minPrice, safeMaxBound, safeMinBound],
  );
  const maxHandleStyle = useMemo(
    () => ({ left: valueToPercent(maxPrice, safeMinBound, safeMaxBound) }),
    [maxPrice, safeMaxBound, safeMinBound],
  );

  const setHandleValue = useCallback(
    (handle: "min" | "max", value: number) => {
      if (handle === "min") {
        setMinPrice(clamp(roundToStep(value, step), safeMinBound, maxPrice - step));
        return;
      }

      setMaxPrice(clamp(roundToStep(value, step), minPrice + step, safeMaxBound));
    },
    [maxPrice, minPrice, safeMaxBound, safeMinBound],
  );

  const valueFromPointer = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect?.width) return safeMinBound;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      return safeMinBound + ratio * (safeMaxBound - safeMinBound);
    },
    [safeMaxBound, safeMinBound],
  );

  function startDrag(
    event: PointerEvent<HTMLElement>,
    explicitHandle?: "min" | "max",
  ) {
    event.preventDefault();
    const value = valueFromPointer(event.clientX);
    const handle =
      explicitHandle ??
      (Math.abs(value - minPrice) <= Math.abs(value - maxPrice) ? "min" : "max");

    setDraggingHandle(handle);
    setHandleValue(handle, value);
    trackRef.current?.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!draggingHandle) return;
    setHandleValue(draggingHandle, valueFromPointer(event.clientX));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (trackRef.current?.hasPointerCapture(event.pointerId)) {
      trackRef.current.releasePointerCapture(event.pointerId);
    }
    setDraggingHandle(null);
  }

  function nudgeHandle(handle: "min" | "max", direction: -1 | 1) {
    setHandleValue(handle, (handle === "min" ? minPrice : maxPrice) + direction * step);
  }

  function applyFilter() {
    const next = new URLSearchParams(searchParams.toString());

    if (minPrice <= safeMinBound) next.delete("minPrice");
    else next.set("minPrice", String(minPrice));

    if (maxPrice >= safeMaxBound) next.delete("maxPrice");
    else next.set("maxPrice", String(maxPrice));

    router.replace(`/catalogue${next.toString() ? `?${next.toString()}` : ""}`, {
      scroll: false,
    });
  }

  function resetFilter() {
    setMinPrice(safeMinBound);
    setMaxPrice(safeMaxBound);
    const next = new URLSearchParams(searchParams.toString());
    next.delete("minPrice");
    next.delete("maxPrice");
    router.replace(`/catalogue${next.toString() ? `?${next.toString()}` : ""}`, {
      scroll: false,
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-[0_16px_34px_rgba(15,23,42,0.06)]">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold leading-none text-primary">
          Prix
        </h2>
        <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden />
      </div>

      <div className="mb-5 flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.08em] text-primary">
        <span>{formatFilterPrice(safeMinBound)}</span>
        <span>{formatFilterPrice(safeMaxBound, true)}</span>
      </div>

      <div
        ref={trackRef}
        className="relative h-8 touch-none select-none"
        onPointerDown={(event) => startDrag(event)}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-[#87610f]/35" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-[#87610f]"
          style={rangeStyle}
        />
        <button
          type="button"
          role="slider"
          aria-label="Prix minimum"
          aria-valuemin={safeMinBound}
          aria-valuemax={maxPrice - step}
          aria-valuenow={minPrice}
          className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-card bg-[#87610f] shadow-[0_2px_10px_rgba(15,23,42,0.22)] outline-none transition focus:ring-2 focus:ring-accent/35"
          style={minHandleStyle}
          onPointerDown={(event) => {
            event.stopPropagation();
            startDrag(event, "min");
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") nudgeHandle("min", -1);
            if (event.key === "ArrowRight" || event.key === "ArrowUp") nudgeHandle("min", 1);
          }}
        />
        <button
          type="button"
          role="slider"
          aria-label="Prix maximum"
          aria-valuemin={minPrice + step}
          aria-valuemax={safeMaxBound}
          aria-valuenow={maxPrice}
          className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-card bg-[#87610f] shadow-[0_2px_10px_rgba(15,23,42,0.22)] outline-none transition focus:ring-2 focus:ring-accent/35"
          style={maxHandleStyle}
          onPointerDown={(event) => {
            event.stopPropagation();
            startDrag(event, "max");
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") nudgeHandle("max", -1);
            if (event.key === "ArrowRight" || event.key === "ArrowUp") nudgeHandle("max", 1);
          }}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <label className="grid gap-2">
          <span className="text-[10px] font-semibold text-slate-500">Min</span>
          <span className="relative">
            <input
              type="number"
              min={safeMinBound}
              max={maxPrice - step}
              step={step}
              value={minPrice}
              onChange={(event) => {
                const value = Number(event.target.value);
                setMinPrice(clamp(value, safeMinBound, maxPrice - step));
              }}
              className="h-10 w-full rounded-md border border-transparent bg-muted px-3 pr-12 text-xs font-semibold text-primary outline-none transition focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/15"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[8px] font-bold uppercase text-slate-300">
              MAD
            </span>
          </span>
        </label>
        <label className="grid gap-2">
          <span className="text-[10px] font-semibold text-slate-500">Max</span>
          <span className="relative">
            <input
              type="number"
              min={minPrice + step}
              max={safeMaxBound}
              step={step}
              value={maxPrice}
              onChange={(event) => {
                const value = Number(event.target.value);
                setMaxPrice(clamp(value, minPrice + step, safeMaxBound));
              }}
              className="h-10 w-full rounded-md border border-transparent bg-muted px-3 pr-12 text-xs font-semibold text-primary outline-none transition focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/15"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[8px] font-bold uppercase text-slate-300">
              MAD
            </span>
          </span>
        </label>
      </div>

      <div className="mt-5">
        <Button
          type="button"
          className="h-10 w-full rounded-md bg-primary text-[11px] text-white hover:bg-accent"
          onClick={applyFilter}
        >
          Appliquer
          <ListFilter className="h-3.5 w-3.5" aria-hidden />
        </Button>
        {(minPrice > safeMinBound || maxPrice < safeMaxBound) ? (
          <button
            type="button"
            className="mt-3 w-full text-center text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 hover:text-primary"
            onClick={resetFilter}
          >
            Réinitialiser
          </button>
        ) : null}
      </div>
    </div>
  );
}

function formatFilterPrice(value: number, openEnded = false) {
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\s/g, ".");

  return `${formatted}${openEnded ? "+" : ""} MAD`;
}

function roundToStep(value: number, step: number) {
  return Math.round(value / step) * step;
}

function valueToPercent(value: number, min: number, max: number) {
  const span = max - min || 1;
  return `${((value - min) / span) * 100}%`;
}

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}
