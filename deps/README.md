# Dependencies Directory

This directory contains cloned external dependencies that are installed during bootstrap.

## Contents

When you run `./scripts/bootstrap.sh`, the following will be cloned here:

- **BMAD-METHOD/** - Multi-agent workflow system
  - Source: https://github.com/bmad-code-org/BMAD-METHOD
  - Required for: `bmad` and `sdad-full` modes

- **spec-kit/** - GitHub's spec-driven development toolkit
  - Source: https://github.com/github/spec-kit
  - Required for: `spec-kit` and `sdad-full` modes

## Why Not Git Submodules?

We use direct cloning instead of git submodules because:

1. **Always Latest**: Bootstrap fetches the latest version from upstream
2. **Simpler Updates**: Just run `bootstrap.sh` again to update
3. **No Commit Pinning**: Always get the most current features
4. **Cleaner Repo**: Main SDAD repo doesn't track external dependency versions

## Bootstrap

To install dependencies:

```bash
cd /path/to/SDAD
./scripts/bootstrap.sh
```

This will:
- Check prerequisites
- Install OpenSpec CLI globally
- Clone BMAD-METHOD to `deps/BMAD-METHOD/`
- Clone spec-kit to `deps/spec-kit/`
- Set up configuration

## Updating Dependencies

To update to the latest versions:

```bash
./scripts/bootstrap.sh
# When prompted, choose "y" to update existing repositories
```

## .gitignore

The contents of this directory (except this README) are git-ignored.
See `deps/.gitignore` for details.
