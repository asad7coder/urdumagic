// ============================================================================
// CORE TYPES
// ============================================================================

/**
 * Supported language modes
 */
export type LangMode = 'en' | 'ur' | 'roman';

/**
 * Script detection result
 */
export type ScriptType = 'arabic' | 'latin' | 'roman-urdu' | 'english' | 'mixed';

/**
 * Dictionary entry structure
 */
export interface DictionaryEntry {
  urdu: string;
  roman: string;
  category: string;
}

/**
 * A single missing-word record returned by getMissingWords().
 * Only word and count are exposed publicly; the internal dedup key is not.
 */
export interface MissingWordRecord {
  word: string;
  count: number;
}

/**
 * Translation strategy interface for internal translation providers
 */
export interface TranslationStrategy {
  name: string;
  translate(text: string, targetLang: 'ur' | 'en' | 'roman'): Promise<string>;
  translateBatch?(texts: string[], targetLang: 'ur' | 'en' | 'roman'): Promise<string[]>;
  translateSection?(target: string | Element, lang: LangMode): Promise<void>;
  translateLine?(target: string | Element, lang: LangMode, mode?: 'replace' | 'bilingual'): Promise<void>;
  isAvailable?(): Promise<boolean>;
  getQuota?(): Promise<QuotaInfo | null>;
  getRateLimit?(): Promise<RateLimitInfo | null>;
  destroy?(): void;
}

/**
 * Rate limit information for strategies
 */
export interface RateLimitInfo {
  requests: number;
  window: number; // in milliseconds
  current: number;
  resetTime: number;
}

/**
 * Monitoring configuration
 */
export interface QuotaInfo {
  used: number;
  limit: number;
  resetDate: Date;
}

/**
 * Result returned by transliteration operations.
 */
export interface TransliterationResult {
  input: string;
  output: string;
  lang: 'ur' | 'roman';
  ms: number;
}

// ============================================================================
// CONFIGURATION TYPES
// ============================================================================

/**
 * Security configuration
 */
export interface SecurityConfig {
  sanitizeInput?: boolean;
  allowedTags?: string[];
  allowedAttributes?: string[];
  maxLength?: number;
  enableCSP?: boolean;
}

/**
 * Performance configuration
 */
export interface PerformanceConfig {
  cacheTTL?: number;
  cacheSize?: number;
  debounceMs?: number;
  rateLimitMs?: number;
  batchSize?: number;
  webWorkers?: boolean;
  prefetchEnabled?: boolean;
}

/**
 * Magic mode configuration
 */
export interface MagicModeConfig {
  enabled?: boolean;
  selector?: string;
  skipTags?: string[];
  skipClasses?: string[];
  attributes?: string[];
  preserveOriginal?: boolean;
  debounceMs?: number;
}

/**
 * Monitoring configuration
 */
export interface MonitoringConfig {
  enabled?: boolean;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
  analyticsEndpoint?: string;
  healthCheckInterval?: number;
}

export interface LineButtonsConfig {
  enabled?: boolean;
  /** CSS selector for elements that get an inline translate button. @default 'h1, h2, h3, h4, p' */
  selector?: string;
  /** 'bilingual' shows Urdu below English; 'replace' swaps text in place. @default 'bilingual' */
  mode?: 'replace' | 'bilingual';
  /** Target language when clicking the inline button. @default 'ur' */
  targetLang?: 'ur' | 'roman';
}

export interface SectionButtonsConfig {
  enabled?: boolean;
  /** CSS selector for sections that get a section-level translate button. @default 'section, article, [data-urdu-section]' */
  selector?: string;
  /** Target language when clicking the section button. @default 'ur' */
  targetLang?: 'ur' | 'roman';
}

/**
 * Complete UrduMagic configuration
 */
export interface UrduMagicConfig {
  defaultLang: LangMode;
  modes: LangMode[];
  showSwitcher?: boolean;
  
  strategy?: 'offline';
  
  performance?: PerformanceConfig;
  magicMode?: MagicModeConfig;
  security?: SecurityConfig;
  monitoring?: MonitoringConfig;

  /**
   * Collect words not found in the dictionary.
   * Memory-only by default. Does not affect translation output.
   * @default false
   */
  collectMissingWords?: boolean;

  /**
   * When true (and collectMissingWords is also true), persist the collected
   * words to localStorage under a dedicated namespace.
   * @default false
   */
  persistMissingWords?: boolean;

  /**
   * Maximum number of unique missing-word keys to retain in memory.
   * Once reached, new keys are ignored; existing keys still increment.
   * @default 5000
   */
  maxMissingWords?: number;

  /**
   * Whether to inject the Google Fonts stylesheet for Noto Nastaliq Urdu
   * when switching to Urdu mode. Set to false for strict offline/self-hosted apps.
   * @default true
   */
  loadRemoteFont?: boolean;

  /**
   * Show an inline translate button on each heading/paragraph for line-wise translation.
   */
  lineButtons?: boolean | LineButtonsConfig;

  /**
   * Show a section-level translate button on each section/article for section-by-section translation.
   */
  sectionButtons?: boolean | SectionButtonsConfig;

  onLangSwitch?: (lang: LangMode) => void;
  onTranslationStart?: (text: string, targetLang: string) => void;
  onTranslationComplete?: (original: string, translated: string, targetLang: string) => void;
  onError?: (error: Error, context: TranslationContext) => void;
}

/**
 * Translation context for error handling
 */
export interface TranslationContext {
  text: string;
  targetLang: string;
  sourceLang: string;
  plugin: string;
  timestamp: number;
}

/**
 * Managed translator interface
 */
export interface ManagedTranslator {
  translate(text: string, targetLang: 'ur' | 'en' | 'roman'): Promise<string>;
  translateBatch(texts: string[], targetLang: 'ur' | 'en' | 'roman'): Promise<string[]>;
  dispose(): void;
}

// ============================================================================
// INSTANCE TYPES
// ============================================================================

/**
 * UrduMagic instance interface
 */
export interface UrduMagicInstance {
  ready?: Promise<void>;
  switchLang(lang: LangMode): void;
  getCurrentLang(): LangMode;
  translate(text: string, targetLang: 'ur' | 'en' | 'roman'): Promise<string>;
  translateBatch?(texts: string[], targetLang: 'ur' | 'en' | 'roman'): Promise<string[]>;
  translateSection?(target: string | Element, lang: LangMode): Promise<void>;
  translateLine?(target: string | Element, lang: LangMode, mode?: 'replace' | 'bilingual'): Promise<void>;
  toRoman(text: string): string;
  toUrdu(text: string): string;
  
  snapshot?(): void;
  addMagicElement?(element: Element): void;
  removeMagicElement?(element: Element): void;
  destroyMagic?(): void;
  
  getCacheStats?(): CacheStats;
  clearCache?(): void;
  
  getPluginInfo?(): PluginInfo[];
  addPlugin?(plugin: TranslationStrategy): void;
  removePlugin?(name: string): void;
  
  getAnalytics?(): AnalyticsData;
  healthCheck?(): Promise<HealthStatus>;

  /**
   * Returns a snapshot of all currently collected missing words.
   * Always returns [] when collectMissingWords is false.
   */
  getMissingWords(): MissingWordRecord[];

  /** Clears all collected missing words (and persistence if enabled). */
  clearMissingWords(): void;

  /** Exports all collected missing words as a JSON string. */
  exportMissingWords(): string;

  /**
   * Removes a single word from the active missing-word set.
   * Updates persistence synchronously if enabled.
   */
  removeMissingWord(word: string): void;
  
  destroy(): void;
}

/**
 * Cache entry stored in memory and localStorage.
 */
export interface CacheEntry {
  value: string;
  timestamp: number;
  expiresAt: number;
  accessCount?: number;
  lastAccess?: number;
}

/**
 * Cache statistics
 */
export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
  memoryUsage: number;
}

/**
 * Plugin information
 */
export interface PluginInfo {
  name: string;
  healthy: boolean;
  lastUsed: number;
  totalRequests: number;
  errorRate: number;
  avgResponseTime: number;
}

/**
 * Analytics data
 */
export interface AnalyticsData {
  cacheHitRate: number;
  avgResponseTime: number;
  errorRate: number;
  activeUsers: number;
  bundleSize: number;
  memoryUsage: number;
  totalTranslations: number;
  topTranslations: Array<{ text: string; count: number }>;
}

/**
 * Health status
 */
export interface HealthStatus {
  healthy: boolean;
  services: {
    translation: boolean;
    cache: boolean;
    transliterator: boolean;
    plugins: boolean;
  };
  timestamp: number;
  uptime: number;
  version: string;
}

/**
 * Performance metric
 */
export interface PerformanceMetric {
  duration: number;
  timestamp: number;
  operation: string;
  success: boolean;
  strategy?: string;
  error?: string;
}

/**
 * Rate limit result
 */
export interface RateLimitResult {
  allowed: boolean;
  retryAfter: number;
  reason: 'ok' | 'user_limit' | 'global_limit' | 'server_load';
}

/**
 * Security event
 */
export interface SecurityEvent {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: Record<string, unknown>;
  timestamp?: number;
  userAgent?: string;
}

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitized: string | string[] | null;
}
