import chalk from 'chalk';
import { MCPClient, Accommodation, AccommodationSearchParams } from './mcp-client';
import { formatDate, addDays } from './utils/date-utils';
import { formatPrice, formatRating } from './utils/formatting';

export interface SearchParams {
    city: string;
    checkIn: string;
    checkOut?: string;
    nights?: number;
    guests: number;
    maxPrice?: number;
    minRating?: number;
    amenities?: string[];
}

export interface SearchResult {
    accommodations: Accommodation[];
    city: string;
    checkIn: string;
    checkOut: string;
    searchMetadata: {
        totalResults: number;
        averagePrice?: number;
        currency?: string;
    };
}

export class AccommodationFinder {
    private mcpClient: MCPClient;
    private connected: boolean = false;

    constructor() {
        this.mcpClient = new MCPClient();
    }

    /**
     * Connect to the MCP server
     */
    async connect(): Promise<void> {
        await this.mcpClient.connect();
        this.connected = true;
    }

    /**
     * Disconnect from the MCP server
     */
    async disconnect(): Promise<void> {
        await this.mcpClient.disconnect();
        this.connected = false;
    }

    /**
     * Search for accommodations in a city
     */
    async searchAccommodations(params: SearchParams): Promise<Accommodation[]> {
        const { city, checkIn, checkOut, nights, guests, maxPrice, minRating, amenities } = params;

        // Check if connected - ADD DEBUG
        console.log(chalk.gray(`   Debug: connected=${this.connected}, mcpClient.isConnected()=${this.mcpClient.isConnected()}`));

        if (!this.connected) {
            throw new Error('MCP client not connected. Call connect() first.');
        }

        // Calculate checkout date if not provided
        let finalCheckOut = checkOut;
        if (!finalCheckOut && nights) {
            const checkInDate = new Date(checkIn);
            finalCheckOut = formatDate(addDays(checkInDate, nights));
        }

        if (!finalCheckOut) {
            throw new Error('Either checkOut date or nights must be provided');
        }

        try {
            // First, get location suggestions to ensure we have the right city
            const suggestions = await this.mcpClient.getSearchSuggestions(city);

            if (suggestions.length === 0) {
                console.warn(chalk.yellow(`⚠ No location found for "${city}". Trying direct search...`));
            }

            // Use the first suggestion if available, otherwise use the city name directly
            const searchQuery = suggestions.length > 0 ? suggestions[0]!.name : city;

            // Search for accommodations
            const searchParams: AccommodationSearchParams = {
                query: searchQuery,
                checkIn,
                checkOut: finalCheckOut,
                rooms: 1,
                adults: guests,
                children: [],
                minRating,
                maxPrice,
                amenities,
            };

            const accommodations = await this.mcpClient.searchAccommodations(searchParams);

            // Filter and sort results
            let filteredAccommodations = accommodations;

            // Apply additional filtering if needed
            if (maxPrice) {
                filteredAccommodations = filteredAccommodations.filter(
                    acc => !acc.price || acc.price.amount <= maxPrice
                );
            }

            if (minRating) {
                filteredAccommodations = filteredAccommodations.filter(
                    acc => !acc.rating || acc.rating >= minRating
                );
            }

            // Sort by rating (descending) and then by price (ascending)
            filteredAccommodations.sort((a, b) => {
                // First sort by rating
                const ratingA = a.rating || 0;
                const ratingB = b.rating || 0;
                if (ratingB !== ratingA) {
                    return ratingB - ratingA;
                }

                // Then by price
                const priceA = a.price?.amount || Infinity;
                const priceB = b.price?.amount || Infinity;
                return priceA - priceB;
            });

            return filteredAccommodations;
        } catch (error) {
            throw new Error(
                `Failed to search accommodations in ${city}: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    /**
     * Search for accommodations near a specific location (by coordinates)
     */
    async searchByRadius(
        latitude: number,
        longitude: number,
        radiusKm: number,
        checkIn: string,
        checkOut: string,
        guests: number,
        options?: {
            maxPrice?: number;
            minRating?: number;
        }
    ): Promise<Accommodation[]> {
        if (!this.connected) {
            throw new Error('MCP client not connected. Call connect() first.');
        }

        try {
            const accommodations = await this.mcpClient.searchAccommodationsByRadius({
                latitude,
                longitude,
                radiusKm,
                checkIn,
                checkOut,
                rooms: 1,
                adults: guests,
                children: [],
                minRating: options?.minRating,
                maxPrice: options?.maxPrice,
            });

            return accommodations;
        } catch (error) {
            throw new Error(
                `Radius search failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    /**
     * Compare prices across multiple date ranges
     */
    async comparePrices(
        city: string,
        dateRanges: Array<{ checkIn: string; checkOut: string }>,
        guests: number
    ): Promise<Array<{ dateRange: string; averagePrice: number; currency: string }>> {
        const results: Array<{ dateRange: string; averagePrice: number; currency: string }> = [];

        for (const range of dateRanges) {
            try {
                const accommodations = await this.searchAccommodations({
                    city,
                    checkIn: range.checkIn,
                    checkOut: range.checkOut,
                    guests,
                });

                if (accommodations.length > 0) {
                    const prices = accommodations
                        .filter(acc => acc.price)
                        .map(acc => acc.price!.amount);

                    if (prices.length > 0) {
                        const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;
                        const currency = accommodations.find(acc => acc.price)?.price?.currency || 'EUR';

                        results.push({
                            dateRange: `${range.checkIn} to ${range.checkOut}`,
                            averagePrice: Math.round(average * 100) / 100,
                            currency,
                        });
                    }
                }
            } catch (error) {
                console.error(chalk.red(`Error comparing prices for ${range.checkIn}:`), error);
            }
        }

        return results;
    }

    /**
     * Find the best value accommodations (good rating, reasonable price)
     */
    findBestValue(accommodations: Accommodation[]): Accommodation[] {
        // Calculate value score: rating / (price per night / 100)
        // Higher score = better value
        const scoredAccommodations = accommodations
            .filter(acc => acc.rating && acc.price)
            .map(acc => ({
                accommodation: acc,
                valueScore: acc.rating! / (acc.price!.amount / 100),
            }))
            .sort((a, b) => b.valueScore - a.valueScore);

        return scoredAccommodations.slice(0, 5).map(item => item.accommodation);
    }

    /**
     * Display search results in a formatted table
     */
    displayResults(accommodations: Accommodation[], city: string): void {
        if (accommodations.length === 0) {
            console.log(chalk.yellow(`\n⚠ No accommodations found in ${city}\n`));
            return;
        }

        console.log(chalk.blue.bold(`\n🏨 Found ${accommodations.length} accommodation(s) in ${city}\n`));
        console.log(chalk.gray('─'.repeat(80)));

        accommodations.forEach((acc, idx) => {
            console.log(chalk.cyan.bold(`\n${idx + 1}. ${acc.name}`));

            if (acc.rating) {
                console.log(chalk.yellow(`   ⭐ ${formatRating(acc.rating)}`));
            }

            if (acc.price) {
                console.log(chalk.green(`   💰 ${formatPrice(acc.price.amount, acc.price.currency)}/night`));
            }

            if (acc.address) {
                console.log(chalk.white(`   📍 ${acc.address}`));
            }

            if (acc.amenities && acc.amenities.length > 0) {
                const amenitiesDisplay = acc.amenities.slice(0, 5).join(', ');
                console.log(chalk.gray(`   🏨 ${amenitiesDisplay}${acc.amenities.length > 5 ? '...' : ''}`));
            }

            if (acc.url) {
                console.log(chalk.blue(`   🔗 ${acc.url}`));
            }

            console.log(chalk.gray('   ' + '─'.repeat(76)));
        });

        // Display summary statistics
        this.displaySummaryStats(accommodations);
    }

    /**
     * Display summary statistics for search results
     */
    private displaySummaryStats(accommodations: Accommodation[]): void {
        const withPrices = accommodations.filter(acc => acc.price);
        const withRatings = accommodations.filter(acc => acc.rating);

        console.log(chalk.blue.bold('\n📊 Summary Statistics\n'));

        if (withPrices.length > 0) {
            const prices = withPrices.map(acc => acc.price!.amount);
            const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
            const minPrice = Math.min(...prices);
            const maxPrice = Math.max(...prices);
            const currency = withPrices[0]!.price!.currency;

            console.log(chalk.white(`   Average Price: ${formatPrice(avgPrice, currency)}/night`));
            console.log(chalk.white(`   Price Range: ${formatPrice(minPrice, currency)} - ${formatPrice(maxPrice, currency)}`));
        }

        if (withRatings.length > 0) {
            const ratings = withRatings.map(acc => acc.rating!);
            const avgRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

            console.log(chalk.white(`   Average Rating: ${formatRating(avgRating)}`));
        }

        console.log();
    }

    /**
     * Get top N accommodations by specific criteria
     */
    getTopN(accommodations: Accommodation[], n: number, criteria: 'rating' | 'price' | 'value'): Accommodation[] {
        let sorted = [...accommodations];

        switch (criteria) {
            case 'rating':
                sorted = sorted.filter(acc => acc.rating).sort((a, b) => b.rating! - a.rating!);
                break;
            case 'price':
                sorted = sorted.filter(acc => acc.price).sort((a, b) => a.price!.amount - b.price!.amount);
                break;
            case 'value':
                return this.findBestValue(accommodations).slice(0, n);
        }

        return sorted.slice(0, n);
    }

    /**
     * Check if MCP client is connected
     */
    isConnected(): boolean {
        return this.connected;
    }
}