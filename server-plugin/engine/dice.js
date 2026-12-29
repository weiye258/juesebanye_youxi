'use strict';

const crypto = require('node:crypto');

const MAX_DICE = 100;
const MAX_SIDES = 1000;
const MAX_MODIFIER = 1000;

function secureInt(max) {
    return crypto.randomInt(0, max);
}

/** Deterministic PRNG for seeded ruleset fights (same seed + cursor => same rolls). */
function seededInt(seed, cursor) {
    let h = (Number(seed) ^ Math.imul(cursor + 1, 0x9e3779b1)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
}

function rollDie(sides, seed = null, cursor = 0) {
    const n = Math.max(1, Math.min(MAX_SIDES, Math.floor(Number(sides) || 20)));
    const raw = seed == null ? secureInt(n) : seededInt(seed, cursor) % n;
    return raw + 1;
}

/**
 * Parse NdM+K / NdM-K / d20 / 2d6+1d4+3. Returns null on invalid input.
 * Guards against absurd allocations so a model cannot freeze the server.
 */
function parseDiceExpression(expr) {
    if (typeof expr !== 'string') return null;
    const cleaned = expr.replace(/\s+/g, '').toLowerCase();
    if (!cleaned || cleaned.length > 80 || !/^[+-]?\d*d?\d*(?:[+-]\d*d?\d*)*$/.test(cleaned)) return null;
    const parts = cleaned.match(/[+-]?[^+-]+/g);
    if (!parts || parts.length > 20) return null;
    const terms = [];
    let flat = 0;
    for (const part of parts) {
        const sign = part.startsWith('-') ? -1 : 1;
        const body = part.replace(/^[+-]/, '');
        if (body.includes('d')) {
            const [countStr, sidesStr] = body.split('d');
            const count = countStr === '' ? 1 : Number(countStr);
            const sides = Number(sidesStr);
            if (!Number.isInteger(count) || !Number.isInteger(sides) || count < 1 || count > MAX_DICE || sides < 2 || sides > MAX_SIDES) {
                return null;
            }
            terms.push({ sign, count, sides });
        } else {
            const value = Number(body);
            if (!Number.isInteger(value) || Math.abs(value) > MAX_MODIFIER) return null;
            flat += sign * value;
        }
    }
    if (!terms.length) return null;
    return { terms, flat };
}

function rollExpression(expr, options = {}) {
    const parsed = parseDiceExpression(expr);
    if (!parsed) return null;
    const seed = options.seed == null ? null : Number(options.seed);
    let cursor = Number(options.cursor) || 0;
    const rolls = [];
    let total = parsed.flat;
    for (const term of parsed.terms) {
        const kept = [];
        for (let i = 0; i < term.count; i++) {
            const value = rollDie(term.sides, seed, cursor++);
            kept.push(value);
            total += term.sign * value;
        }
        rolls.push({ count: term.count, sides: term.sides, sign: term.sign, values: kept });
    }
    return { expression: expr, rolls, flat: parsed.flat, total, cursor };
}

/** d20 with optional advantage / disadvantage, returning the die used and the discarded one. */
function rollD20(options = {}) {
    const mode = options.mode === 'adv' || options.mode === 'dis' ? options.mode : 'normal';
    const seed = options.seed == null ? null : Number(options.seed);
    let cursor = Number(options.cursor) || 0;
    const a = rollDie(20, seed, cursor++);
    if (mode === 'normal') return { value: a, mode, discarded: null, cursor };
    const b = rollDie(20, seed, cursor++);
    return { value: mode === 'adv' ? Math.max(a, b) : Math.min(a, b), mode, discarded: [a, b], cursor };
}

function parseModifierValue(value) {
    if (value == null) return 0;
    const n = Number(value);
    if (Number.isFinite(n)) return Math.max(-100, Math.min(100, n));
    return 0;
}

module.exports = {
    MAX_DICE,
    MAX_SIDES,
    secureInt,
    seededInt,
    rollDie,
    parseDiceExpression,
    rollExpression,
    rollD20,
    parseModifierValue,
};
