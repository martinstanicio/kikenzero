"use client";

import * as React from "react";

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
            (vals || []).map((item) => <ComboboxChip key={item.id}>{getLabel(item)}</ComboboxChip>)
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
