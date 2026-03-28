import { clsx } from "clsx";
import { format } from "date-fns";

export function cn(...parts: Array<string | false | null | undefined>) {
  return clsx(parts);
}

export function formatCurrency(amountInPaisaOrCents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format(amountInPaisaOrCents / 100);
}

export function formatDate(date: string | Date) {
  return format(new Date(date), "dd MMM yyyy");
}

export function monthKey(date = new Date()) {
  return format(date, "yyyy-MM");
}
