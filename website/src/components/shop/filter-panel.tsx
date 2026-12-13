"use client";

import { Star } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface Filters {
  categories: string[];
  brands: string[];
  capacities: string[];
  price: [number, number];
  minRating: number;
  minEnergy: number;
  inStockOnly: boolean;
}

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

export interface FilterPanelProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  brandOptions: FilterOption[];
  categoryOptions?: FilterOption[];
  capacityOptions: FilterOption[];
  capacityLabel: string;
  energyOptions: number[];
  priceBounds: [number, number];
  /** Prefix for input ids so the sidebar and drawer can both be mounted. */
  idPrefix: string;
}

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b py-5 first:pt-0 last:border-0 last:pb-0">
      <legend className="mb-3 text-small font-semibold text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}

function CheckList({
  name,
  options,
  selected,
  onToggle,
}: {
  name: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <ul className="-my-1">
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        return (
          <li key={o.value}>
            {/* Whole row is the label: 44px tall touch target. */}
            <label
              htmlFor={id}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-small text-ink transition-colors hover:bg-surface-subtle"
            >
              <Checkbox
                id={id}
                checked={selected.includes(o.value)}
                onCheckedChange={() => onToggle(o.value)}
                className="size-5"
              />
              <span className="flex-1">{o.label}</span>
              <span className="price text-caption text-ink-subtle">{o.count}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

function ChipChoice({
  options,
  value,
  onChange,
  render,
  label,
}: {
  options: number[];
  value: number;
  onChange: (v: number) => void;
  render: (v: number) => React.ReactNode;
  label: (v: number) => string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((r) => {
        const active = value === r;
        return (
          <button
            key={r}
            type="button"
            onClick={() => onChange(active ? 0 : r)}
            aria-pressed={active}
            aria-label={label(r)}
            className={cn(
              "inline-flex h-11 items-center gap-1 rounded-full border px-4 text-small font-medium transition-colors",
              active
                ? "border-primary bg-primary-soft text-primary"
                : "border-border-strong bg-surface text-ink hover:border-ink-subtle",
            )}
          >
            {render(r)}
          </button>
        );
      })}
    </div>
  );
}

export function FilterPanel({
  filters,
  onChange,
  brandOptions,
  categoryOptions,
  capacityOptions,
  capacityLabel,
  energyOptions,
  priceBounds,
  idPrefix,
}: FilterPanelProps) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const [lo, hi] = priceBounds;
  const step = hi - lo > 20000 ? 500 : hi - lo > 2000 ? 100 : 10;

  return (
    <div>
      {categoryOptions && categoryOptions.length > 1 && (
        <Group title="Category">
          <CheckList
            name={`${idPrefix}-cat`}
            options={categoryOptions}
            selected={filters.categories}
            onToggle={(v) => set({ categories: toggle(filters.categories, v), capacities: [] })}
          />
        </Group>
      )}

      {brandOptions.length > 1 && (
        <Group title="Brand">
          <CheckList
            name={`${idPrefix}-brand`}
            options={brandOptions}
            selected={filters.brands}
            onToggle={(v) => set({ brands: toggle(filters.brands, v) })}
          />
        </Group>
      )}

      {hi > lo && (
        <Group title="Price">
          <Slider
            min={lo}
            max={hi}
            step={step}
            value={filters.price}
            minStepsBetweenThumbs={1}
            onValueChange={(v) => set({ price: [v[0], v[1]] as [number, number] })}
            className="my-5"
            aria-label="Price range"
          />
          <div className="price flex items-center justify-between gap-2 text-small">
            <span className="rounded-lg border bg-surface-subtle px-3 py-2 font-medium">{formatINR(filters.price[0])}</span>
            <span className="text-ink-subtle" aria-hidden="true">
              –
            </span>
            <span className="rounded-lg border bg-surface-subtle px-3 py-2 font-medium">{formatINR(filters.price[1])}</span>
          </div>
        </Group>
      )}

      {capacityOptions.length > 1 && (
        <Group title={capacityLabel}>
          <CheckList
            name={`${idPrefix}-cap`}
            options={capacityOptions}
            selected={filters.capacities}
            onToggle={(v) => set({ capacities: toggle(filters.capacities, v) })}
          />
        </Group>
      )}

      {energyOptions.length > 0 && (
        <Group title="Energy rating (BEE)">
          <ChipChoice
            options={energyOptions}
            value={filters.minEnergy}
            onChange={(v) => set({ minEnergy: v })}
            label={(v) => (v === 5 ? "5 star only" : `${v} star and above`)}
            render={(v) => (
              <>
                {v}
                <Star className="size-3.5 fill-current" aria-hidden="true" />
                {v < 5 && <span>& up</span>}
              </>
            )}
          />
        </Group>
      )}

      <Group title="Customer rating">
        <ChipChoice
          options={[4.5, 4, 3]}
          value={filters.minRating}
          onChange={(v) => set({ minRating: v })}
          label={(v) => `${v} stars and above`}
          render={(v) => (
            <>
              {v}
              <Star className="size-3.5 fill-current" aria-hidden="true" />& up
            </>
          )}
        />
      </Group>

      <Group title="Availability">
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-small text-ink">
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
