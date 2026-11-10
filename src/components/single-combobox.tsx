"use client";

import * as React from "react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

export type SingleComboboxProps<T extends { id: number }> = {
  disabled?: boolean;
  getLabel: (item: T) => string;
  items: T[];
  onChange: (value: number | undefined) => void;
  placeholder?: string;
  renderOption?: (item: T) => React.ReactNode;
  value?: number;
};

export function SingleCombobox<T extends { id: number }>({
  items,
  value,
  onChange,
  getLabel,
  placeholder = "Seleccionar...",
  renderOption,
  disabled = false,
}: SingleComboboxProps<T>) {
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
      <ComboboxInput placeholder={placeholder} showClear showTrigger />
      <ComboboxContent>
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
