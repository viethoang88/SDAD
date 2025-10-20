# SDAD Unified Project Initialization System

## Overview

The SDAD (Spec-Driven Agentic Development) Unified Project Initialization System is a comprehensive CLI tool that integrates three powerful AI-assisted development frameworks into a single, cohesive workflow:

1. **SDAD (Full)** - Complete spec-driven agentic development
   - OpenSpec for project analysis
   - Spec-kit for structured specifications
   - BMAD-METHOD for agile AI agents

2. **BMAD-METHOD** - Universal AI agent framework
   - Specialized agents (analyst, architect, dev, qa, etc.)
   - Agile workflow support
   - Expansion pack ecosystem

3. **Spec-kit** - GitHub's spec-driven development toolkit
   - Structured specification workflow
   - Constitution-based development
   - Task-oriented implementation

## Installation

The init-project tool is located at:
```
/Users/viethoang/Development/AI/tools/init-project.js
```

### Prerequisites

- Node.js v20+
- Git
- For Spec-kit/SDAD:
  - Python 3.11+
  - uv (https://docs.astral.sh/uv/)
  - OpenSpec: `npm install -g @fission-ai/openspec`

### Setup

1. Make the script executable (already done):
   ```bash
   chmod +x /Users/viethoang/Development/AI/tools/init-project.js
   ```

2. Add to PATH (optional):
   ```bash
   # Add to ~/.zshrc or ~/.bashrc
   export PATH="/Users/viethoang/Development/AI/tools:$PATH"
   ```

3. Or create an alias:
   ```bash
   # Add to ~/.zshrc or ~/.bashrc
   alias init-project="node /Users/viethoang/Development/AI/tools/init-project.js"
   ```

## Usage

### Commands

#### 1. Check Prerequisites

Validate that all required tools are installed:

```bash
init-project check

# Check specific method
init-project check --method sdad
init-project check --method bmad
init-project check --method spec-kit
```

#### 2. New Project (Greenfield)

Initialize a new project from scratch:

```bash
init-project new
```

Interactive prompts will ask you:
- Project name
- Project directory
- Initialization method (SDAD/BMAD/Spec-kit)
- IDE preference (Cursor, Claude Code, VS Code, Windsurf, etc.)

Options:
```bash
init-project new --name my-project
init-project new --path /path/to/project
```

#### 3. Bootstrap Existing Project (Brownfield)

Bootstrap an existing codebase with SDAD tools:

```bash
init-project bootstrap
```

This will:
- Optionally run `openspec init` to analyze the existing project
- Create `.openspec/` directory with project structure
- Optionally add SDAD stack (Spec-kit + BMAD) on top

Options:
```bash
init-project bootstrap --path /path/to/existing/project
```

#### 4. Show Information

Display information about SDAD components:

```bash
init-project info
```

### Workflows

#### Workflow 1: New Project with Full SDAD

```bash
# 1. Check prerequisites
init-project check --method sdad

# 2. Initialize new project
init-project new

# Follow prompts:
#   - Enter project name: "my-app"
#   - Select method: "SDAD (Full)"
#   - Select IDE: "Cursor"

# 3. Navigate to project
cd my-app

# 4. Open in IDE and start with:
#   /speckit.constitution
```

#### Workflow 2: BMAD-Only Project

```bash
# 1. Check prerequisites
init-project check --method bmad

# 2. Initialize with BMAD only
init-project new

# Follow prompts:
#   - Enter project name: "my-app"
#   - Select method: "BMAD Only"
#   - Select IDE: "Cursor"

# 3. Start with BMAD agents
#   Use analyst, architect, or bmad-orchestrator
```

#### Workflow 3: Bootstrap Existing Project

```bash
# 1. Navigate to existing project
cd /path/to/existing-project

# 2. Bootstrap with OpenSpec + SDAD
init-project bootstrap

# Follow prompts:
#   - Confirm project path
#   - Use OpenSpec: Yes
#   - Add SDAD: Yes
#   - Select IDE: "Cursor"

# 3. Review generated .openspec/ structure
# 4. Use BMAD brownfield workflow
```

## Project Structures

### SDAD (Full) Structure

```
my-project/
├── .openspec/              # OpenSpec project analysis (brownfield only)
│   ├── specs/
│   └── analysis/
├── .specify/               # Spec-kit configuration
│   ├── memory/
│   │   └── constitution.md
│   ├── scripts/
│   ├── templates/
│   └── specs/
├── .bmad-core/            # BMAD agents and workflows
│   ├── agents/
│   │   ├── analyst.md
│   │   ├── architect.md
│   │   ├── dev.md
│   │   ├── qa.md
│   │   └── ...
│   ├── workflows/
│   ├── tasks/
│   ├── templates/
│   └── checklists/
├── .cursor/               # IDE configuration
│   ├── rules/bmad/
│   └── commands/
├── SDAD-SETUP.md          # Setup documentation
├── package.json
└── README.md
```

### BMAD-Only Structure

```
my-project/
├── .bmad-core/            # BMAD agents and workflows
│   ├── agents/
│   ├── workflows/
│   ├── tasks/
│   └── templates/
├── .cursor/               # IDE configuration
│   └── rules/bmad/
├── package.json
└── README.md
```

### Spec-kit-Only Structure

```
my-project/
├── .specify/              # Spec-kit configuration
│   ├── memory/
│   ├── scripts/
│   ├── templates/
│   └── specs/
├── .cursor/               # IDE configuration
│   └── commands/
├── package.json
└── README.md
```

## Method Comparison

| Feature | SDAD (Full) | BMAD-Only | Spec-kit-Only |
|---------|-------------|-----------|---------------|
| **Spec-driven approach** | ✅ Full | ⚠️ Manual | ✅ Structured |
| **AI agents** | ✅ Full suite | ✅ Full suite | ❌ None |
| **Constitution-based** | ✅ Yes | ❌ No | ✅ Yes |
| **Brownfield support** | ✅ OpenSpec | ✅ Manual | ⚠️ Limited |
| **Task breakdown** | ✅ Automated | ⚠️ Manual | ✅ Automated |
| **IDE integration** | ✅ Full | ✅ Full | ✅ Full |
| **Web bundles** | ✅ Yes (BMAD) | ✅ Yes | ❌ No |
| **Expansion packs** | ✅ Yes (BMAD) | ✅ Yes | ❌ No |

## IDE Support

The tool configures the following IDEs automatically:

- **Cursor** - Cursor rules and commands
- **Claude Code** - Claude-specific configuration
- **VS Code (GitHub Copilot)** - Copilot settings and commands
- **Windsurf** - Windsurf integration
- **Other** - Manual configuration (files created, manual setup required)

### IDE-Specific Files

| IDE | Configuration Files |
|-----|-------------------|
| Cursor | `.cursor/rules/`, `.cursor/commands/` |
| Claude Code | `.claude/` |
| VS Code | `.vscode/settings.json` |
| Windsurf | `.windsurf/` |

## Development Workflows

### SDAD Development Flow

1. **Constitution Phase**
   ```
   /speckit.constitution
   ```
   - Define project principles
   - Set development constraints
   - Establish quality standards

2. **Specification Phase**
   ```
   /speckit.specify
   ```
   - Create functional requirements
   - Define user stories
   - Document acceptance criteria

3. **Planning Phase**
   ```
   /speckit.plan
   ```
   - Choose tech stack
   - Design architecture
   - Plan implementation

4. **Task Breakdown**
   ```
   /speckit.tasks
   ```
   - Generate task list
   - Identify dependencies
   - Prioritize work

5. **Implementation Phase**
   - Option A: Use spec-kit
     ```
     /speckit.implement
     ```
   - Option B: Use BMAD agents
     - Start with `architect` agent
     - Use `dev` agent for implementation
     - Use `qa` agent for testing

6. **Iteration**
   - Use `analyst` for requirements changes
   - Use `sm` for story generation
   - Use `po` for feature prioritization

### BMAD-Only Flow

1. **Planning Phase**
   - Use `analyst` agent for requirements
   - Use `architect` agent for design
   - Use `pm` agent for project planning

2. **Development Phase**
   - Use `sm` agent to generate stories
   - Use `dev` agent for implementation
   - Use `qa` agent for testing

3. **Documentation Phase**
   - Use `document-project` task
   - Review with `bmad-orchestrator`

### Spec-kit-Only Flow

1. Constitution → 2. Specify → 3. Plan → 4. Tasks → 5. Implement

## Troubleshooting

### Prerequisites Issues

**Issue:** `uv is not installed`
```bash
# macOS/Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# Or with pip
pip install uv
```

**Issue:** `openspec is not installed`
```bash
npm install -g @fission-ai/openspec
```

**Issue:** `BMAD-METHOD not found`
- Ensure BMAD-METHOD is cloned at `/Users/viethoang/Development/AI/BMAD-METHOD`
- Run `git clone https://github.com/bmad-code-org/BMAD-METHOD.git`

**Issue:** `spec-kit not found`
- Ensure spec-kit is cloned at `/Users/viethoang/Development/AI/spec-kit`
- Run `git clone https://github.com/github/spec-kit.git`

### Initialization Errors

**Issue:** Directory already exists
- Choose "Continue anyway" if you want to merge into existing directory
- Or specify a different project path

**Issue:** Permission denied
```bash
# Make script executable
chmod +x /Users/viethoang/Development/AI/tools/init-project.js

# Or run with node explicitly
node /Users/viethoang/Development/AI/tools/init-project.js new
```

### IDE Integration Issues

**Issue:** IDE commands not showing up
- Restart your IDE after initialization
- Check IDE-specific configuration files were created
- For Cursor: Check `.cursor/rules/` and `.cursor/commands/`
- For Claude Code: Check `.claude/` directory

## Advanced Usage

### Custom Configuration

You can modify the default paths in the tool:

```javascript
// Edit: /Users/viethoang/Development/AI/tools/init-project.js

const CONFIG = {
  AI_DIR: '/Users/viethoang/Development/AI',
  BMAD_DIR: '/Users/viethoang/Development/AI/BMAD-METHOD',
  SPEC_KIT_DIR: '/Users/viethoang/Development/AI/spec-kit',
  BMAD_INSTALLER: '/Users/viethoang/Development/AI/BMAD-METHOD/tools/installer/bin/bmad.js',
};
```

### Programmatic Usage

You can also use the tool programmatically:

```javascript
const initProject = require('/Users/viethoang/Development/AI/tools/init-project.js');

// Use the exported functions
// (Note: This requires refactoring to export functions)
```

### Adding Custom Methods

To add a custom initialization method:

1. Add new choice in the method selection prompt
2. Create corresponding initialization function
3. Update validation logic if needed
4. Update documentation

## Integration with Existing Tools

### OpenSpec Integration

OpenSpec is used for brownfield project analysis:
```bash
# Manual OpenSpec usage
openspec init                  # Initialize .openspec/ structure
openspec analyze              # Analyze project structure
openspec generate-spec        # Generate specifications
```

### BMAD Installer Integration

The tool wraps the BMAD installer:
```bash
# Direct BMAD installer usage
node /Users/viethoang/Development/AI/BMAD-METHOD/tools/installer/bin/bmad.js install
```

### Spec-kit Integration

The tool uses spec-kit's specify command:
```bash
# Direct spec-kit usage
uvx --from git+https://github.com/github/spec-kit.git specify init .
```

## Best Practices

1. **Always check prerequisites first**
   ```bash
   init-project check --method sdad
   ```

2. **Use SDAD (Full) for new projects**
   - Provides complete toolchain
   - Best for greenfield development
   - Comprehensive workflow support

3. **Use Bootstrap for existing projects**
   - OpenSpec analyzes existing structure
   - SDAD adds structured workflow
   - BMAD provides agent support

4. **Choose BMAD-only for agent-focused development**
   - When you prefer agent-based workflow
   - When you have existing specs
   - When you don't need spec-kit structure

5. **Choose Spec-kit-only for structured specs**
   - When you want constitution-based development
   - When you don't need AI agents
   - When you prefer task-driven approach

## Updating Components

### Update BMAD-METHOD
```bash
cd /Users/viethoang/Development/AI/BMAD-METHOD
git pull
npm install
```

### Update Spec-kit
```bash
cd /Users/viethoang/Development/AI/spec-kit
git pull
# No build needed for spec-kit
```

### Update OpenSpec
```bash
npm update -g @fission-ai/openspec
```

### Re-run Installation
After updating source components, re-run init in your project:
```bash
# For BMAD
node /Users/viethoang/Development/AI/BMAD-METHOD/tools/installer/bin/bmad.js install -d . --full

# For Spec-kit
uvx --from git+https://github.com/github/spec-kit.git specify init --here --force
```

## Resources

### Documentation
- **SDAD Setup**: `SDAD-SETUP.md` (created in each project)
- **BMAD User Guide**: `.bmad-core/user-guide.md`
- **BMAD Brownfield**: `.bmad-core/working-in-the-brownfield.md`
- **Spec-kit Docs**: `.specify/templates/`

### Online Resources
- **BMAD GitHub**: https://github.com/bmad-code-org/BMAD-METHOD
- **Spec-kit GitHub**: https://github.com/github/spec-kit
- **OpenSpec NPM**: https://www.npmjs.com/package/@fission-ai/openspec
- **BMAD Discord**: https://discord.gg/gk8jAdXWmj

### Video Tutorials
- **BMAD YouTube**: https://www.youtube.com/@BMadCode
- **Spec-kit Overview**: https://www.youtube.com/watch?v=a9eR1xsfvHg

## Contributing

To contribute to the init-project tool:

1. Fork or clone the repository
2. Make changes to `/Users/viethoang/Development/AI/tools/init-project.js`
3. Test with various scenarios
4. Update this documentation
5. Submit pull request (if applicable)

## License

This unified initialization tool integrates:
- **BMAD-METHOD™** - MIT License (Trademark: BMad Code, LLC)
- **Spec-kit** - MIT License (GitHub)
- **OpenSpec** - Check package license

## Support

For issues and questions:
- **BMAD**: https://discord.gg/gk8jAdXWmj
- **Spec-kit**: https://github.com/github/spec-kit/issues
- **OpenSpec**: https://www.npmjs.com/package/@fission-ai/openspec

---

Built with ❤️ for unified spec-driven agentic development
