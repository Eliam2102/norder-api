import { formatInTimeZone, toDate } from 'date-fns-tz';
import { addHours, startOfDay, endOfDay, addDays, subDays } from 'date-fns';
import { env } from '../config/env';

const TIMEZONE = env.TZ; // 'America/Merida'

/**
 * Returns the current Date object representing 'now'.
 * Note: JS Date objects are always UTC internally or system-local.
 * When dealing with timezones, it's often better to work with ISO strings or use date-fns-tz helper to format output.
 * However, for logic ensuring we are 'thinking' in Merida time for day boundaries:
 */
export const now = () => new Date();

/**
 * Formats a date to ISO string in the target timezone
 */
export const formatToMerida = (date: Date, fmt: string = "yyyy-MM-dd'T'HH:mm:ssXXX") => {
    return formatInTimeZone(date, TIMEZONE, fmt);
};

/**
 * Get start of day in Merida Timezone
 */
export const getStartOfDayMerida = (date: Date = new Date()) => {
    // trick: get ISO string in Merida, parse back to date
    const iso = formatInTimeZone(date, TIMEZONE, 'yyyy-MM-dd');
    // This constructs a date at 00:00:00 of that day in LOCAL system time if not careful.
    // Ideally we keep DB dates in UTC, but logic depends on 'Day in Merida'.
    // We will assume input 'date' is UTC.
    // For 'start of day' logic relative to Merida:
    // e.g. 2026-01-20 00:00:00 Merida is 2026-01-20 06:00:00 UTC

    // Easiest is to use date-fns-tz toZonedTime if we want a Date object that LOOKS like Merida time components
    // but that is dangerous for DB shortage.

    // Better approach: Use the string for logic or comparisons?
    // Let's stick to standard UTC dates but helper to find "Midnight in Merida" as UTC Date.

    const meridaDateStr = formatInTimeZone(date, TIMEZONE, "yyyy-MM-dd'T'00:00:00XXX");
    return new Date(meridaDateStr);
};

export const getEndOfDayMerida = (date: Date = new Date()) => {
    const meridaDateStr = formatInTimeZone(date, TIMEZONE, "yyyy-MM-dd'T'23:59:59.999XXX");
    return new Date(meridaDateStr);
};

export const addDaysMerida = (date: Date, amount: number) => {
    return addDays(date, amount);
}

export const subDaysMerida = (date: Date, amount: number) => {
    return subDays(date, amount);
}
