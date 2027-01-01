export const TRANSCRIPT_SETTINGS_KEY = "transcriptSettings" as const;

export interface TranscriptReplacementRule {
    readonly id: string;
    readonly enabled: boolean;
    readonly find: string;
    readonly replace: string;
    readonly matchCase: boolean;
    readonly wholeWord: boolean;
}

export interface TranscriptSettings {
    readonly removeTimestamps: boolean;
    readonly applyReplacements: boolean;
    readonly rules: ReadonlyArray<TranscriptReplacementRule>;
}

export const DEFAULT_TRANSCRIPT_SETTINGS: TranscriptSettings = {
    removeTimestamps: true,
    applyReplacements: true,
    rules: [],
};

const WORD_CHAR_CLASS = "[\\p{L}\\p{N}_]";
const STARTS_WITH_WORD_CHAR = /^\p{L}|^\p{N}|^_/u;
const ENDS_WITH_WORD_CHAR = /\p{L}$|\p{N}$|_$/u;

const escapeRegExp = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const generateUniqueRuleId = (existingIds: ReadonlySet<string>): string => {
    let counter = existingIds.size + 1;
    let candidate = `rule-${counter}`;
    while (existingIds.has(candidate)) {
        counter += 1;
        candidate = `rule-${counter}`;
    }
    return candidate;
};

const sanitizeRule = (
    rawRule: unknown,
    seenIds: Set<string>,
): TranscriptReplacementRule | null => {
    if (typeof rawRule !== "object" || rawRule === null) {
        return null;
    }

    const record = rawRule as Record<string, unknown>;
    const rawId = typeof record.id === "string" ? record.id.trim() : "";
    const id =
        rawId.length > 0 && !seenIds.has(rawId) ? rawId : generateUniqueRuleId(seenIds);
    seenIds.add(id);

    return {
        id,
        enabled: typeof record.enabled === "boolean" ? record.enabled : true,
        find: typeof record.find === "string" ? record.find : "",
        replace: typeof record.replace === "string" ? record.replace : "",
        matchCase: typeof record.matchCase === "boolean" ? record.matchCase : false,
        wholeWord: typeof record.wholeWord === "boolean" ? record.wholeWord : false,
    };
};

export const sanitizeTranscriptSettings = (raw: unknown): TranscriptSettings => {
    if (typeof raw !== "object" || raw === null) {
        return DEFAULT_TRANSCRIPT_SETTINGS;
    }

    const record = raw as Record<string, unknown>;
    const removeTimestamps =
        typeof record.removeTimestamps === "boolean"
            ? record.removeTimestamps
            : DEFAULT_TRANSCRIPT_SETTINGS.removeTimestamps;
    const applyReplacements =
        typeof record.applyReplacements === "boolean"
            ? record.applyReplacements
            : DEFAULT_TRANSCRIPT_SETTINGS.applyReplacements;

    const rules: TranscriptReplacementRule[] = [];
    if (Array.isArray(record.rules)) {
        const seenIds = new Set<string>();
        for (const item of record.rules) {
            const sanitized = sanitizeRule(item, seenIds);
            if (sanitized !== null) {
                rules.push(sanitized);
            }
        }
    }

    return {
        removeTimestamps,
        applyReplacements,
        rules,
    };
};

export const createTranscriptRule = (
    settings: TranscriptSettings,
    partial: Partial<Omit<TranscriptReplacementRule, "id">> = {},
): { readonly settings: TranscriptSettings; readonly rule: TranscriptReplacementRule } => {
    const existingIds = new Set(settings.rules.map((rule) => rule.id));
    const rule: TranscriptReplacementRule = {
        id: generateUniqueRuleId(existingIds),
        enabled: typeof partial.enabled === "boolean" ? partial.enabled : true,
        find: typeof partial.find === "string" ? partial.find : "",
        replace: typeof partial.replace === "string" ? partial.replace : "",
        matchCase: typeof partial.matchCase === "boolean" ? partial.matchCase : false,
        wholeWord: typeof partial.wholeWord === "boolean" ? partial.wholeWord : false,
    };

    return {
        settings: {
            ...settings,
            rules: [...settings.rules, rule],
        },
        rule,
    };
};

export const updateTranscriptRule = (
    settings: TranscriptSettings,
    id: string,
    patch: Partial<Omit<TranscriptReplacementRule, "id">>,
): TranscriptSettings => {
    let changed = false;
    const nextRules = settings.rules.map((rule) => {
        if (rule.id !== id) {
            return rule;
        }
        changed = true;
        return {
            ...rule,
            enabled: typeof patch.enabled === "boolean" ? patch.enabled : rule.enabled,
            find: typeof patch.find === "string" ? patch.find : rule.find,
            replace: typeof patch.replace === "string" ? patch.replace : rule.replace,
            matchCase: typeof patch.matchCase === "boolean" ? patch.matchCase : rule.matchCase,
            wholeWord: typeof patch.wholeWord === "boolean" ? patch.wholeWord : rule.wholeWord,
        };
    });

    if (!changed) {
        return settings;
    }

    return {
        ...settings,
        rules: nextRules,
    };
};

export const deleteTranscriptRule = (
    settings: TranscriptSettings,
    id: string,
): TranscriptSettings => {
    const nextRules = settings.rules.filter((rule) => rule.id !== id);
    if (nextRules.length === settings.rules.length) {
        return settings;
    }

    return {
        ...settings,
        rules: nextRules,
    };
};

export const moveTranscriptRule = (
    settings: TranscriptSettings,
    id: string,
    direction: "up" | "down",
): TranscriptSettings => {
    const index = settings.rules.findIndex((rule) => rule.id === id);
    if (index === -1) {
        return settings;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= settings.rules.length) {
        return settings;
    }

    const nextRules = [...settings.rules];
    const current = nextRules[index];
    const neighbor = nextRules[targetIndex];
    if (!current || !neighbor) {
        return settings;
    }

    nextRules[index] = neighbor;
    nextRules[targetIndex] = current;

    return {
        ...settings,
        rules: nextRules,
    };
};

const buildRulePattern = (rule: TranscriptReplacementRule): string => {
    const escaped = escapeRegExp(rule.find);
    if (!rule.wholeWord) {
        return escaped;
    }

    const prefix = STARTS_WITH_WORD_CHAR.test(rule.find) ? `(?<!${WORD_CHAR_CLASS})` : "";
    const suffix = ENDS_WITH_WORD_CHAR.test(rule.find) ? `(?!${WORD_CHAR_CLASS})` : "";
    return `${prefix}${escaped}${suffix}`;
};

export const applyTranscriptReplacements = (
    text: string,
    settings: TranscriptSettings,
): string => {
    if (!settings.applyReplacements || text.length === 0) {
        return text;
    }

    const activeRules = settings.rules.filter((rule) => rule.enabled && rule.find.length > 0);
    if (activeRules.length === 0) {
        return text;
    }

    let result = text;
    for (const rule of activeRules) {
        const flags = rule.matchCase ? "gu" : "giu";
        const regex = new RegExp(buildRulePattern(rule), flags);
        result = result.replace(regex, () => rule.replace);
    }

    return result;
};
