import {
    getCachedData,
    saveCachedData,
    invalidateCache,
    registerLazyImage,
    LAZY_IMAGE_PLACEHOLDER,
    debounce,
    showError
} from './core.js';
import { getCurrentUser } from './auth.js';

const SEARCH_HISTORY_STORAGE_KEY = 'listingSearchHistory';
let lastSearchSignature = '';
let filtersInitialized = false;
let priceRangeConfig = { min: 0, max: 1000 };

// Listing CRUD helpers and filters (migrated from app.js)

// ... functions will be filled in below ...

export const debouncedFilterListings = debounce(filterListings, 300);

if (typeof window !== 'undefined') {
    window.updatePriceRange = updatePriceRange;
    window.resetAllFilters = resetAllFilters;
    window.handlePriceInputChange = handlePriceInputChange;
    window.debouncedFilterListings = debouncedFilterListings;
}

