export const DEFAULT_VIEW_COUNT = 0;
export const MAX_VIEW_COUNT = 10_000_000_000;

const THOUSAND = 1_000;
const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

const INPUT_SHORTHAND_PATTERN = /^\s*(\d+(?:[.,]\d+)?)\s*([kmb])?\s*$/i;
const NO_VIEWS_PATTERN = /^\s*(?:no\s+views?|keine\s+aufrufe|нет\s+просмотров)\s*$/i;
const VIEW_LABEL_PATTERN =
    /(?:views?|aufrufe?|просмотр(?:а|ов)?|перегляд(?:и|ів)?|vues?|vistas?|visualiza(?:ç|c)(?:õ|o)es|visualizzazioni|wyświetle(?:ń|nia)|weergaven?|görüntüleme|visningar|zhlédnutí|megtekintés|katselukertaa|視聴|观看|觀看|조회|مشاهدة|צפיות|การดู|lượt\s+xem|tontonan)/i;
const NON_VIEW_METADATA_PATTERN =
    /(?::|\b(?:ago|vor|il\s+y\s+a|назад|second|minute|hour|day|week|month|year)s?\b)/i;
const VIEW_NUMBER_PATTERN =
    /(\d[\d\s\u00a0.,]*)\s*(tsd|тыс|mln|млн|mio|mrd|млрд|百万|千|万|[kmb])?(?=\s|$|\.|[^\p{L}\d])/iu;
const STANDALONE_VIEW_PATTERN =
    /^\s*(\d[\d\s\u00a0.,]*)\s*(tsd|тыс|mln|млн|mio|mrd|млрд|百万|千|万|[kmb])?\s*$/iu;

const INPUT_MULTIPLIERS = new Map<string, number>([
    ["k", THOUSAND],
    ["m", MILLION],
    ["b", BILLION],
]);

const DOM_MULTIPLIERS = new Map<string, number>([
    ["k", THOUSAND],
    ["tsd", THOUSAND],
    ["тыс", THOUSAND],
    ["千", THOUSAND],
    ["万", 10_000],
    ["m", MILLION],
    ["mln", MILLION],
    ["mio", MILLION],
    ["млн", MILLION],
    ["百万", MILLION],
    ["b", BILLION],
    ["mrd", BILLION],
    ["млрд", BILLION],
]);

const METADATA_SELECTORS = [
    "yt-content-metadata-view-model .ytContentMetadataViewModelMetadataText",
    "yt-content-metadata-view-model .yt-content-metadata-view-model__metadata-text",
    "yt-content-metadata-view-model .yt-content-metadata-view-model-wiz__metadata-text",
    "yt-content-metadata-view-model span",
    "#metadata-line span",
    "ytd-video-meta-block span",
] as const;

interface CachedCardViews {
    readonly raw: string;
    readonly views: number | null;
}

const cardViewCountCache = new WeakMap<Element, CachedCardViews>();

const clampViewCount = (value: number): number => {
    if (!Number.isFinite(value) || value <= DEFAULT_VIEW_COUNT) {
        return DEFAULT_VIEW_COUNT;
    }

    return Math.min(MAX_VIEW_COUNT, Math.floor(value));
};

const formatScaledUnit = (views: number, divisor: number, suffix: string): string => {
    const formatted = (views / divisor).toFixed(1).replace(/\.0$/, "");
    return `${formatted}${suffix}`;
};

const parseLocalizedNumber = (rawNumber: string, hasMultiplier: boolean): number | null => {
    const compact = rawNumber.replace(/[\s\u00a0]+/g, "");
    if (compact === "") {
        return null;
    }

    if (!hasMultiplier) {
        const digitsOnly = compact.replace(/[.,]/g, "");
        const parsed = Number(digitsOnly);
        return Number.isFinite(parsed) ? Math.floor(parsed) : null;
    }

    const lastComma = compact.lastIndexOf(",");
    const lastDot = compact.lastIndexOf(".");
    const decimalIndex = Math.max(lastComma, lastDot);

    const normalized =
        decimalIndex === -1
            ? compact
            : `${compact.slice(0, decimalIndex).replace(/[.,]/g, "")}.${compact.slice(decimalIndex + 1)}`;

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
};

export const parseViewCountInput = (raw: unknown): number => {
    if (typeof raw === "number") {
        return clampViewCount(raw);
    }

    if (typeof raw !== "string") {
        return DEFAULT_VIEW_COUNT;
    }

    const match = INPUT_SHORTHAND_PATTERN.exec(raw);
    if (!match) {
        return DEFAULT_VIEW_COUNT;
    }

    const numericPart = (match[1] ?? "").replace(",", ".");
    const suffix = match[2]?.toLowerCase() ?? "";
    const multiplier = INPUT_MULTIPLIERS.get(suffix) ?? 1;
    return clampViewCount(Number(numericPart) * multiplier);
};

export const formatViewCountCompact = (views: number): string => {
    if (!Number.isFinite(views) || views <= DEFAULT_VIEW_COUNT) {
        return "";
    }

    const wholeViews = Math.floor(views);
    if (wholeViews < THOUSAND) {
        return String(wholeViews);
    }

    if (wholeViews < MILLION) {
        return formatScaledUnit(wholeViews, THOUSAND, "K");
    }

    if (wholeViews < BILLION) {
        return formatScaledUnit(wholeViews, MILLION, "M");
    }

    return formatScaledUnit(wholeViews, BILLION, "B");
};

export const parseYouTubeViewCountText = (rawText: string): number | null => {
    const trimmed = rawText.replace(/^[^\p{L}\d]+/u, "").trim();
    if (trimmed === "") {
        return null;
    }

    if (NO_VIEWS_PATTERN.test(trimmed)) {
        return DEFAULT_VIEW_COUNT;
    }

    if (NON_VIEW_METADATA_PATTERN.test(trimmed)) {
        return null;
    }

    const match = VIEW_LABEL_PATTERN.test(trimmed)
        ? VIEW_NUMBER_PATTERN.exec(trimmed)
        : STANDALONE_VIEW_PATTERN.exec(trimmed);
    if (!match) {
        return null;
    }

    const suffix = match[2]?.toLowerCase() ?? "";
    const multiplier = DOM_MULTIPLIERS.get(suffix) ?? 1;
    const baseValue = parseLocalizedNumber(match[1] ?? "", suffix !== "");
    if (baseValue === null) {
        return null;
    }

    return clampViewCount(baseValue * multiplier);
};

export const extractCardViewCount = (card: Element): number | null => {
    let matchedNodes: NodeListOf<Element> | null = null;

    for (const selector of METADATA_SELECTORS) {
        const nodes = card.querySelectorAll(selector);
        if (nodes.length > 0) {
            matchedNodes = nodes;
            break;
        }
    }

    if (!matchedNodes) {
        return null;
    }

    const rawParts: string[] = [];
    for (const node of matchedNodes) {
        if (typeof node.closest === "function" && node.closest("a") !== null) {
            continue;
        }
        rawParts.push(node.textContent ?? "");
    }
    const raw = rawParts.join("\n");

    const cached = cardViewCountCache.get(card);
    if (cached && cached.raw === raw) {
        return cached.views;
    }

    let views: number | null = null;
    for (const part of rawParts) {
        const parsed = parseYouTubeViewCountText(part);
        if (parsed !== null) {
            views = parsed;
            break;
        }
    }

    cardViewCountCache.set(card, { raw, views });
    return views;
};

export const isViewCountWithinBounds = (
    views: number,
    minViews: number,
    maxViews: number,
): boolean => {
    if (minViews > DEFAULT_VIEW_COUNT && maxViews > DEFAULT_VIEW_COUNT) {
        const lower = Math.min(minViews, maxViews);
        const upper = Math.max(minViews, maxViews);
        return views >= lower && views <= upper;
    }

    if (minViews > DEFAULT_VIEW_COUNT) {
        return views >= minViews;
    }

    if (maxViews > DEFAULT_VIEW_COUNT) {
        return views <= maxViews;
    }

    return true;
};
