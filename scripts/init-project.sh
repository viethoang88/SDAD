#!/bin/bash

# SDAD Project Initialization Script
# Supports multiple modes: SDAD Simple, OpenSpec, Spec-Kit, BMAD, and SDAD Full

set -e

# Get SDAD root directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SDAD_ROOT="$(dirname "$SCRIPT_DIR")"
DEPS_DIR="$SDAD_ROOT/deps"

# Load configuration if available
if [ -f "$SDAD_ROOT/.sdad-config" ]; then
    source "$SDAD_ROOT/.sdad-config"
fi

# Set dependency paths
BMAD_DIR="${BMAD_DIR:-$DEPS_DIR/BMAD-METHOD}"
SPEC_KIT_DIR="${SPEC_KIT_DIR:-$DEPS_DIR/spec-kit}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Default values
PROJECT_NAME=""
MODE="sdad-simple"  # Default to simple mode
CONSTITUTION_VERSION="v2"
WORKFLOW="greenfield"
FORCE=false
VERBOSE=false

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show SDAD logo
show_logo() {
    echo -e "${CYAN}╔═══════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║${NC}  ${YELLOW}SDAD${NC} - ${WHITE}Spec-Driven Agentic Development${NC}      ${CYAN}║${NC}"
    echo -e "${CYAN}║${NC}  Simplified Project Initialization System          ${CYAN}║${NC}"
    echo -e "${CYAN}╚═══════════════════════════════════════════════════════╝${NC}"
    echo ""
}

# Function to show usage
show_usage() {
    show_logo
    echo "Usage: $0 [OPTIONS] [PROJECT_NAME]"
    echo ""
    echo "Options:"
    echo "  -m, --mode MODE              Initialization mode (default: sdad-simple)"
    echo "                               - sdad-simple: Lightweight for solo developers (RECOMMENDED)"
    echo "                               - openspec: AI-native spec-driven development"
    echo "                               - spec-kit: GitHub spec-kit for structured specs"
    echo "                               - bmad: BMAD-METHOD multi-agent workflows"
    echo "                               - sdad-full: Complete stack (all components)"
    echo "  -w, --workflow WORKFLOW      Workflow type (default: greenfield)"
    echo "  -f, --force                  Force initialization even if directory exists"
    echo "  -v, --verbose                Verbose output"
    echo "  -h, --help                   Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 my-project                           # SDAD Simple (default)"
    echo "  $0 -m sdad-simple my-project            # Explicit simple mode"
    echo "  $0 -m openspec existing-project         # OpenSpec for existing projects"
    echo "  $0 -m spec-kit team-project             # Spec-Kit for team projects"
    echo "  $0 -m bmad enterprise-project           # BMAD for multi-agent workflows"
    echo "  $0 -m sdad-full large-project           # Full stack for enterprise"
}

# Function to check common prerequisites
check_common_prerequisites() {
    [ "$VERBOSE" = true ] && print_status "Checking common prerequisites..."

    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js v20+ first."
        exit 1
    fi

    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 20 ]; then
        print_error "Node.js version 20+ is required. Current version: $(node --version)"
        exit 1
    fi

    # Check Git
    if ! command -v git &> /dev/null; then
        print_error "Git is not installed. Please install Git first."
        exit 1
    fi

    [ "$VERBOSE" = true ] && print_success "Common prerequisites check passed"
}

# Function to check mode-specific prerequisites
check_mode_prerequisites() {
    case $MODE in
        sdad-simple)
            # Only Node.js and Git needed (already checked)
            ;;
        openspec)
            if ! command -v openspec &> /dev/null; then
                print_error "OpenSpec is not installed."
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            ;;
        spec-kit)
            if ! command -v uv &> /dev/null; then
                print_error "uv is not installed."
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            if ! command -v python3 &> /dev/null; then
                print_error "Python 3.11+ is not installed."
                exit 1
            fi
            if [ ! -d "$SPEC_KIT_DIR" ]; then
                print_error "Spec-Kit not found at $SPEC_KIT_DIR"
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            ;;
        bmad)
            if [ ! -d "$BMAD_DIR" ]; then
                print_error "BMAD-METHOD not found at $BMAD_DIR"
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            ;;
        sdad-full)
            # Check all prerequisites
            if ! command -v uv &> /dev/null; then
                print_error "uv is not installed."
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            if ! command -v python3 &> /dev/null; then
                print_error "Python 3.11+ is not installed."
                exit 1
            fi
            if ! command -v openspec &> /dev/null; then
                print_error "OpenSpec is not installed."
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            if [ ! -d "$BMAD_DIR" ]; then
                print_error "BMAD-METHOD not found at $BMAD_DIR"
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            if [ ! -d "$SPEC_KIT_DIR" ]; then
                print_error "Spec-Kit not found at $SPEC_KIT_DIR"
                print_error "Please run: ./scripts/bootstrap.sh"
                exit 1
            fi
            ;;
    esac
}

# Function to initialize SDAD Simple
init_sdad_simple() {
    print_status "Initializing SDAD Simple..."

    # Create .sdad directory structure
    mkdir -p "$PROJECT_NAME/.sdad"/{config,templates,records}

    # Create minimal config
    cat > "$PROJECT_NAME/.sdad/config/sdad.json" << EOF
{
  "version": "1.0.0",
  "mode": "simple",
  "description": "Simplified SDAD configuration for solo developers",
  "features": {
    "bmad": false,
    "specKit": false,
    "openspec": false
  },
  "templates": {
    "directory": "templates",
    "autoValidate": true
  },
  "records": {
    "enabled": true,
    "directory": "records"
  }
}
EOF

    print_success "SDAD Simple initialized"
}

# Function to initialize OpenSpec
init_openspec() {
    print_status "Initializing OpenSpec..."

    cd "$PROJECT_NAME"
    openspec init
    cd ..

    print_success "OpenSpec initialized (.openspec/)"
}

# Function to initialize Spec-Kit
init_spec_kit() {
    print_status "Initializing Spec-Kit..."

    cd "$PROJECT_NAME"
    uvx --from git+https://github.com/github/spec-kit.git specify init --here --ai claude --ignore-agent-tools --force
    cd ..

    print_success "Spec-Kit initialized (.specify/)"
}

# Function to initialize BMAD
init_bmad() {
    print_status "Initializing BMAD-METHOD..."

    # Create .bmad-core directory structure
    mkdir -p "$PROJECT_NAME/.bmad-core"/{agents,workflows,tasks,templates}

    # Create basic BMAD config
    cat > "$PROJECT_NAME/.bmad-core/core-config.yaml" << EOF
# BMAD-METHOD Configuration
markdownExploder: true
qa:
  qaLocation: docs/qa
prd:
  prdFile: docs/prd.md
  prdVersion: v4
  prdSharded: true
slashPrefix: BMad
EOF

    print_success "BMAD-METHOD initialized (.bmad-core/)"
}

# Function to initialize SDAD Full
init_sdad_full() {
    print_status "Initializing SDAD Full stack..."

    # Initialize all components
    init_spec_kit
    init_bmad

    print_success "SDAD Full stack initialized"
}

# Function to create package.json
create_package_json() {
    print_status "Creating package.json..."

    local npm_scripts=""
    case $MODE in
        sdad-simple)
            npm_scripts='    "sdad:init": "npm install @aigentdeck/sdad-templates",
    "sdad:help": "echo \"See SDAD-SIMPLE-SETUP.md for usage\""'
            ;;
        openspec)
            npm_scripts='    "openspec:analyze": "openspec analyze",
    "openspec:spec": "openspec spec",
    "openspec:view": "openspec view"'
            ;;
        spec-kit)
            npm_scripts='    "spec:constitution": "echo \"Use /speckit.constitution\"",
    "spec:specify": "echo \"Use /speckit.specify\"",
    "spec:plan": "echo \"Use /speckit.plan\"",
    "spec:implement": "echo \"Use /speckit.implement\""'
            ;;
        bmad)
            npm_scripts='    "bmad:analyst": "echo \"Use /bmad analyst\"",
    "bmad:architect": "echo \"Use /bmad architect\"",
    "bmad:dev": "echo \"Use /bmad dev\"",
    "bmad:qa": "echo \"Use /bmad qa\""'
            ;;
        sdad-full)
            npm_scripts='    "sdad:constitution": "echo \"Use /speckit.constitution\"",
    "sdad:specify": "echo \"Use /speckit.specify\"",
    "sdad:plan": "echo \"Use /speckit.plan\"",
    "sdad:implement": "echo \"Use /speckit.implement or BMAD agents\"",
    "bmad:analyst": "echo \"Use /bmad analyst\"",
    "bmad:dev": "echo \"Use /bmad dev\""'
            ;;
    esac

    cat > "$PROJECT_NAME/package.json" << EOF
{
  "name": "$PROJECT_NAME",
  "version": "1.0.0",
  "description": "SDAD project ($MODE mode): $PROJECT_NAME",
  "main": "index.js",
  "scripts": {
$npm_scripts
  },
  "keywords": ["sdad", "$MODE", "ai-assisted-development"],
  "author": "",
  "license": "MIT"
}
EOF

    print_success "package.json created"
}

# Function to create README
create_readme() {
    print_status "Creating README and setup guide..."

    local readme_file=""
    case $MODE in
        sdad-simple)
            readme_file="SDAD-SIMPLE-SETUP.md"
            cat > "$PROJECT_NAME/$readme_file" << 'EOF'
# SDAD Simple Setup

This project uses **SDAD Simple** - a lightweight template system for solo developers.

## Quick Start

1. Install the SDAD templates package:
```bash
npm install @aigentdeck/sdad-templates
```

2. Use the Simple API:
```javascript
import { SimpleSDAD } from '@aigentdeck/sdad-templates';

const sdad = new SimpleSDAD();
await sdad.init();

// Create template
await sdad.createTemplate(
  './my-project',
  'my-template',
  'My awesome template'
);

// List templates
const templates = await sdad.listTemplates();
console.log(templates);
```

## Features

- ✅ Minimal dependencies (Node.js + Git only)
- ✅ Template management
- ✅ Project records
- ✅ Zero overhead

## Upgrade Options

When your project grows, you can add:
- **OpenSpec**: `npm install -g @fission-ai/openspec && openspec init`
- **Spec-Kit**: Install uv, then `uvx --from git+https://github.com/github/spec-kit.git specify init`
- **BMAD**: Clone BMAD-METHOD repo and run installer
- **Full Stack**: Reinitialize with `-m sdad-full`

## Resources

- [SDAD Simple Guide](https://github.com/aigentdeck/sdad-templates)
- [API Documentation](https://www.npmjs.com/package/@aigentdeck/sdad-templates)
EOF
            ;;
        openspec)
            readme_file="OPENSPEC-SETUP.md"
            cat > "$PROJECT_NAME/$readme_file" << 'EOF'
# OpenSpec Setup

This project uses **OpenSpec** for AI-native spec-driven development.

## Quick Start

1. Analyze your project:
```bash
openspec analyze
```

2. Generate specifications:
```bash
openspec spec
```

3. View analysis:
```bash
openspec view
```

## Resources

- [OpenSpec Documentation](https://www.npmjs.com/package/@fission-ai/openspec)
EOF
            ;;
        spec-kit)
            readme_file="SPEC-KIT-SETUP.md"
            cat > "$PROJECT_NAME/$readme_file" << 'EOF'
# Spec-Kit Setup

This project uses **GitHub Spec-Kit** for structured spec-driven development.

## Quick Start

1. Establish project principles:
```
/speckit.constitution
```

2. Create specifications:
```
/speckit.specify "Your feature description"
```

3. Create technical plan:
```
/speckit.plan "Your tech stack"
```

4. Generate tasks:
```
/speckit.tasks
```

5. Implement:
```
/speckit.implement
```

## Resources

- [Spec-Kit GitHub](https://github.com/github/spec-kit)
- [Spec-Kit Docs](https://github.github.io/spec-kit/)
EOF
            ;;
        bmad|sdad-full)
            readme_file="SDAD-SETUP.md"
            cat > "$PROJECT_NAME/$readme_file" << 'EOF'
# SDAD Setup

This project uses the complete SDAD stack with BMAD-METHOD.

## Quick Start

### Using Spec-Kit

1. Establish principles: `/speckit.constitution`
2. Create specs: `/speckit.specify`
3. Create plan: `/speckit.plan`
4. Generate tasks: `/speckit.tasks`

### Using BMAD Agents

- **Analyst**: `/bmad analyst "Market research task"`
- **Architect**: `/bmad architect "System design task"`
- **Dev**: `/bmad dev "Implementation task"`
- **QA**: `/bmad qa "Testing strategy"`

## Workflow

1. Constitution → Define project principles
2. Specify → Create specifications
3. Plan → Technical architecture
4. Tasks → Break down work
5. Implement → Use agents or /speckit.implement
6. Review → Quality validation

## Resources

- [BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)
- [Spec-Kit](https://github.com/github/spec-kit)
EOF
            ;;
    esac

    # Create basic README
    cat > "$PROJECT_NAME/README.md" << EOF
# $PROJECT_NAME

SDAD project initialized with **$MODE** mode.

## Setup

See [$readme_file](./$readme_file) for complete setup instructions.

## Project Structure

\`\`\`
$PROJECT_NAME/
EOF

    # Add mode-specific structure
    case $MODE in
        sdad-simple)
            cat >> "$PROJECT_NAME/README.md" << 'EOF'
├── .sdad/
│   ├── config/          # SDAD configuration
│   ├── templates/       # Project templates
│   └── records/         # Project records
└── SDAD-SIMPLE-SETUP.md
```
EOF
            ;;
        openspec)
            cat >> "$PROJECT_NAME/README.md" << 'EOF'
├── .openspec/
│   ├── spec/            # Specifications
│   ├── analysis/        # Code analysis
│   └── config.json      # OpenSpec config
└── OPENSPEC-SETUP.md
```
EOF
            ;;
        spec-kit)
            cat >> "$PROJECT_NAME/README.md" << 'EOF'
├── .specify/
│   ├── memory/          # Constitution and memory
│   ├── scripts/         # Automation scripts
│   └── templates/       # Spec templates
└── SPEC-KIT-SETUP.md
```
EOF
            ;;
        bmad|sdad-full)
            cat >> "$PROJECT_NAME/README.md" << 'EOF'
├── .specify/            # Spec-kit templates
├── .bmad-core/          # BMAD agents and workflows
└── SDAD-SETUP.md
```
EOF
            ;;
    esac

    print_success "README and setup guide created"
}

# Function to create .gitignore
create_gitignore() {
    print_status "Creating .gitignore..."

    cat > "$PROJECT_NAME/.gitignore" << EOF
# Dependencies
node_modules/
npm-debug.log*

# Environment variables
.env
.env.local
.env.*.local

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed

# Coverage
coverage/
*.lcov

# Build outputs
dist/
build/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# SDAD specific
.sdad/cache/
.sdad/temp/
.sdad/logs/
EOF

    print_success ".gitignore created"
}

# Function to initialize Git repository
init_git_repo() {
    if [ "$VERBOSE" = true ]; then
        print_status "Initializing Git repository..."
    fi

    cd "$PROJECT_NAME"
    git init -q
    git add .
    git commit -q -m "Initial SDAD project setup ($MODE mode)"
    cd ..

    [ "$VERBOSE" = true ] && print_success "Git repository initialized"
}

# Function to show completion message
show_completion() {
    echo ""
    print_success "SDAD project '$PROJECT_NAME' initialized successfully!"
    echo ""
    echo -e "${CYAN}Mode:${NC} $MODE"
    echo ""
    echo -e "${CYAN}Next steps:${NC}"
    echo "  cd $PROJECT_NAME"

    case $MODE in
        sdad-simple)
            echo "  npm install @aigentdeck/sdad-templates"
            echo "  # See SDAD-SIMPLE-SETUP.md for usage"
            ;;
        openspec)
            echo "  openspec analyze"
            echo "  # See OPENSPEC-SETUP.md for usage"
            ;;
        spec-kit)
            echo "  # Use /speckit.constitution to start"
            echo "  # See SPEC-KIT-SETUP.md for usage"
            ;;
        bmad|sdad-full)
            echo "  # Use /speckit.constitution or /bmad agents"
            echo "  # See SDAD-SETUP.md for usage"
            ;;
    esac

    echo ""
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -m|--mode)
            MODE="$2"
            shift 2
            ;;
        -w|--workflow)
            WORKFLOW="$2"
            shift 2
            ;;
        -f|--force)
            FORCE=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        -*)
            print_error "Unknown option $1"
            show_usage
            exit 1
            ;;
        *)
            if [ -z "$PROJECT_NAME" ]; then
                PROJECT_NAME="$1"
            else
                print_error "Multiple project names specified"
                exit 1
            fi
            shift
            ;;
    esac
done

# Validate project name
if [ -z "$PROJECT_NAME" ]; then
    print_error "Project name is required"
    show_usage
    exit 1
fi

# Validate mode
case $MODE in
    sdad-simple|openspec|spec-kit|bmad|sdad-full)
        ;;
    *)
        print_error "Invalid mode: $MODE"
        echo "Valid modes: sdad-simple, openspec, spec-kit, bmad, sdad-full"
        exit 1
        ;;
esac

# Check if project directory exists
if [ -d "$PROJECT_NAME" ] && [ "$FORCE" = false ]; then
    print_error "Project directory '$PROJECT_NAME' already exists. Use --force to overwrite."
    exit 1
fi

# Main execution
main() {
    show_logo
    print_status "Initializing SDAD project: $PROJECT_NAME (mode: $MODE)"
    echo ""

    # Check prerequisites
    check_common_prerequisites
    check_mode_prerequisites

    # Create project directory
    mkdir -p "$PROJECT_NAME"

    # Initialize based on mode
    case $MODE in
        sdad-simple)
            init_sdad_simple
            ;;
        openspec)
            init_openspec
            ;;
        spec-kit)
            init_spec_kit
            ;;
        bmad)
            init_bmad
            ;;
        sdad-full)
            init_sdad_full
            ;;
    esac

    # Create common files
    create_package_json
    create_readme
    create_gitignore

    # Initialize Git repository
    init_git_repo

    # Show completion message
    show_completion
}

# Run main function
main
