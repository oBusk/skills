#!/usr/bin/env node
// Summarizes local Claude Code history (terminal and desktop app). Reads only; makes no
// network requests. Writes summary.json and prompts.txt to the folder given with --out.
//
//   node collect.mjs --out <folder> [--since YYYY-MM-DD] [--project <text>]
//
// The transcript format is internal to Claude Code and may change. If the numbers look
// wrong, inspect a transcript and adjust this script instead of trusting them.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { parseArgs } from "node:util";

const { values: args } = parseArgs({
    options: {
        out: { type: "string" },
        since: { type: "string" },
        project: { type: "string" },
    },
});
if (!args.out) {
    console.error("Usage: node collect.mjs --out <folder> [--since YYYY-MM-DD] [--project <text>]");
    process.exit(1);
}
const since = args.since ? Date.parse(args.since) : 0;
if (Number.isNaN(since)) {
    console.error(`Not a date: ${args.since}`);
    process.exit(1);
}

const claudeDir = process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), ".claude");
const MINUTE = 60_000;

// Best effort. Unusual formats get through, so prompts.txt must still be treated as private.
const SECRETS = [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g,
    /\b(gh[pousr]_|github_pat_|sk-|xox[abprs]-|AKIA|AIza|glpat-|npm_)[\w-]{10,}/g,
    /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]*/g,
    /otpauth:\/\/\S+/g,
    /(:\/\/[^\s:/@]+:)[^\s@/]+(?=@)/g,
    /((?:password|passwd|pwd|secret|token|api_?key)\w*["']?\s*[=:]\s*["']?)[^\s"',;]{6,}/gi,
];
const redact = (text) =>
    SECRETS.reduce(
        (t, re) => t.replace(re, (_, keep) => (/[=:]/.test(keep ?? "") ? keep : "") + "<REDACTED>"),
        text,
    );

const projectKey = (dir) => dir.replace(/[^A-Za-z0-9]/g, "-");
const wanted = (project) => !args.project || project.toLowerCase().includes(args.project.toLowerCase());

// Forked sessions and side chats copy the conversation so far, so the same prompt can be in
// many files. Terminal prompts are in history.jsonl too, at almost the same time.
const prompts = [];
const seenPrompts = new Set();
function addPrompt({ time, project, session, text }) {
    const start = text.replace(/\s+/g, " ").trim().slice(0, 200);
    if (!start || !(time >= since) || !wanted(project)) return false;
    const minute = Math.floor(time / MINUTE);
    if ([minute - 1, minute, minute + 1].some((m) => seenPrompts.has(`${m}|${start}`))) return false;
    seenPrompts.add(`${minute}|${start}`);
    prompts.push({ time, project, session, text: redact(text) });
    return true;
}

const seenMessages = new Set();
const seenCompactions = new Set();
const seenInterruptions = new Set();
const projects = {};
const context = { "under 100k": [0, 0], "100-200k": [0, 0], "200-400k": [0, 0], "over 400k": [0, 0] };
const count = {};
const tally = (group, key) => {
    count[group] ??= {};
    count[group][key] = (count[group][key] ?? 0) + 1;
};
let compactions = 0;
let sessions = 0;
let unreadable = 0;

function textOf(content) {
    if (typeof content === "string") return content;
    if (!Array.isArray(content) || content.some((part) => part.type === "tool_result")) return null;
    return content.filter((part) => part.type === "text").map((part) => part.text).join("\n");
}

async function readTranscript(file, project) {
    let turn = null;
    const finishTurn = () => {
        if (turn) (projects[project] ??= []).push(turn);
        turn = null;
    };
    sessions++;
    for await (const line of readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity })) {
        if (!/"type":"(user|assistant|system)"/.test(line)) continue;
        let entry;
        try {
            entry = JSON.parse(line);
        } catch {
            unreadable++;
            continue;
        }
        if (entry.isSidechain) continue;
        const time = Date.parse(entry.timestamp);
        if (!(time >= since)) continue;

        if (entry.type === "system") {
            if (entry.subtype === "compact_boundary" && !seenCompactions.has(entry.uuid)) {
                seenCompactions.add(entry.uuid);
                compactions++;
            }
            continue;
        }

        const { message = {} } = entry;
        if (entry.type === "user") {
            const text = textOf(message.content);
            if (text === null || entry.isMeta || entry.isCompactSummary) continue;
            if (entry.origin && entry.origin.kind !== "human") continue;
            if (text.startsWith("[Request interrupted")) {
                seenInterruptions.add(time);
                continue;
            }
            const command = text.match(/<command-name>\/?([^<]+)/)?.[1];
            const commandArgs = text.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1] ?? "";
            const prompt = command
                ? `/${command} ${commandArgs}`
                : text.replace(/<(system-reminder|local-command-[a-z]+|bash-[a-z]+|task-notification|ide_\w+)>[\s\S]*?<\/\1>/g, "");
            if (!prompt.trim()) continue;
            finishTurn();
            if (addPrompt({ time, project, session: path.basename(file, ".jsonl"), text: prompt })) {
                turn = { start: time, end: time, tools: 0 };
            }
            continue;
        }

        if (turn) turn.end = time;
        const blocks = Array.isArray(message.content) ? message.content : [];
        for (const block of blocks) {
            if (block.type !== "tool_use") continue;
            if (turn) {
                turn.tools++;
                tally("tools", block.name);
                if (block.name === "Skill") tally("skillsLoadedByClaude", block.input?.skill);
            }
        }
        if (!message.usage || seenMessages.has(message.id)) continue;
        seenMessages.add(message.id);
        tally("models", message.model);
        const { input_tokens = 0, cache_read_input_tokens = 0, cache_creation_input_tokens = 0 } = message.usage;
        const size = input_tokens + cache_read_input_tokens + cache_creation_input_tokens;
        const bucket = size < 1e5 ? "under 100k" : size < 2e5 ? "100-200k" : size < 4e5 ? "200-400k" : "over 400k";
        context[bucket][0]++;
        context[bucket][1] += size;
    }
    finishTurn();
}

const projectsDir = path.join(claudeDir, "projects");
if (fs.existsSync(projectsDir)) {
    for (const dir of fs.readdirSync(projectsDir, { withFileTypes: true })) {
        if (!dir.isDirectory() || !wanted(dir.name)) continue;
        for (const name of fs.readdirSync(path.join(projectsDir, dir.name))) {
            if (name.endsWith(".jsonl")) await readTranscript(path.join(projectsDir, dir.name, name), dir.name);
        }
    }
}

// Keeps terminal prompts after their transcripts have been cleaned up.
const historyFile = path.join(claudeDir, "history.jsonl");
if (fs.existsSync(historyFile)) {
    for (const line of fs.readFileSync(historyFile, "utf8").split("\n")) {
        if (!line.trim()) continue;
        try {
            const { timestamp, project = "", sessionId = "", display = "" } = JSON.parse(line);
            addPrompt({ time: timestamp, project: projectKey(project), session: sessionId, text: display });
        } catch {
            unreadable++;
        }
    }
}

prompts.sort((a, b) => a.time - b.time);
const day = (time) => new Date(time).toISOString().slice(0, 10);
const sorted = (counts = {}, limit = 40) =>
    Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit));
const percentile = (numbers, p) => {
    const ordered = [...numbers].sort((a, b) => a - b);
    return ordered[Math.min(ordered.length - 1, Math.floor(ordered.length * p))] ?? null;
};
const describe = (turns) => {
    const minutes = turns.map((turn) => (turn.end - turn.start) / MINUTE);
    return {
        turns: turns.length,
        toolCallsMedian: percentile(turns.map((turn) => turn.tools), 0.5),
        withoutTools: turns.filter((turn) => turn.tools === 0).length,
        minutesMedian: Number(percentile(minutes, 0.5)?.toFixed(1)),
        over10Minutes: minutes.filter((m) => m > 10).length,
    };
};
const short = {};
for (const { text } of prompts) {
    const key = text.toLowerCase().replace(/\s+/g, " ").trim();
    if (key.length <= 70) short[key] = (short[key] ?? 0) + 1;
}
for (const { text } of prompts) {
    const command = text.match(/^\/([\w:-]+)(?=\s|$)/)?.[1];
    if (command) tally("slashCommands", command);
}

const summary = {
    range: prompts.length ? { from: day(prompts[0].time), to: day(prompts.at(-1).time) } : null,
    prompts: prompts.length,
    promptsByProject: sorted(prompts.reduce((c, p) => ({ ...c, [p.project]: (c[p.project] ?? 0) + 1 }), {}), 60),
    transcripts: { files: sessions, unreadableLines: unreadable, ...describe(Object.values(projects).flat()) },
    turnsByProject: Object.fromEntries(
        Object.entries(projects)
            .sort((a, b) => b[1].length - a[1].length)
            .slice(0, 30)
            .map(([project, turns]) => [project, describe(turns)]),
    ),
    contextSize: Object.fromEntries(
        Object.entries(context).map(([size, [calls, tokens]]) => [size, { calls, tokensRead: tokens }]),
    ),
    compactions,
    interrupted: seenInterruptions.size,
    models: sorted(count.models),
    tools: sorted(count.tools),
    skillsLoadedByClaude: sorted(count.skillsLoadedByClaude),
    slashCommands: sorted(count.slashCommands),
    repeatedShortPrompts: Object.fromEntries(Object.entries(sorted(short, 60)).filter(([, n]) => n > 2)),
};

fs.mkdirSync(args.out, { recursive: true });
fs.writeFileSync(path.join(args.out, "summary.json"), JSON.stringify(summary, null, 2));
fs.writeFileSync(
    path.join(args.out, "prompts.txt"),
    prompts
        .map((p) => `[${new Date(p.time).toISOString().slice(0, 16)} ${p.project} ${p.session.slice(0, 8)}] ${p.text.replace(/\s+/g, " ").slice(0, 600)}`)
        .join("\n"),
);
console.log(`${prompts.length} prompts from ${sessions} transcripts written to ${args.out}`);
