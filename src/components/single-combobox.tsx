"use client";

import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxCreate,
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
  onCreate?: (query: string) => T | undefined | Promise<T | undefined>;
  placeholder?: string;
  renderOption?: (item: T) => React.ReactNode;
  renderValue?: (item: T) => React.ReactNode;
  value?: number;
};

export function SingleCombobox<T extends { id: number }>({
  items,
  value,
  onChange,
  onCreate,
  getLabel,
  placeholder = "Seleccionar...",
  renderOption,
  renderValue,
  disabled = false,
}: SingleComboboxProps<T>) {
  const anchorRef = useComboboxAnchor();
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);
  const selectedItem = items.find((item) => item.id === value) ?? null;
  const trimmedQuery = inputValue.trim();
  const hasExactMatch =
    trimmedQuery.length > 0 &&
    items.some(
      (item) => getLabel(item).trim().toLocaleLowerCase() === trimmedQuery.toLocaleLowerCase(),
    );
  const showCreate = Boolean(onCreate) && trimmedQuery.length > 0 && !hasExactMatch;

  const handleCreate = async () => {
    if (!onCreate || !trimmedQuery || isCreating) return;

    setIsCreating(true);

    try {
      const created = await onCreate(trimmedQuery);

      if (created) {
        onChange(created.id);
        setInputValue("");
        setOpen(false);
      }
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Combobox
      disabled={disabled || isCreating}
      isItemEqualToValue={(a, b) => a?.id === b?.id}
      items={items}
      itemToStringLabel={getLabel}
      onInputValueChange={(nextValue) => setInputValue(nextValue)}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);

        if (!nextOpen && renderValue) {
          setInputValue("");
        }
      }}
      onValueChange={(item: T | null) => onChange(item ? item.id : undefined)}
      open={open}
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
        {showCreate && (
          <ComboboxCreate disabled={isCreating} onCreate={handleCreate} query={trimmedQuery} />
        )}
      </ComboboxContent>
    </Combobox>
  );
}
