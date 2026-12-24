---
name: agentic-developer-retro
description: A retrospective on how a developer works with coding agents, based on their own session history, commits and setup. Use when someone wants to become a better agentic developer, or find out what causes friction across their sessions. Not for reviewing code, a project or a single session.
disable-model-invocation: true
---

# Agentic developer retro

This looks at how a developer and their agents work together. It isn't a performance
review. The friction may come from the developer's habits, the agent's behaviour, the
setup or the project, and "this works, keep it" is a real finding.

The goal is to help the developer get better, which sometimes means changing habits they
have good reasons for. Understand the reason first, then use it to find a better way.

The review is only the start. Most of the value comes from the developer explaining,
disagreeing and correcting you, so build for a conversation, not a report.

Only do this for the developer's own history. If it looks like someone else's, stop.

## 1. Ask first

Ask these three, in one message, and wait:

1. **What do you want from this?** Ship more, learn, keep control, enjoy it more? Does it
   differ between projects?
2. **Think of the last time you threw away or rewrote something an agent made. What was
   wrong with it?**
3. **When you read AI-written code by other developers, or code you've come across, what's
   its biggest flaw?** Skip this if you rarely do.

The first decides what counts as an improvement. The second gives a real event instead of
a general opinion. The third shows what they value, without them having to defend their own
way of working.

Treat the answers as claims to test, not as conclusions. What someone says and what they do
often differ, and that gap is worth more than either.

## 2. Collect

Session history can hold passwords, personal matters and an employer's code. Say what you'll
read before you start. Keep everything on this machine and in a temporary folder, never in
a repository. If you find a pasted secret, tell the developer where, without repeating it,
and suggest replacing it.

Run `scripts/collect.mjs --out <temporary folder>`. It gives counts in `summary.json` and
every prompt in `prompts.txt`. Then follow [references/evidence.md](references/evidence.md)
for what to read and what to look for: conversations, commits, pull requests and setup.

Say what's missing. Old transcripts are deleted automatically, and work done with other
tools isn't there.

## 3. Doubt your own conclusions

For each pattern, before you present it:

- **Look for evidence against it.** When did the opposite happen, and how did that go?
- **Ask what it might be for.** Many small steps can be inefficiency, or how an experienced
  developer keeps control of a design. The numbers look the same.
- **Check how the tool really works** before advising on a setting or feature. Read its
  current documentation, and check the history for how it behaved.
- **Separate facts from guesses,** and say which is which.

## 4. Present three findings

Start with one or two things that work and should be kept. Then the three findings that
matter most for the goal from step 1. For each:

- what you saw, with a number or a short quote and its date
- what you think it means
- the question: **why do you do it this way?**

Wait for the answers before suggesting solutions. Offer to show the rest of the list if
they want it.

When they've explained a habit, give your honest view of it:

1. **Say what it protects.** Small steps, for example, can protect control over the
   structure.
2. **Say what it costs,** with evidence from their history.
3. **Suggest a way to get the same protection for less,** such as agreeing on the structure
   before building. If you can't find one, recommend keeping the habit.

An explanation isn't a disagreement. Change your view when they give you new facts or a
better argument, not just because they had a reason. The developer decides, but they should
know what you really think.

## 5. Work through one at a time

Let the developer pick where to start. When you both agree on the problem, look for the
smallest thing that helps, preferring them in this order:

1. **Remove** something: a rule, plugin, skill, setting or open pull request.
2. **Change a habit**, theirs or how they ask.
3. **Change a setting.**
4. **Add or reword a rule** in `CLAUDE.md`, `AGENTS.md` or an output style.
5. **Write a small skill** for something they keep asking for. Use their own words and
   examples.
6. **Install someone else's.** Read its source first. Say what it does, what it costs and
   where it clashes with how they work.

Where something belongs:

| It should apply | Put it in |
|---|---|
| Always | Global `CLAUDE.md` |
| In one project | That project's instructions |
| As a role for whole sessions, like coaching | An output style, turned on per project |
| When asked for | A skill |
| Without exception | A hook, lint rule or CI check |

- Draft wording together. Explain the reason inside the rule, since it covers cases the
  rule doesn't.
- Watch for rules that contradict each other, and fix the contradiction instead of adding a
  third rule.
- When they correct you, ask whether it changes earlier advice, and say so if it does.
- Don't change files, settings or repositories until they say so. Back up settings first.

Stop when they've had enough. Three changes they try are better than ten they don't.

## 6. Leave something behind

- **A short list of loose threads**, in a file they choose: what to try, what to finish and
  what can wait. Start it early, and keep it updated.
- **A baseline**: today's date, the goal, the three findings, what was changed, and for each
  change one sign that it's working. Save it next to the list, without quotes or secrets.

If there's a baseline from an earlier retro, start there instead: run the script with
`--since` that date, compare, and ask what stuck. Suggest undoing what didn't help.
