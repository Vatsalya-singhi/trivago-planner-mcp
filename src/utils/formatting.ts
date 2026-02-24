/**
 * Format price with currency symbol
 */
export function formatPrice(amount: number, currency: string = 'EUR'): string {
    const currencySymbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        JPY: '¥',
        CHF: 'Fr',
        AUD: 'A$',
        CAD: 'C$',
        CNY: '¥',
        INR: '₹',
        BRL: 'R$',
        MXN: 'Mex$',
        SEK: 'kr',
        NOK: 'kr',
        DKK: 'kr',
        PLN: 'zł',
        THB: '฿',
        IDR: 'Rp',
        HUF: 'Ft',
        CZK: 'Kč',
        ILS: '₪',
        ZAR: 'R',
        PHP: '₱',
        MYR: 'RM',
        SGD: 'S$',
        NZD: 'NZ$',
        TRY: '₺',
        RUB: '₽',
        KRW: '₩',
        AED: 'د.إ',
        SAR: 'SR',
    };

    const symbol = currencySymbols[currency.toUpperCase()] || currency;
    const formattedAmount = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    // Some currencies (like JPY) don't use decimal places
    const noDecimalCurrencies = ['JPY', 'KRW', 'IDR', 'CLP', 'VND'];
    if (noDecimalCurrencies.includes(currency.toUpperCase())) {
        return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
    }

    return `${symbol}${formattedAmount}`;
}

/**
 * Format rating with stars
 */
export function formatRating(rating: number): string {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let stars = '⭐'.repeat(fullStars);
    if (hasHalfStar) {
        stars += '⭐'; // Using full star as half-star representation
    }
    stars += '☆'.repeat(emptyStars);

    return `${stars} (${rating.toFixed(1)}/5.0)`;
}

/**
 * Format rating as simple number
 */
export function formatRatingSimple(rating: number): string {
    return `${rating.toFixed(1)}/5.0`;
}

/**
 * Format large numbers with abbreviations (K, M, B)
 */
export function formatNumber(num: number): string {
    if (num >= 1_000_000_000) {
        return `${(num / 1_000_000_000).toFixed(1)}B`;
    }
    if (num >= 1_000_000) {
        return `${(num / 1_000_000).toFixed(1)}M`;
    }
    if (num >= 1_000) {
        return `${(num / 1_000).toFixed(1)}K`;
    }
    return num.toString();
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
    return `${value.toFixed(decimals)}%`;
}

/**
 * Truncate text to specified length with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
        return text;
    }
    return text.slice(0, maxLength - 3) + '...';
}

/**
 * Format list with proper conjunction
 * Example: ["A", "B", "C"] => "A, B, and C"
 */
export function formatList(items: string[], conjunction: string = 'and'): string {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0]!;
    if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;

    const lastItem = items[items.length - 1];
    const otherItems = items.slice(0, -1);
    return `${otherItems.join(', ')}, ${conjunction} ${lastItem}`;
}

/**
 * Format city name (capitalize each word)
 */
export function formatCityName(city: string): string {
    return city
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}

/**
 * Format amenities list
 */
export function formatAmenities(amenities: string[]): string {
    if (amenities.length === 0) return 'No amenities listed';

    const icons: Record<string, string> = {
        wifi: '📶',
        pool: '🏊',
        gym: '💪',
        parking: '🅿️',
        breakfast: '🍳',
        spa: '💆',
        restaurant: '🍽️',
        bar: '🍹',
        'air conditioning': '❄️',
        'pet friendly': '🐕',
        'room service': '🛎️',
        'free cancellation': '✅',
    };

    return amenities
        .map(amenity => {
            const lowerAmenity = amenity.toLowerCase();
            const icon = Object.keys(icons).find(key => lowerAmenity.includes(key));
            return icon ? `${icons[icon]} ${amenity}` : amenity;
        })
        .join(', ');
}

/**
 * Format distance with appropriate unit
 */
export function formatDistance(meters: number): string {
    if (meters < 1000) {
        return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Format address (ensure proper capitalization)
 */
export function formatAddress(address: string): string {
    return address
        .split(',')
        .map(part => part.trim())
        .map(part =>
            part
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ')
        )
        .join(', ');
}

/**
 * Create a table row separator
 */
export function createTableSeparator(length: number = 80, char: string = '─'): string {
    return char.repeat(length);
}

/**
 * Pad text to specified width
 */
export function padText(text: string, width: number, align: 'left' | 'right' | 'center' = 'left'): string {
    if (text.length >= width) return text;

    const padding = width - text.length;

    switch (align) {
        case 'left':
            return text + ' '.repeat(padding);
        case 'right':
            return ' '.repeat(padding) + text;
        case 'center':
            const leftPad = Math.floor(padding / 2);
            const rightPad = padding - leftPad;
            return ' '.repeat(leftPad) + text + ' '.repeat(rightPad);
    }
}

/**
 * Format duration in human-readable format
 * Example: 90 => "1h 30m", 45 => "45m"
 */
export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${minutes}m`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
        return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}m`;
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)}GB`;
}

/**
 * Create a progress bar
 */
export function createProgressBar(current: number, total: number, width: number = 20): string {
    const percentage = Math.min(100, Math.max(0, (current / total) * 100));
    const filled = Math.round((width * percentage) / 100);
    const empty = width - filled;

    return `[${'█'.repeat(filled)}${'░'.repeat(empty)}] ${percentage.toFixed(0)}%`;
}

/**
 * Format coordinates
 */
export function formatCoordinates(lat: number, lng: number): string {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}

/**
 * Pluralize a word based on count
 */
export function pluralize(word: string, count: number, plural?: string): string {
    if (count === 1) return word;
    return plural || `${word}s`;
}

/**
 * Format time ago (e.g., "2 hours ago", "3 days ago")
 */
export function formatTimeAgo(date: Date): string {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 604800)} weeks ago`;
    if (seconds < 31536000) return `${Math.floor(seconds / 2592000)} months ago`;
    return `${Math.floor(seconds / 31536000)} years ago`;
}

/**
 * Create ASCII box around text
 */
export function createBox(text: string, padding: number = 1): string {
    const lines = text.split('\n');
    const maxLength = Math.max(...lines.map(line => line.length));
    const width = maxLength + (padding * 2);

    const top = '┌' + '─'.repeat(width) + '┐';
    const bottom = '└' + '─'.repeat(width) + '┘';
    const paddedLines = lines.map(line =>
        '│' + ' '.repeat(padding) + line.padEnd(maxLength) + ' '.repeat(padding) + '│'
    );

    return [top, ...paddedLines, bottom].join('\n');
}