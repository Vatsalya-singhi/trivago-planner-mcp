# 🗺️ Trivago Trip Planner

A powerful CLI tool for planning multi-city trips with smart accommodation recommendations using trivago's MCP (Model Context Protocol) server.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16%2B-green.svg)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ Features

- 🌍 **Multi-City Trip Planning** - Plan trips across multiple cities with automatic date distribution
- 🏨 **Smart Accommodation Search** - Find the best hotels using trivago's comprehensive database
- 💰 **Budget-Friendly Options** - Filter by price and find the best value accommodations
- ⭐ **Quality Filtering** - Search by minimum rating to ensure quality stays
- 📊 **Price Comparison** - Compare accommodation prices across different date ranges
- 📍 **Radius Search** - Find hotels near specific locations or landmarks
- 🎨 **Beautiful CLI Interface** - Colorful, well-formatted output for easy reading
- 📤 **Export Capabilities** - Export itineraries to JSON or Markdown formats

## 🚀 Quick Start

### Prerequisites

- Node.js 16 or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/trivago-trip-planner.git
cd trivago-trip-planner

# Install dependencies
npm install

# Build the project
npm run build
```

### Basic Usage

#### Plan a Multi-City Trip

```bash
npm start plan -- --cities "Tokyo,Kyoto,Osaka" --dates "2026-01-15:2026-01-22" --guests 2
```

#### Find Budget Accommodations

```bash
npm start budget -- --city "Berlin" --date "2025-12-20" --nights 3 --guests 2 --max-price 150
```

## 📖 Documentation

### Commands

#### `plan` - Plan a Multi-City Trip

Plan a comprehensive trip across multiple cities with accommodation recommendations for each stop.

```bash
npm start plan -- [options]
```

**Options:**

- `-c, --cities <cities>` - Comma-separated list of cities (required)
  - Example: `"Paris,Amsterdam,Brussels"`
- `-d, --dates <dates>` - Date range in YYYY-MM-DD:YYYY-MM-DD format (required)
  - Example: `"2026-03-15:2026-03-22"`
- `-n, --nights <nights>` - Comma-separated nights per city (optional)
  - Example: `"3,2,2"` (must match number of cities and total days)
  - If omitted, nights are distributed evenly
- `-g, --guests <number>` - Number of guests (default: 2)
- `-b, --budget <amount>` - Maximum price per night
- `-r, --rating <min>` - Minimum rating 1-5 (default: 3)

**Examples:**

```bash
# European city tour
npm start plan -- --cities "London,Paris,Amsterdam" --dates "2026-06-01:2026-06-10" --guests 2 --budget 200

# Japan trip with custom night distribution
npm start plan -- --cities "Tokyo,Kyoto,Osaka" --dates "2026-01-15:2026-01-22" --nights "3,2,2" --guests 2

# Budget backpacking trip
npm start plan -- --cities "Berlin,Prague,Vienna" --dates "2026-07-10:2026-07-20" --budget 80 --rating 3.5
```

#### `budget` - Find Budget Accommodations

Search for the best accommodation deals in a single city.

```bash
npm start budget -- [options]
```

**Options:**

- `-c, --city <city>` - City name (required)
- `-d, --date <date>` - Check-in date in YYYY-MM-DD format (required)
- `-n, --nights <number>` - Number of nights (default: 1)
- `-g, --guests <number>` - Number of guests (default: 2)
- `--max-price <amount>` - Maximum price per night

**Examples:**

```bash
# Weekend getaway
npm start budget -- --city "Barcelona" --date "2026-05-15" --nights 2 --guests 2

# Business trip with budget constraint
npm start budget -- --city "Munich" --date "2026-09-20" --nights 3 --max-price 150

# Solo travel
npm start budget -- --city "Lisbon" --date "2026-04-10" --nights 5 --guests 1 --max-price 100
```

#### `interactive` - Interactive Mode

Coming soon! An interactive question-and-answer mode for easier trip planning.

```bash
npm start interactive
```

## 🏗️ Project Structure

```
trivago-trip-planner/
├── src/
│   ├── index.ts                 # CLI entry point
│   ├── mcp-client.ts            # MCP client wrapper for trivago API
│   ├── trip-planner.ts          # Core trip planning logic
│   ├── accommodation-finder.ts  # Hotel search and filtering
│   └── utils/
│       ├── date-utils.ts        # Date manipulation utilities
│       └── formatting.ts        # Output formatting helpers
├── dist/                        # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

## 🛠️ Development

### Setup Development Environment

```bash
# Install dependencies
npm install

# Run in development mode (with auto-reload)
npm run dev
```

### Build

```bash
# Compile TypeScript to JavaScript
npm run build

# Watch mode (auto-rebuild on changes)
npm run build:watch

# Clean build
npm run rebuild
```

### Code Quality

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code with Prettier
npm run format

# Check formatting
npm run format:check

# Type check without building
npm run type-check
```

### Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## 🔧 Configuration

Create a `.env` file in the root directory (copy from `.env.example`):

```bash
# MCP Server Configuration
MCP_SERVER_URL=https://mcp.trivago.com/mcp

# Default Settings
DEFAULT_GUESTS=2
DEFAULT_MIN_RATING=3.0
DEFAULT_CURRENCY=EUR

# Logging
LOG_LEVEL=info
```

## 📦 Global Installation

Install globally to use the `trip-planner` command from anywhere:

```bash
npm install -g .

# Now you can use it directly
trip-planner plan --cities "Rome,Florence,Venice" --dates "2026-05-01:2026-05-08"
```

## 🎯 Use Cases

### 1. Multi-City European Tour

```bash
npm start plan -- \
  --cities "Amsterdam,Berlin,Prague,Vienna" \
  --dates "2026-07-01:2026-07-15" \
  --guests 2 \
  --budget 180 \
  --rating 4
```

### 2. Weekend City Break

```bash
npm start budget -- \
  --city "Copenhagen" \
  --date "2026-08-15" \
  --nights 2 \
  --guests 2 \
  --max-price 200
```

### 3. Budget Backpacking Trip

```bash
npm start plan -- \
  --cities "Lisbon,Porto,Madrid,Barcelona" \
  --dates "2026-09-10:2026-09-24" \
  --guests 1 \
  --budget 60 \
  --rating 3
```

### 4. Business Trip

```bash
npm start budget -- \
  --city "Frankfurt" \
  --date "2026-10-05" \
  --nights 4 \
  --guests 1 \
  --rating 4
```

## 🧩 Architecture

This project demonstrates:

- **MCP Integration** - Proper use of the Model Context Protocol to communicate with trivago's API
- **Clean Architecture** - Separation of concerns with distinct layers (CLI, business logic, API client)
- **TypeScript Best Practices** - Strict typing, interfaces, and modern TypeScript features
- **CLI Design** - User-friendly command-line interface with clear options and beautiful output
- **Error Handling** - Comprehensive error handling with helpful messages
- **Modularity** - Well-organized codebase with reusable utilities

### Key Components

#### MCPClient (`mcp-client.ts`)

Handles all communication with trivago's MCP server:

- Connection management
- Tool invocations (search suggestions, accommodation search, radius search)
- Response parsing and error handling

#### TripPlanner (`trip-planner.ts`)

Core business logic for trip planning:

- Itinerary creation and validation
- Date distribution across cities
- Result formatting and display
- Export functionality

#### AccommodationFinder (`accommodation-finder.ts`)

Hotel search and filtering:

- Search orchestration
- Result filtering and sorting
- Price comparison
- Best value calculation

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Write TypeScript with strict typing
- Follow the existing code style
- Add comments for complex logic
- Update documentation for new features
- Ensure all tests pass before submitting

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [trivago](https://www.trivago.com/) - For providing the MCP server and accommodation data
- [Anthropic](https://www.anthropic.com/) - For the Model Context Protocol specification
- [Commander.js](https://github.com/tj/commander.js/) - For the excellent CLI framework
- [Chalk](https://github.com/chalk/chalk) - For beautiful terminal colors

## 📧 Contact

Your Name - [@yourtwitter](https://twitter.com/yourtwitter) - your.email@example.com

Project Link: [https://github.com/Vatsalya-singhi/trivago-trip-planner](https://github.com/Vatsalya-singhi/trivago-trip-planner)

## 📊 Example Output

```
🗺️  Trip Planner - Powered by trivago MCP

✅ Itinerary created successfully

Trip Itinerary:
  1. Tokyo
     2026-01-15 → 2026-01-18 (3 nights)
  2. Kyoto
     2026-01-18 → 2026-01-20 (2 nights)
  3. Osaka
     2026-01-20 → 2026-01-22 (2 nights)

Guests: 2

🔍 Searching for accommodations...

Searching in Tokyo...
  ✓ Found 15 options
Searching in Kyoto...
  ✓ Found 12 options
Searching in Osaka...
  ✓ Found 18 options

✅ Accommodation search complete

═══════════════════════════════════════════════════════
                   TRIP SUMMARY
═══════════════════════════════════════════════════════

📍 TOKYO
   2026-01-15 → 2026-01-18 (3 nights)
   ─────────────────────────────────────────────────────

   1. Hotel Gracery Shinjuku
      ⭐ Rating: ⭐⭐⭐⭐☆ (4.2/5.0)
      💰 €120.00/night
         Total: €360.00 for 3 nights
      📍 1-19-1 Kabukicho, Shinjuku-ku, Tokyo
      🏨 WiFi, Restaurant, Bar
      🔗 https://www.trivago.com/...

[... more results ...]

═══════════════════════════════════════════════════════
Total Trip Duration: 7 nights
Guests: 2
Estimated Total Cost: €1,250.00
(Based on first accommodation option per city)
═══════════════════════════════════════════════════════
```

## 🐛 Troubleshooting

### Common Issues

**Issue: "MCP connection failed"**

- Check your internet connection
- Verify the MCP_SERVER_URL in your .env file
- Ensure trivago's MCP server is accessible

**Issue: "No accommodations found"**

- Try a different date range
- Adjust your filters (budget, rating)
- Verify the city name spelling

**Issue: TypeScript compilation errors**

```bash
npm run clean
npm install
npm run build
```

## 💡 Tips

- Use `--budget` to filter by price range
- Higher `--rating` values return better quality accommodations
- Distribute nights strategically for better accommodation availability
- Check multiple date ranges to find the best prices
- Use descriptive city names (e.g., "New York City" vs "New York")

---

**Made with ❤️ for the trivago coding challenge**
