#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { TripPlanner } from './trip-planner';
import { AccommodationFinder } from './accommodation-finder';

const program = new Command();

program
    .name('trip-planner')
    .description('Plan multi-city trips with smart accommodation recommendations using trivago')
    .version('1.0.0');

// Main planning command
program
    .command('plan')
    .description('Plan a multi-city trip with accommodation recommendations')
    .option('-c, --cities <cities>', 'Comma-separated list of cities (e.g., "Tokyo,Kyoto,Osaka")')
    .option('-d, --dates <dates>', 'Date range in format YYYY-MM-DD:YYYY-MM-DD')
    .option('-n, --nights <nights>', 'Comma-separated nights per city (e.g., "3,2,2")')
    .option('-g, --guests <number>', 'Number of guests', '2')
    .option('-b, --budget <amount>', 'Maximum price per night')
    .option('-r, --rating <min>', 'Minimum rating (1-5)', '3')
    .action(async (options) => {
        try {
            console.log(chalk.blue.bold('\n🗺️  Trip Planner - Powered by trivago MCP\n'));

            if (!options.cities || !options.dates) {
                console.error(chalk.red('Error: --cities and --dates are required'));
                process.exit(1);
            }

            const planner = new TripPlanner();
            const finder = new AccommodationFinder();

            await finder.connect();

            const cities = options.cities.split(',').map((c: string) => c.trim());
            const [startDate, endDate] = options.dates.split(':');
            const nightsPerCity = options.nights
                ? options.nights.split(',').map((n: string) => parseInt(n.trim()))
                : undefined;

            const itinerary = await planner.createItinerary({
                cities,
                startDate,
                endDate,
                nightsPerCity,
                guests: parseInt(options.guests),
                maxBudget: options.budget ? parseFloat(options.budget) : undefined,
                minRating: parseFloat(options.rating),
            });

            await planner.findAccommodations(itinerary, finder);
            planner.displayResults(itinerary);

            await finder.disconnect();
        } catch (error) {
            console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
            process.exit(1);
        }
    });

// Budget finder command
program
    .command('budget')
    .description('Find the best accommodation deals for a single city')
    .requiredOption('-c, --city <city>', 'City name')
    .requiredOption('-d, --date <date>', 'Check-in date (YYYY-MM-DD)')
    .option('-n, --nights <number>', 'Number of nights', '1')
    .option('-g, --guests <number>', 'Number of guests', '2')
    .option('--max-price <amount>', 'Maximum price per night')
    .action(async (options) => {
        try {
            console.log(chalk.blue.bold('\n💰 Budget Finder - Powered by trivago MCP\n'));

            const finder = new AccommodationFinder();
            await finder.connect();

            const results = await finder.searchAccommodations({
                city: options.city,
                checkIn: options.date,
                nights: parseInt(options.nights),
                guests: parseInt(options.guests),
                maxPrice: options.maxPrice ? parseFloat(options.maxPrice) : undefined,
            });

            finder.displayResults(results, options.city);

            await finder.disconnect();
        } catch (error) {
            console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
            process.exit(1);
        }
    });

// Interactive mode
program
    .command('interactive')
    .description('Start interactive trip planning mode')
    .action(async () => {
        console.log(chalk.blue.bold('\n🌟 Interactive Mode - Coming Soon!\n'));
        console.log(chalk.yellow('This feature is under development.'));
        console.log(chalk.gray('For now, use: trip-planner plan --cities "Berlin,Munich" --dates "2025-12-20:2025-12-27"\n'));
    });

// Parse arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
    program.outputHelp();
}