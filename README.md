# SDAD - Spec-Driven Agentic Development

**Simplified development framework** with multiple modes to match different project sizes and team structures.

## Overview

SDAD provides 5 initialization modes:

- **SDAD Simple** ⭐ - Lightweight for solo developers (Node.js + Git only)
- **OpenSpec** - AI-native spec-driven development
- **Spec-Kit** - GitHub's structured specification toolkit
- **BMAD** - Multi-agent workflows with 9 specialized agents
- **SDAD Full** - Complete enterprise stack

## Quick Start

### Installation

```bash
# Clone SDAD
git clone https://github.com/viethoang88/SDAD.git
cd SDAD

# Bootstrap all dependencies (OpenSpec, Spec-Kit, BMAD-METHOD)
./scripts/bootstrap.sh

# Initialize a project
./scripts/init-project.sh my-project
```

### Bootstrap

The bootstrap script automatically:
- ✅ Checks prerequisites (Node.js, Git, Python, uv)
- ✅ Installs OpenSpec CLI globally
- ✅ Clones latest BMAD-METHOD
- ✅ Clones latest Spec-Kit
- ✅ Sets up all required tools

```bash
./scripts/bootstrap.sh
```

## Modes

### SDAD Simple (Recommended for Solo Developers)

```bash
./scripts/init-project.sh -m sdad-simple my-project
```

**Dependencies:** Node.js + Git only

**Features:**
- Template management
- Project records
- Zero heavyweight dependencies
- 5-minute setup

### OpenSpec

```bash
./scripts/init-project.sh -m openspec my-project
```

**Dependencies:** Node.js + OpenSpec CLI

**Features:**
- AI-powered project analysis
- Automatic specification generation
- Brownfield project support

### Spec-Kit

```bash
./scripts/init-project.sh -m spec-kit my-project
```

**Dependencies:** Node.js + Python 3.11+ + uv

**Features:**
- Constitution (project principles)
- Structured specifications
- Technical planning
- IDE integration

### BMAD

```bash
./scripts/init-project.sh -m bmad my-project
```

**Dependencies:** Node.js + Git + BMAD-METHOD

**Features:**
- 9 specialized AI agents
- Multi-agent orchestration
- Parallel task execution

### SDAD Full

```bash
./scripts/init-project.sh -m sdad-full my-project
```

**Dependencies:** All of the above

**Features:**
- Complete stack (OpenSpec + Spec-Kit + BMAD)
- Maximum flexibility
- Enterprise-ready

## Documentation

- **[Installation Guide](./docs/INSTALLATION.md)** - Prerequisites and setup
- **[Initialization Guide](./docs/INITIALIZATION.md)** - How to initialize projects
- **[Modes Comparison](./docs/MODES-COMPARISON.md)** - Choose the right mode
- **[Simple Guide](./docs/SIMPLE-GUIDE.md)** - Solo developer guide
- **[Bootstrap Guide](./docs/BOOTSTRAP.md)** - Bootstrap all dependencies

## Architecture

```
SDAD/
├── scripts/
│   ├── bootstrap.sh          # Bootstrap all dependencies
│   ├── init-project.sh       # Initialize projects
│   └── utils/                # Utility scripts
├── packages/
│   └── sdad-templates/       # Template management package
├── deps/                     # External dependencies (gitignored)
│   ├── BMAD-METHOD/          # Cloned during bootstrap
│   └── spec-kit/             # Cloned during bootstrap
├── docs/                     # Documentation
└── examples/                 # Example projects
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

MIT License - see [LICENSE](./LICENSE)

## Resources

- **OpenSpec**: https://www.npmjs.com/package/@fission-ai/openspec
- **Spec-Kit**: https://github.com/github/spec-kit
- **BMAD-METHOD**: https://github.com/bmad-code-org/BMAD-METHOD
- **SDAD Templates**: https://www.npmjs.com/package/@aigentdeck/sdad-templates
