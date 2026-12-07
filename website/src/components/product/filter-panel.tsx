"use client";

import { Star } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface Filters {
  categories: string[];
  brands: string[];
  price: [number, number];
  minRating: number;
  inStockOnly: boolean;
}

interface Option {
  value: string;
  label: string;
  count: number;
}

interface FilterPanelProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  brandOptions: Option[];
  categoryOptions?: Option[];
  priceBounds: [number, number];
}

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b py-5 first:pt-0 last:border-0">
      <h3 className="mb-3 text-sm font-bold text-brand-navy">{title}</h3>
      {children}
    </div>
  );
}

function CheckList({
  name,
  options,
  selected,
  onToggle,
}: {
  name: string;
  options: Option[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <ul className="space-y-2.5">
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        return (
          <li key={o.value} className="flex items-center gap-2.5">
            <Checkbox
              id={id}
              checked={selected.includes(o.value)}
              onCheckedChange={() => onToggle(o.value)}
            />
            <Label htmlFor={id} className="flex flex-1 cursor-pointer justify-between font-normal text-slate-700">
              {o.label}
              <span className="text-xs text-muted-foreground">{o.count}</span>
            </Label>
          </li>
        );
      })}
    </ul>
  );
}

export function FilterPanel({
  filters,
  onChange,
  brandOptions,
  categoryOptions,
  priceBounds,
}: FilterPanelProps) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const [lo, hi] = priceBounds;
  const step = hi - lo > 20000 ? 500 : 50;

  return (
    <div>
      {categoryOptions && categoryOptions.length > 1 && (
        <Group title="Category">
          <CheckList
            name="cat"
            options={categoryOptions}
            selected={filters.categories}
            onToggle={(v) => set({ categories: toggle(filters.categories, v) })}
          />
        </Group>
      )}

      <Group title="Brand">
        <CheckList
          name="brand"
          options={brandOptions}
          selected={filters.brands}
          onToggle={(v) => set({ brands: toggle(filters.brands, v) })}
        />
      </Group>

      <Group title="Price range">
        <Slider
          min={lo}
          max={hi}
          step={step}
          value={filters.price}
          minStepsBetweenThumbs={1}
          onValueChange={(v) => set({ price: [v[0], v[1]] as [number, number] })}
          className="my-4 [&_[data-slot=slider-thumb]]:size-4.5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-primary [&_[data-slot=slider-track]]:h-1.5"
          aria-label="Price range"
        />
        <div className="flex items-center justify-between text-sm">
          <span className="rounded-md border bg-slate-50 px-2 py-1 font-medium">{formatINR(filters.price[0])}</span>
          <span className="text-muted-foreground">to</span>
          <span className="rounded-md border bg-slate-50 px-2 py-1 font-medium">{formatINR(filters.price[1])}</span>
        </div>
      </Group>

      <Group title="Customer rating">
        <div className="flex flex-wrap gap-2">
          {[4.5, 4, 3].map((r) => {
            const active = filters.minRating === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => set({ minRating: active ? 0 : r })}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "border-primary bg-primary text-white"
                    : "bg-white text-slate-700 hover:border-primary/40 hover:bg-secondary",
                )}
                aria-pressed={active}
              >
                {r}
                <Star className={cn("size-3.5", active ? "fill-white" : "fill-amber-400 text-amber-400")} />
                &amp; up
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Availability">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-slate-700">
          In stock only
          <Switch
            checked={filters.inStockOnly}
            onCheckedChange={(v) => set({ inStockOnly: v })}
            aria-label="Show in-stock products only"
          />
        </label>
      </Group>
    </div>
  );
}
