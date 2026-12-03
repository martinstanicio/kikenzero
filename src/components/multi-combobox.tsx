"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { IconX } from "@tabler/icons-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";

export type MultiComboboxProps<T extends { id: number }> = {
  disabled?: boolean;
  getLabel: (item: T) => string;
  getSearchText?: (item: T) => string;
  items: T[];
  onChange: (values: number[]) => void;
  placeholder?: string;
  renderOption?: (item: T) => React.ReactNode;
  renderValue?: (item: T) => React.ReactNode;
  values?: number[];
};

export function MultiCombobox<T extends { id: number }>({
  items,
  values = [],
  onChange,
  getLabel,
  getSearchText,
  placeholder = "Seleccionar opciones...",
  renderOption,
  renderValue,
  disabled = false,
}: MultiComboboxProps<T>) {
  const anchorRef = useComboboxAnchor();
  const selectedItems = items.filter((item) => values.includes(item.id));

  return (
    <Combobox
      disabled={disabled}
      isItemEqualToValue={(a, b) => a?.id === b?.id}
      items={items}
      itemToStringLabel={
        getSearchText ? (item) => `${getLabel(item)} ${getSearchText(item)}` : getLabel
      }
      multiple
      onValueChange={(newItems: T[]) => {
        onChange(newItems.map((item) => item.id));
      }}
      value={selectedItems}
    >
      <ComboboxChips ref={anchorRef}>
        <ComboboxValue>
          {(vals: T[]) =>
            (vals || []).map((item) =>
              renderValue ? (
                <ComboboxPrimitive.Chip
                  className="flex w-full items-center justify-between gap-2 rounded-md bg-muted py-0.5 pr-1.5 pl-0.5 text-sm text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50"
                  data-slot="combobox-chip"
                  key={item.id}
                >
                  <div className="min-w-0 flex-1">{renderValue(item)}</div>
                  <ComboboxPrimitive.ChipRemove
                    data-slot="combobox-chip-remove"
                    render={<Button size="icon-xs" variant="ghost" />}
                  >
                    <IconX className="pointer-events-none" />
                  </ComboboxPrimitive.ChipRemove>
                </ComboboxPrimitive.Chip>
              ) : (
                <ComboboxChip key={item.id}>{getLabel(item)}</ComboboxChip>
              ),
            )
          }
        </ComboboxValue>
        <ComboboxChipsInput placeholder={selectedItems.length === 0 ? placeholder : undefined} />
      </ComboboxChips>
      <ComboboxContent anchor={anchorRef}>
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
