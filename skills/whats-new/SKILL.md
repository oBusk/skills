---
name: whats-new
description: Read the release notes of a dependency or tool and report only what matters for this repo — features worth adopting, settings to change, and what could break. Use when asked what's new in a version, whether a release or update is relevant or safe here, or when given a link to a release post or changelog.
argument-hint: "[package or tool] [version or release URL]"
---

# What's new

Release notes are written for everyone. This skill answers a narrower question: **what in
this release matters for this repo?** Most of it usually doesn't, and "nothing relevant" is
a useful answer.

Never answer from memory. The release is often newer than what you know, so read the notes
first.

## Which versions

- **From:** the version this repo uses now. Check the lockfile, or the tool's version field
  such as `packageManager` or `engines`. If the update is already made but not committed,
  start from the version before it.
- **To:** the version or link I gave. Otherwise the latest stable release.

Cover everything in between, not only the last one. Say which range you used.

If I ask about several updates, for example all pending ones or a set of update PRs, do
this for each. Then suggest which to take, which to hold back, and in what order.

## Steps

1. **Read the sources.** Official release posts, the changelog or GitHub releases, and the
   migration guide for major versions. Follow links to the docs for anything that looks
   relevant. If you can't find notes for a version, say so instead of guessing.
2. **Look at the repo.** How is it used here? Check configuration, imports and scripts, and
   the repo's own instructions about it. Search for each changed or removed API.
3. **Sort what applies:**
   - **Could break:** a change that touches something this repo uses. Show where.
   - **Worth adopting:** a feature or setting that solves something this repo does today,
     or removes code or a workaround. Say what would change.
   - **Now default or deprecated:** settings here that can go, or will have to.
   - **Security fixes** that affect how it's used here.
4. **Verify what's cheap to verify.** For example, check that a setting exists in the
   installed version.

## Report

Start with the conclusion: safe to update or not, and whether anything is worth adopting.

Then the relevant items, most important first. For each: what it is in plain words, where
it touches this repo, and your recommendation. Link to the source.

Finish with one line naming the bigger news you left out, so I can ask about it.

Don't update or change anything until I ask. I may want something explained first, so be
ready to say why a feature exists and what it replaces.
