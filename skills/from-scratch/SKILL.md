---
name: from-scratch
description: Check whether the current work, a branch, a PR or a path has the structure you'd choose if you built it from scratch today, or is just left over from how it got there. Use after several rounds of changes, or when asked how something would look if it were built or designed from scratch.
argument-hint: "[PR number | branch | path]"
---

# From scratch

Code that grows through many small requests often keeps the shape of the path that
led there: a structure chosen before the goal was clear, patches on top of patches,
wrappers nobody would add today. Each step made sense, but the result may not be
what anyone would design.

This skill answers one question: **knowing what we know now, is this the structure
we'd choose, or just a legacy of how we got here?**

You can't judge that fairly yourself if you helped write the code, because you'll
tend to defend it. That's why a subagent designs it fresh, from the goal alone,
without seeing the current solution. The value is in the comparison. The fresh
design isn't automatically better: it hasn't seen what we learned along the way, and
some differences will be deliberate choices of mine.

## Scope

If I give a PR number, branch or path, use that as a whole: a PR against its base
branch, a branch against the default branch. Otherwise, take the first of these that
has changes:

1. **This work:** uncommitted changes (including untracked files) plus unpushed
   commits, compared to the branch's remote version. If the branch has never been
   pushed, this is everything since it left the default branch.
2. **This branch:** everything since it left the default branch.

If neither has any, ask what to look at.

Say in one line what you picked and what it's compared to. The baseline is the code
at that comparison point: the commit where the work and what it's compared to last
met. For a path, there is no baseline.

## Steps

1. **Write down the goal.** From the changes and our conversation, list what the work
   must achieve: behaviour, constraints, and decisions I made on purpose. Don't
   mention the files, names or structure it introduced, unless I chose them
   deliberately. Show me the list and wait for corrections.
2. **Get a fresh design.** Check out the baseline in a temporary worktree outside the
   repo. Start a new subagent, not a fork of this conversation, and give it only the
   list and that worktree. Tell it not to look at the current work, including other
   branches, the PR and git history after the baseline. For a path, give it the list
   and the stack instead, and tell it not to read that path. Ask for files, signatures
   and data flow, not code. It may change existing structure where the goal calls for
   it.
3. **Compare.** For each difference between its design and ours: is ours deliberate,
   better, or just left over from how we got here?
4. **Recommend** what to keep, change and delete, most important first. "Keep it as it
   is" is a valid answer. For each change, say how you'd prove the behaviour is still the
   same. My choice approves the change and the proof. If the leftover structure comes from earlier in the branch,
   say so and suggest running this on the whole branch. Don't edit anything until I
   choose.
5. **Clean up.** Remove the temporary worktree you made.
