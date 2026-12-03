"use client";

import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";

export type SingleComboboxProps<T extends { id: number }> = {
  disabled?: boolean;
  getLabel: (item: T) => string;
  items: T[];
  onChange: (value: number | undefined) => void;
  placeholder?: string;
  renderOption?: (item: T) => React.ReactNode;
  renderValue?: (item: T) => React.ReactNode;
  value?: number;
};

export function SingleCombobox<T extends { id: number }>({
  items,
  value,
  onChange,
  getLabel,
  placeholder = "Seleccionar...",
  renderOption,
  renderValue,
  disabled = false,
}: SingleComboboxProps<T>) {
  const anchorRef = useComboboxAnchor();
  const selectedItem = items.find((item) => item.id === value) ?? null;

  return (
    <Combobox
      disabled={disabled}
      isItemEqualToValue={(a, b) => a?.id === b?.id}
      items={items}
      itemToStringLabel={getLabel}
      onValueChange={(item: T | null) => onChange(item ? item.id : undefined)}
      value={selectedItem}
    >
      {renderValue ? (
        <div
          className={cn(
            "flex min-h-9 w-full items-center gap-1 rounded-md border border-input bg-transparent text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-disabled:cursor-not-allowed has-disabled:opacity-50 dark:bg-input/30",
            selectedItem ? "py-1 pr-2 pl-1" : "px-2.5 py-1.5",
          )}
          ref={anchorRef}
        >
          <ComboboxTrigger
            className="flex min-w-0 flex-1 items-center justify-between text-left"
            disabled={disabled}
          >
            <ComboboxValue>
              {(val: T | null) =>
                val ? (
                  <div className="min-w-0 flex-1">{renderValue(val)}</div>
                ) : (
                  <span className="truncate text-muted-foreground">{placeholder}</span>
                )
              }
            </ComboboxValue>
          </ComboboxTrigger>
          {selectedItem && !disabled && (
            <Button
              aria-label="Limpiar selección"
              onClick={() => onChange(undefined)}
              size="icon-xs"
              type="button"
              variant="ghost"
            >
              <IconX />
            </Button>
          )}
        </div>
      ) : (
        <ComboboxInput placeholder={placeholder} showClear showTrigger />
      )}
      <ComboboxContent anchor={renderValue ? anchorRef : undefined}>
        {renderValue && <ComboboxInput placeholder={placeholder} showTrigger={false} />}
        <ComboboxList>
          {(item: T) => (
            <ComboboxItem key={item.id} value={item}>
              {renderOption ? renderOption(item) : getLabel(item)}
            </ComboboxItem>
          )}
        </ComboboxList>
        <ComboboxEmpty>No se encontraron resultados</ComboboxEmpty>
      </ComboboxContent>
    </Combobox>
  );
}
