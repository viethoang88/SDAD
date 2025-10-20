# SDAD Bootstrap Guide

## Overview

The bootstrap script (`scripts/bootstrap.sh`) automatically sets up all SDAD dependencies:

- OpenSpec CLI (installed globally via npm)
- BMAD-METHOD (cloned to `deps/BMAD-METHOD/`)
- Spec-Kit (cloned to `deps/spec-kit/`)

## Prerequisites

Before running bootstrap, you need:

- **Node.js 20+** (required)
- **npm** (comes with Node.js)
- **Git** (required)
- **Python 3.11+** (optional, for Spec-Kit mode)
- **uv** (optional, for Spec-Kit mode)

### Installing Prerequisites

**macOS:**
```bash
# Node.js + npm
brew install node

# Python (optional)
brew install python@3.11

# uv (optional)
curl -LsSf https://astral.sh/uv/install.sh | sh
```

**Ubuntu/Debian:**
```bash
# Node.js + npm
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Python (optional)
sudo apt-get install python3.11

# uv (optional)
curl -LsSf https://astral.sh/uv/install.sh | sh
```

## Running Bootstrap

```bash
cd /path/to/SDAD
./scripts/bootstrap.sh
```

## What Bootstrap Does

### 1. Check Prerequisites

Verifies you have:
- Node.js 20+
- npm
- Git

Warns if missing (but continues):
- Python 3.11+
- uv

### 2. Create Dependencies Directory

Creates `deps/` directory for external dependencies.

### 3. Install OpenSpec CLI

Installs OpenSpec globally via npm:
```bash
npm install -g @fission-ai/openspec
```

If already installed, prompts to update.

### 4. Clone BMAD-METHOD

Clones the latest BMAD-METHOD from GitHub:
```bash
git clone https://github.com/bmad-code-org/BMAD-METHOD.git deps/BMAD-METHOD
```

If already cloned, prompts to update.

### 5. Clone Spec-Kit

Clones the latest Spec-Kit from GitHub:
```bash
git clone https://github.com/github/spec-kit.git deps/spec-kit
```

If already cloned, prompts to update.

### 6. Install SDAD Templates

Installs dependencies for the SDAD templates package:
```bash
cd packages/sdad-templates
npm install
npm run build
```

### 7. Create Configuration

Creates `.sdad-config` file with paths and versions:
```bash
SDAD_ROOT=/path/to/SDAD
DEPS_DIR=/path/to/SDAD/deps
BMAD_DIR=/path/to/SDAD/deps/BMAD-METHOD
SPEC_KIT_DIR=/path/to/SDAD/deps/spec-kit
BOOTSTRAPPED_AT=2025-10-20T15:30:00Z
NODE_VERSION=v20.x.x
...
```

### 8. Show Summary

Displays what was installed and next steps.

## Example Output

```
╔═══════════════════════════════════════════════════════╗
║  SDAD Bootstrap - Dependency Setup                   ║
╚═══════════════════════════════════════════════════════╝

[INFO] Checking prerequisites...
[SUCCESS] Prerequisites check passed
[INFO] Checking optional prerequisites...
[SUCCESS] All optional prerequisites available

[INFO] Creating dependencies directory...
[SUCCESS] Dependencies directory created: /path/to/SDAD/deps

[INFO] Installing OpenSpec CLI...
[SUCCESS] OpenSpec CLI installed

[INFO] Cloning BMAD-METHOD...
[SUCCESS] BMAD-METHOD cloned to /path/to/SDAD/deps/BMAD-METHOD

[INFO] Cloning Spec-Kit...
[SUCCESS] Spec-Kit cloned to /path/to/SDAD/deps/spec-kit

[INFO] Installing SDAD templates package dependencies...
[SUCCESS] SDAD templates package ready

[INFO] Creating .gitignore for dependencies...
[SUCCESS] .gitignore created

[INFO] Creating SDAD configuration...
[SUCCESS] Configuration created at /path/to/SDAD/.sdad-config

[SUCCESS] Bootstrap completed successfully!

Summary:
  SDAD Root: /path/to/SDAD
  Dependencies: /path/to/SDAD/deps

Available Tools:
  ✓ OpenSpec CLI
  ✓ BMAD-METHOD
  ✓ Spec-Kit
  ✓ Python + uv (for Spec-Kit)

Next Steps:
  1. Initialize a project:
     ./scripts/init-project.sh my-project

  2. Or choose a specific mode:
     ./scripts/init-project.sh -m sdad-simple my-project
     ./scripts/init-project.sh -m openspec my-project
     ./scripts/init-project.sh -m spec-kit my-project
     ./scripts/init-project.sh -m bmad my-project
     ./scripts/init-project.sh -m sdad-full my-project

  3. See documentation:
     cat docs/INITIALIZATION.md
```

## Updating Dependencies

To update to the latest versions:

```bash
./scripts/bootstrap.sh
```

When prompted about existing installations:
- **OpenSpec**: Choose "y" to reinstall/update
- **BMAD-METHOD**: Choose "y" to git pull latest
- **Spec-Kit**: Choose "y" to git pull latest

## Troubleshooting

### "Node.js 20+ is required"

Install or update Node.js:
```bash
# macOS
brew install node

# Ubuntu
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### "Python 3.11+ is required"

Only needed for Spec-Kit mode. Install:
```bash
# macOS
brew install python@3.11

# Ubuntu
sudo apt-get install python3.11
```

### "uv is not installed"

Only needed for Spec-Kit mode. Install:
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### "Git clone failed"

Check your internet connection and GitHub access:
```bash
# Test GitHub connection
ssh -T git@github.com

# Or use HTTPS instead
git clone https://github.com/bmad-code-org/BMAD-METHOD.git
```

### "npm install -g failed"

May need sudo on some systems:
```bash
sudo npm install -g @fission-ai/openspec
```

Or configure npm to install globally without sudo:
```bash
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

## Manual Installation

If bootstrap fails, you can install manually:

### 1. OpenSpec
```bash
npm install -g @fission-ai/openspec
```

### 2. BMAD-METHOD
```bash
mkdir -p deps
git clone https://github.com/bmad-code-org/BMAD-METHOD.git deps/BMAD-METHOD
```

### 3. Spec-Kit
```bash
git clone https://github.com/github/spec-kit.git deps/spec-kit
```

### 4. SDAD Templates
```bash
cd packages/sdad-templates
npm install
npm run build
```

## Configuration File

The `.sdad-config` file contains:

```bash
# SDAD Configuration
# Generated by bootstrap.sh

SDAD_ROOT=/path/to/SDAD
DEPS_DIR=/path/to/SDAD/deps
BMAD_DIR=/path/to/SDAD/deps/BMAD-METHOD
SPEC_KIT_DIR=/path/to/SDAD/deps/spec-kit

# Version tracking
BOOTSTRAPPED_AT=2025-10-20T15:30:00Z
NODE_VERSION=v20.x.x
GIT_VERSION=2.x.x
OPENSPEC_VERSION=x.x.x
PYTHON_VERSION=3.11.x
UV_VERSION=x.x.x
```

This file is sourced by `init-project.sh` to locate dependencies.

## Clean Reinstall

To completely reinstall:

```bash
# Remove dependencies
rm -rf deps/BMAD-METHOD deps/spec-kit

# Remove config
rm .sdad-config

# Run bootstrap again
./scripts/bootstrap.sh
```

## Next Steps

After bootstrap completes:

1. **Initialize a project**: See [INITIALIZATION.md](./INITIALIZATION.md)
2. **Choose a mode**: See [MODES-COMPARISON.md](./MODES-COMPARISON.md)
3. **Solo developer**: See [SIMPLE-GUIDE.md](./SIMPLE-GUIDE.md)

## Resources

- **OpenSpec**: https://www.npmjs.com/package/@fission-ai/openspec
- **Spec-Kit**: https://github.com/github/spec-kit
- **BMAD-METHOD**: https://github.com/bmad-code-org/BMAD-METHOD
