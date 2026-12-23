"use client";

import { IconCalendar, IconClock } from "@tabler/icons-react";
import React from "react";
import { es } from "react-day-picker/locale";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDateTime } from "@/lib/datetime";

type DateTimePickerProps = {
  disabled?: boolean;
  onChange?: (date?: Date) => void;
  placeholder?: string;
  value?: Date;
};

export function DateTimePicker({
  value,
  onChange,
  placeholder = "Seleccionar fecha y hora...",
  disabled = false,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const timeInputId = React.useId();

  const timeString = value
    ? `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}:${String(value.getSeconds()).padStart(2, "0")}`
    : "";

  const handleDateSelect = (selectedDate?: Date) => {
    if (!selectedDate) {
      onChange?.(undefined);

      return;
    }

    const updated = new Date(selectedDate);
    if (value) updated.setHours(value.getHours(), value.getMinutes(), value.getSeconds(), 0);
    else {
      const now = new Date();
      updated.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
    }

    onChange?.(updated);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const timeVal = e.target.value;
    if (!timeVal) return;

    const parts = timeVal.split(":").map(Number);
    const hours = parts[0] ?? 0;
    const minutes = parts[1] ?? 0;
    const seconds = parts[2] ?? 0;
    const updated = value ? new Date(value) : new Date();

    if (!isNaN(hours) && !isNaN(minutes)) {
      updated.setHours(hours, minutes, isNaN(seconds) ? 0 : seconds, 0);
      onChange?.(updated);
    }
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <Button className="w-full justify-start text-left" disabled={disabled} variant="outline">
            <IconCalendar />
            {value ? (
              <span>{formatDateTime(value)}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-auto">
        <Calendar
          className="p-0"
          locale={es}
          mode="single"
          onSelect={handleDateSelect}
          selected={value}
        />
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={timeInputId}>Hora</FieldLabel>
            <InputGroup>
              <InputGroupInput
                className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                disabled={disabled}
                id={timeInputId}
                onChange={handleTimeChange}
                step="1"
                type="time"
                value={timeString}
              />
              <InputGroupAddon align="inline-end">
                <IconClock />
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
