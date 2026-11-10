"use client";

import { IconCalendar } from "@tabler/icons-react";
import { cn } from "cn";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDateTime } from "@/lib/datetime";

type DatePickerProps = {
  value?: Date;
  onChange: (date?: Date) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

export function DatePicker({
  value,
  onChange,
  placeholder = "Seleccionar fecha y hora...",
  disabled = false,
  id,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  const timeString = value
    ? `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}`
    : "";

  const handleDateSelect = (selectedDate?: Date) => {
    if (!selectedDate) {
      onChange(undefined);

      return;
    }

    const updated = new Date(selectedDate);
    if (value) updated.setHours(value.getHours(), value.getMinutes(), 0, 0);
    else {
      const now = new Date();
      updated.setHours(now.getHours(), now.getMinutes(), 0, 0);
    }

    onChange(updated);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const timeVal = e.target.value;
    if (!timeVal) return;

    const [hours, minutes] = timeVal.split(":").map(Number);
    const updated = value ? new Date(value) : new Date();

    if (!isNaN(hours) && !isNaN(minutes)) {
      updated.setHours(hours, minutes, 0, 0);
      onChange(updated);
    }
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <Button
            className={cn("w-full justify-start text-left", className)}
            disabled={disabled}
            id={id}
            variant="outline"
          >
            <IconCalendar className="size-4" />
            {value ? (
              <span>{formatDateTime(value)}</span>
            ) : (
              <span className="font-normal text-muted-foreground">{placeholder}</span>
            )}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-auto p-0">
        <div className="flex flex-col">
          <Calendar mode="single" onSelect={handleDateSelect} selected={value} />
          <div className="border-t p-3">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="date-time-picker-time">Hora</Label>
              <Input
                disabled={disabled}
                id="date-time-picker-time"
                onChange={handleTimeChange}
                type="time"
                value={timeString}
              />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
