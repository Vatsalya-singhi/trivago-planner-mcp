import chalk from 'chalk';
import { AccommodationFinder } from './accommodation-finder';
import { calculateNights, addDays, formatDate, distributeDays } from './utils/date-utils';
import { formatPrice, formatRating } from './utils/formatting';

export interface TripSegment {
    city: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    accommodations?: any[];
}

export interface TripItinerary {
    segments: TripSegment[];
    totalNights: number;
    guests: number;
    maxBudget?: number;
    minRating: number;
}

export interface CreateItineraryParams {
    cities: string[];
    startDate: string;
    endDate: string;
    nightsPerCity?: number[];
    guests: number;
    maxBudget?: number;
    minRating: number;
}

export class TripPlanner {
    /**
     * Create a trip itinerary from user inputs
     */
    async createItinerary(params: CreateItineraryParams): Promise<TripItinerary> {
        const { cities, startDate, endDate, nightsPerCity, guests, maxBudget, minRating } = params;

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            throw new Error('Invalid date format. Use YYYY-MM-DD');
        }

        if (start >= end) {
            throw new Error('Start date must be before end date');
        }

        const totalNights = calculateNights(start, end);

        // Validate nights per city if provided
        if (nightsPerCity) {
            if (nightsPerCity.length !== cities.length) {
                throw new Error('Number of nights must match number of cities');
            }

            const totalSpecifiedNights = nightsPerCity.reduce((sum, n) => sum + n, 0);
            if (totalSpecifiedNights !== totalNights) {
                throw new Error(`Total nights (${totalSpecifiedNights}) doesn't match date range (${totalNights} nights)`);
            }
        }

        // Distribute nights across cities
        const nightsDistribution = nightsPerCity || distributeDays(totalNights, cities.length);

        // Create trip segments
        const segments: TripSegment[] = [];
        let currentDate = new Date(start);

        for (let i = 0; i < cities.length; i++) {
            const nights = nightsDistribution[i] ?? 1;
            const checkIn = formatDate(currentDate);
            const checkOut = formatDate(addDays(currentDate, nights));

            segments.push({
                city: cities[i]!,
                checkIn,
                checkOut,
                nights,
                accommodations: [],
            });

            currentDate = addDays(currentDate, nights);
        }

        console.log(chalk.green('✅ Itinerary created successfully\n'));
        this.displayItinerarySummary(segments, guests);

        return {
            segments,
            totalNights,
            guests,
            maxBudget,
            minRating,
        };
    }

    /**
     * Find accommodations for each segment of the trip
     */
    async findAccommodations(
        itinerary: TripItinerary,
        finder: AccommodationFinder
    ): Promise<void> {
        console.log(chalk.blue('\n🔍 Searching for accommodations...\n'));

        for (const segment of itinerary.segments) {
            console.log(chalk.gray(`Searching in ${segment.city}...`));

            try {
                const accommodations = await finder.searchAccommodations({
                    city: segment.city,
                    checkIn: segment.checkIn,
                    checkOut: segment.checkOut,
                    guests: itinerary.guests,
                    maxPrice: itinerary.maxBudget,
                    minRating: itinerary.minRating,
                });

                segment.accommodations = accommodations.slice(0, 3); // Top 3 results per city

                if (accommodations.length > 0) {
                    console.log(chalk.green(`  ✓ Found ${accommodations.length} options`));
                } else {
                    console.log(chalk.yellow(`  ⚠ No accommodations found`));
                }
            } catch (error) {
                console.error(chalk.red(`  ✗ Error searching in ${segment.city}:`), error);
                segment.accommodations = [];
            }
        }

        console.log(chalk.green('\n✅ Accommodation search complete\n'));
    }

    /**
     * Display the complete trip results
     */
    displayResults(itinerary: TripItinerary): void {
        console.log(chalk.blue.bold('═══════════════════════════════════════════════════════'));
        console.log(chalk.blue.bold('                   TRIP SUMMARY                        '));
        console.log(chalk.blue.bold('═══════════════════════════════════════════════════════\n'));

        let totalEstimatedCost = 0;

        for (let i = 0; i < itinerary.segments.length; i++) {
            const segment = itinerary.segments[i]!;

            console.log(chalk.cyan.bold(`\n📍 ${segment.city.toUpperCase()}`));
            console.log(chalk.gray(`   ${segment.checkIn} → ${segment.checkOut} (${segment.nights} night${segment.nights > 1 ? 's' : ''})`));
            console.log(chalk.gray('   ─────────────────────────────────────────────────────'));

            if (segment.accommodations && segment.accommodations.length > 0) {
                segment.accommodations.forEach((acc, idx) => {
                    console.log(chalk.white(`\n   ${idx + 1}. ${acc.name}`));

                    if (acc.rating) {
                        console.log(chalk.yellow(`      ⭐ Rating: ${formatRating(acc.rating)}`));
                    }

                    if (acc.price) {
                        const totalPrice = acc.price.amount * segment.nights;
                        totalEstimatedCost += totalPrice;
                        console.log(chalk.green(`      💰 ${formatPrice(acc.price.amount, acc.price.currency)}/night`));
                        console.log(chalk.green(`         Total: ${formatPrice(totalPrice, acc.price.currency)} for ${segment.nights} night${segment.nights > 1 ? 's' : ''}`));
                    }

                    if (acc.address) {
                        console.log(chalk.gray(`      📍 ${acc.address}`));
                    }

                    if (acc.amenities && acc.amenities.length > 0) {
                        console.log(chalk.gray(`      🏨 ${acc.amenities.slice(0, 3).join(', ')}`));
                    }

                    if (acc.url) {
                        console.log(chalk.blue(`      🔗 ${acc.url}`));
                    }
                });
            } else {
                console.log(chalk.yellow('\n   ⚠ No accommodations found for this city'));
            }
        }

        // Display total summary
        console.log(chalk.blue.bold('\n═══════════════════════════════════════════════════════'));
        console.log(chalk.white.bold(`Total Trip Duration: ${itinerary.totalNights} nights`));
        console.log(chalk.white.bold(`Guests: ${itinerary.guests}`));

        if (totalEstimatedCost > 0) {
            const currency = itinerary.segments[0]?.accommodations?.[0]?.price?.currency || 'EUR';
            console.log(chalk.green.bold(`Estimated Total Cost: ${formatPrice(totalEstimatedCost, currency)}`));
            console.log(chalk.gray(`(Based on first accommodation option per city)`));
        }

        console.log(chalk.blue.bold('═══════════════════════════════════════════════════════\n'));
    }

    /**
     * Display a summary of the itinerary before searching
     */
    private displayItinerarySummary(segments: TripSegment[], guests: number): void {
        console.log(chalk.cyan('Trip Itinerary:'));

        segments.forEach((segment, idx) => {
            console.log(chalk.white(`  ${idx + 1}. ${segment.city}`));
            console.log(chalk.gray(`     ${segment.checkIn} → ${segment.checkOut} (${segment.nights} night${segment.nights > 1 ? 's' : ''})`));
        });

        console.log(chalk.white(`\nGuests: ${guests}`));
    }

    /**
     * Calculate total estimated budget for the trip
     */
    calculateTotalBudget(itinerary: TripItinerary): number | null {
        let total = 0;
        let hasPrice = false;

        for (const segment of itinerary.segments) {
            if (segment.accommodations && segment.accommodations.length > 0) {
                const firstAcc = segment.accommodations[0];
                if (firstAcc?.price) {
                    total += firstAcc.price.amount * segment.nights;
                    hasPrice = true;
                }
            }
        }

        return hasPrice ? total : null;
    }

    /**
     * Export itinerary to JSON
     */
    exportToJSON(itinerary: TripItinerary): string {
        return JSON.stringify(itinerary, null, 2);
    }

    /**
     * Export itinerary to Markdown
     */
    exportToMarkdown(itinerary: TripItinerary): string {
        let markdown = '# Trip Itinerary\n\n';
        markdown += `**Total Duration:** ${itinerary.totalNights} nights\n`;
        markdown += `**Guests:** ${itinerary.guests}\n\n`;

        itinerary.segments.forEach((segment, idx) => {
            markdown += `## ${idx + 1}. ${segment.city}\n`;
            markdown += `**Dates:** ${segment.checkIn} to ${segment.checkOut} (${segment.nights} night${segment.nights > 1 ? 's' : ''})\n\n`;

            if (segment.accommodations && segment.accommodations.length > 0) {
                markdown += '### Accommodation Options\n\n';

                segment.accommodations.forEach((acc, accIdx) => {
                    markdown += `#### ${accIdx + 1}. ${acc.name}\n`;
                    if (acc.rating) markdown += `- Rating: ${'⭐'.repeat(Math.round(acc.rating))}\n`;
                    if (acc.price) markdown += `- Price: ${acc.price.amount} ${acc.price.currency}/night\n`;
                    if (acc.address) markdown += `- Address: ${acc.address}\n`;
                    if (acc.url) markdown += `- [View on trivago](${acc.url})\n`;
                    markdown += '\n';
                });
            }

            markdown += '---\n\n';
        });

        return markdown;
    }
}