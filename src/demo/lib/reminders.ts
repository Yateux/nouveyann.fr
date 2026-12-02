import { addDays } from "@/demo/lib/dates";

/** Days after which an unsigned quote is followed up. */
export const QUOTE_REMINDER_DAYS = 7;
/** Days after which an unpaid invoice is followed up. */
export const INVOICE_REMINDER_DAYS = 30;

export function quoteReminderDay(sentOn: string): string {
  return addDays(sentOn, QUOTE_REMINDER_DAYS);
}

export function invoiceReminderDay(issuedOn: string): string {
  return addDays(issuedOn, INVOICE_REMINDER_DAYS);
}
