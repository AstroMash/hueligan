# Changesets

This folder contains configuration and pending changesets for automated versioning and changelog generation.

## Creating a changeset

When you make changes to the library, run:

```bash
npm run changeset
```

Follow the prompts to describe your changes. This creates a markdown file in this directory.

## Releasing

On merge to main, GitHub Actions will:

1. Check for pending changesets
2. Create a "Release" PR if changes exist
3. When the Release PR is merged, publish to npm and create GitHub release
