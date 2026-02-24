import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';

export interface SearchSuggestion {
    name: string;
    type: string;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
}

export interface AccommodationSearchParams {
    query: string;
    checkIn: string;
    checkOut: string;
    rooms?: number;
    adults?: number;
    children?: number[];
    minRating?: number;
    maxPrice?: number;
    amenities?: string[];
}

export interface RadiusSearchParams {
    latitude: number;
    longitude: number;
    radiusKm: number;
    checkIn: string;
    checkOut: string;
    rooms?: number;
    adults?: number;
    children?: number[];
    minRating?: number;
    maxPrice?: number;
}

export interface Accommodation {
    id: string;
    name: string;
    rating?: number;
    price?: {
        amount: number;
        currency: string;
    };
    address?: string;
    amenities?: string[];
    url?: string;
    imageUrl?: string;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
}

export class MCPClient {
    private client: Client | null = null;
    private transport: SSEClientTransport | null = null;
    private serverUrl: string;
    private connected: boolean = false;

    constructor(serverUrl: string = 'https://mcp.trivago.com/mcp') {
        this.serverUrl = serverUrl;
    }

    /**
     * Connect to the trivago MCP server
     */
    async connect(): Promise<void> {
        try {
            // Create SSE transport for HTTP-based MCP server
            this.transport = new SSEClientTransport(new URL(this.serverUrl));

            this.client = new Client(
                {
                    name: 'trivago-trip-planner',
                    version: '1.0.0',
                },
                {
                    capabilities: {
                    },
                }
            );

            await this.client.connect(this.transport);
            this.connected = true;

            console.log('✅ Connected to trivago MCP server');
        } catch (error) {
            this.connected = false;
            throw new Error(`Failed to connect to MCP server: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Disconnect from the MCP server
     */
    async disconnect(): Promise<void> {
        if (this.client) {
            await this.client.close();
            this.client = null;
            this.transport = null;
            this.connected = false;
            console.log('✅ Disconnected from trivago MCP server');
        }
    }

    /**
     * Get search suggestions for a location query
     */
    async getSearchSuggestions(query: string): Promise<SearchSuggestion[]> {
        if (!this.connected || !this.client) {
            throw new Error('MCP client not connected');
        }

        try {
            const result = await this.client.callTool({
                name: 'trivago-search-suggestions',
                arguments: {
                    query,
                },
            });

            // Parse the result based on trivago's response format
            return this.parseSearchSuggestions(result);
        } catch (error) {
            throw new Error(`Search suggestions failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Search for accommodations
     */
    async searchAccommodations(params: AccommodationSearchParams): Promise<Accommodation[]> {
        if (!this.connected || !this.client) {
            throw new Error('MCP client not connected');
        }

        try {
            const result = await this.client.callTool({
                name: 'trivago-accommodation-search',
                arguments: {
                    query: params.query,
                    check_in: params.checkIn,
                    check_out: params.checkOut,
                    rooms: params.rooms || 1,
                    adults: params.adults || 2,
                    children: params.children || [],
                    min_rating: params.minRating,
                    max_price: params.maxPrice,
                    amenities: params.amenities || [],
                },
            });

            return this.parseAccommodations(result);
        } catch (error) {
            throw new Error(`Accommodation search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Search for accommodations by radius
     */
    async searchAccommodationsByRadius(params: RadiusSearchParams): Promise<Accommodation[]> {
        if (!this.connected || !this.client) {
            throw new Error('MCP client not connected');
        }

        try {
            const result = await this.client.callTool({
                name: 'trivago-accommodation-radius-search',
                arguments: {
                    latitude: params.latitude,
                    longitude: params.longitude,
                    radius_km: params.radiusKm,
                    check_in: params.checkIn,
                    check_out: params.checkOut,
                    rooms: params.rooms || 1,
                    adults: params.adults || 2,
                    children: params.children || [],
                    min_rating: params.minRating,
                    max_price: params.maxPrice,
                },
            });

            return this.parseAccommodations(result);
        } catch (error) {
            throw new Error(`Radius search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Parse search suggestions from MCP response
     */
    private parseSearchSuggestions(result: any): SearchSuggestion[] {
        // This parsing logic depends on trivago's actual response format
        // Adjust based on their API documentation
        try {
            const content = result.content || [];
            const suggestions: SearchSuggestion[] = [];

            for (const item of content) {
                if (item.type === 'text') {
                    const data = JSON.parse(item.text);
                    if (Array.isArray(data)) {
                        suggestions.push(...data);
                    } else if (data.suggestions && Array.isArray(data.suggestions)) {
                        suggestions.push(...data.suggestions);
                    }
                }
            }

            return suggestions;
        } catch (error) {
            console.warn('Failed to parse search suggestions:', error);
            return [];
        }
    }

    /**
     * Parse accommodations from MCP response
     */
    private parseAccommodations(result: any): Accommodation[] {
        // This parsing logic depends on trivago's actual response format
        try {
            const content = result.content || [];
            const accommodations: Accommodation[] = [];

            for (const item of content) {
                if (item.type === 'text') {
                    const data = JSON.parse(item.text);
                    if (Array.isArray(data)) {
                        accommodations.push(...data);
                    } else if (data.accommodations && Array.isArray(data.accommodations)) {
                        accommodations.push(...data.accommodations);
                    } else if (data.results && Array.isArray(data.results)) {
                        accommodations.push(...data.results);
                    }
                }
            }

            return accommodations;
        } catch (error) {
            console.warn('Failed to parse accommodations:', error);
            return [];
        }
    }

    /**
     * Check if client is connected
     */
    isConnected(): boolean {
        return this.connected && this.client !== null;
    }
}