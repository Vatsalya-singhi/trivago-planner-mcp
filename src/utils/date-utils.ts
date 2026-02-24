/**
 * Calculate the number of nights between two dates
 */
export function calculateNights(startDate: Date, endDate: Date): number {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

/**
 * Subtract days from a date
 */
export function subtractDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
}

/**
 * Format date to YYYY-MM-DD string
 */
export function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Parse date string (YYYY-MM-DD) to Date object
 */
export function parseDate(dateString: string): Date {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        throw new Error(`Invalid date format: ${dateString}. Use YYYY-MM-DD`);
    }
    return date;
}

/**
 * Check if a date is in the past
 */
export function isPast(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
}

/**
 * Check if a date is in the future
 */
export function isFuture(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date > today;
}

/**
 * Get today's date at midnight
 */
export function getToday(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

/**
 * Distribute total days across multiple cities as evenly as possible
 * Example: 7 days across 3 cities = [3, 2, 2] or [2, 3, 2]
 */
export function distributeDays(totalDays: number, numCities: number): number[] {
    if (numCities <= 0) {
        throw new Error('Number of cities must be greater than 0');
    }

    if (totalDays < numCities) {
        throw new Error('Total days must be at least equal to number of cities');
    }

    const baseDays = Math.floor(totalDays / numCities);
    const remainder = totalDays % numCities;

    const distribution: number[] = new Array(numCities).fill(baseDays);

    // Distribute the remainder, prioritizing earlier cities
    for (let i = 0; i < remainder; i++) {
        distribution[i]! += 1;
    }

    return distribution;
}

/**
 * Format date range as human-readable string
 * Example: "Dec 20, 2025 - Dec 24, 2025"
 */
export function formatDateRange(startDate: Date, endDate: Date): string {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    };

    const start = startDate.toLocaleDateString('en-US', options);
    const end = endDate.toLocaleDateString('en-US', options);

    return `${start} - ${end}`;
}

/**
 * Get day of week from date
 * Returns: "Monday", "Tuesday", etc.
 */
export function getDayOfWeek(date: Date): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()]!;
}

/**
 * Calculate dates for a week starting from a given date
 */
export function getWeekDates(startDate: Date): Date[] {
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
        dates.push(addDays(startDate, i));
    }
    return dates;
}

/**
 * Get the first and last day of a month
 */
export function getMonthBounds(year: number, month: number): { start: Date; end: Date } {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);
    return { start, end };
}

/**
 * Check if two date ranges overlap
 */
export function doRangesOverlap(
    start1: Date,
    end1: Date,
    start2: Date,
    end2: Date
): boolean {
    return start1 <= end2 && start2 <= end1;
}

/**
 * Generate an array of dates between start and end (inclusive)
 */
export function getDateRange(startDate: Date, endDate: Date): Date[] {
    const dates: Date[] = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        dates.push(new Date(currentDate));
        currentDate = addDays(currentDate, 1);
    }

    return dates;
}

/**
 * Format duration in a human-readable way
 * Example: 1 night, 5 nights, 1 week, 2 weeks
 */
export function formatDuration(nights: number): string {
    if (nights === 1) {
        return '1 night';
    }

    if (nights === 7) {
        return '1 week';
    }

    if (nights % 7 === 0) {
        const weeks = nights / 7;
        return `${weeks} week${weeks > 1 ? 's' : ''}`;
    }

    return `${nights} nights`;
}

/**
 * Validate date range
 */
export function isValidDateRange(startDate: Date, endDate: Date): boolean {
    return startDate < endDate && !isNaN(startDate.getTime()) && !isNaN(endDate.getTime());
}

/**
 * Get number of days until a specific date
 */
export function daysUntil(targetDate: Date): number {
    const today = getToday();
    return calculateNights(today, targetDate);
}

/**
 * Check if a date falls on a weekend
 */
export function isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
}

/**
 * Generate date ranges for price comparison
 * Example: Generate 4 weekends in a month for comparison
 */
export function generateComparisonRanges(
    baseDate: Date,
    nights: number,
    count: number = 4
): Array<{ checkIn: string; checkOut: string }> {
    const ranges: Array<{ checkIn: string; checkOut: string }> = [];

    for (let i = 0; i < count; i++) {
        const checkIn = addDays(baseDate, i * 7);
        const checkOut = addDays(checkIn, nights);

        ranges.push({
            checkIn: formatDate(checkIn),
            checkOut: formatDate(checkOut),
        });
    }

    return ranges;
}