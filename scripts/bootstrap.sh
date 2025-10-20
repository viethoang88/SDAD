#!/bin/bash

# SDAD Bootstrap Script
# Automatically sets up all dependencies: OpenSpec, Spec-Kit, BMAD-METHOD

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SDAD_ROOT="$(dirname "$SCRIPT_DIR")"
DEPS_DIR="$SDAD_ROOT/deps"

print_logo() {
    echo -e "${CYAN}╔═══════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║${NC}  ${YELLOW}SDAD Bootstrap${NC} - Dependency Setup            ${CYAN}║${NC}"
    echo -e "${CYAN}╚═══════════════════════════════════════════════════════╝${NC}"
    echo ""
}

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

# Check if command exists
command_exists() {
    command -v "$1" &> /dev/null
}

# Check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."

    local missing=()

    # Required for all modes
    if ! command_exists node; then
        missing+=("Node.js 20+")
    else
        NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -lt 20 ]; then
            missing+=("Node.js 20+ (current: v$NODE_VERSION)")
        fi
    fi

    if ! command_exists git; then
        missing+=("Git")
    fi

    # Optional but recommended
    if ! command_exists npm; then
        print_warning "npm not found (comes with Node.js)"
    fi

    if [ ${#missing[@]} -gt 0 ]; then
        print_error "Missing required prerequisites:"
        for dep in "${missing[@]}"; do
            echo "  - $dep"
        done
        echo ""
        echo "Install missing prerequisites and try again."
        exit 1
    fi

    print_success "Prerequisites check passed"
}

# Check optional prerequisites
check_optional_prerequisites() {
    print_status "Checking optional prerequisites..."

    local warnings=()

    # Python (for Spec-Kit)
    if ! command_exists python3; then
        warnings+=("Python 3.11+ (required for Spec-Kit mode)")
    else
        PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
        # Simple version check
        if ! python3 -c "import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)" 2>/dev/null; then
            warnings+=("Python 3.11+ (current: $PYTHON_VERSION, required for Spec-Kit)")
        fi
    fi

    # uv (for Spec-Kit)
    if ! command_exists uv; then
        warnings+=("uv (required for Spec-Kit mode)")
        warnings+=("  Install: curl -LsSf https://astral.sh/uv/install.sh | sh")
    fi

    if [ ${#warnings[@]} -gt 0 ]; then
        print_warning "Optional prerequisites missing:"
        for warn in "${warnings[@]}"; do
            echo "  - $warn"
        done
        echo ""
        echo "These are only needed for specific modes."
        echo "SDAD Simple and OpenSpec will work without them."
        echo ""
    else
        print_success "All optional prerequisites available"
    fi
}

# Create deps directory
create_deps_dir() {
    print_status "Creating dependencies directory..."
    mkdir -p "$DEPS_DIR"
    print_success "Dependencies directory created: $DEPS_DIR"
}

# Install OpenSpec CLI
install_openspec() {
    print_status "Installing OpenSpec CLI..."

    if command_exists openspec; then
        CURRENT_VERSION=$(npm list -g @fission-ai/openspec 2>/dev/null | grep @fission-ai/openspec | cut -d'@' -f3 || echo "unknown")
        print_warning "OpenSpec already installed (version: $CURRENT_VERSION)"
        read -p "Reinstall/update? (y/N) " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_status "Skipping OpenSpec installation"
            return
        fi
    fi

    npm install -g @fission-ai/openspec
    print_success "OpenSpec CLI installed"
}

# Clone BMAD-METHOD
clone_bmad() {
    print_status "Cloning BMAD-METHOD..."

    local BMAD_DIR="$DEPS_DIR/BMAD-METHOD"

    if [ -d "$BMAD_DIR" ]; then
        print_warning "BMAD-METHOD already exists at $BMAD_DIR"
        read -p "Update to latest version? (y/N) " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            cd "$BMAD_DIR"
            git pull origin main
            cd "$SDAD_ROOT"
            print_success "BMAD-METHOD updated"
        else
            print_status "Skipping BMAD-METHOD clone"
        fi
        return
    fi

    git clone https://github.com/bmad-code-org/BMAD-METHOD.git "$BMAD_DIR"
    print_success "BMAD-METHOD cloned to $BMAD_DIR"
}

# Clone Spec-Kit
clone_spec_kit() {
    print_status "Cloning Spec-Kit..."

    local SPEC_KIT_DIR="$DEPS_DIR/spec-kit"

    if [ -d "$SPEC_KIT_DIR" ]; then
        print_warning "Spec-Kit already exists at $SPEC_KIT_DIR"
        read -p "Update to latest version? (y/N) " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            cd "$SPEC_KIT_DIR"
            git pull origin main
            cd "$SDAD_ROOT"
            print_success "Spec-Kit updated"
        else
            print_status "Skipping Spec-Kit clone"
        fi
        return
    fi

    git clone https://github.com/github/spec-kit.git "$SPEC_KIT_DIR"
    print_success "Spec-Kit cloned to $SPEC_KIT_DIR"
}

# Install SDAD templates package dependencies
install_sdad_templates() {
    print_status "Installing SDAD templates package dependencies..."

    local TEMPLATES_DIR="$SDAD_ROOT/packages/sdad-templates"

    if [ ! -d "$TEMPLATES_DIR" ]; then
        print_warning "SDAD templates package not found at $TEMPLATES_DIR"
        print_status "Skipping template package installation"
        return
    fi

    cd "$TEMPLATES_DIR"
    npm install
    npm run build || print_warning "Template package build failed (may not have build script yet)"
    cd "$SDAD_ROOT"

    print_success "SDAD templates package ready"
}

# Create .gitignore for deps
create_gitignore() {
    print_status "Creating .gitignore for dependencies..."

    cat > "$DEPS_DIR/.gitignore" << 'EOF'
# Ignore all cloned dependencies
BMAD-METHOD/
spec-kit/

# But keep this .gitignore
!.gitignore
EOF

    print_success ".gitignore created"
}

# Create configuration file
create_config() {
    print_status "Creating SDAD configuration..."

    cat > "$SDAD_ROOT/.sdad-config" << EOF
# SDAD Configuration
# Generated by bootstrap.sh on $(date)

SDAD_ROOT=$SDAD_ROOT
DEPS_DIR=$DEPS_DIR
BMAD_DIR=$DEPS_DIR/BMAD-METHOD
SPEC_KIT_DIR=$DEPS_DIR/spec-kit

# Version tracking
BOOTSTRAPPED_AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
NODE_VERSION=$(node --version)
GIT_VERSION=$(git --version | cut -d' ' -f3)
EOF

    if command_exists openspec; then
        echo "OPENSPEC_VERSION=$(npm list -g @fission-ai/openspec 2>/dev/null | grep @fission-ai/openspec | cut -d'@' -f3 || echo 'unknown')" >> "$SDAD_ROOT/.sdad-config"
    fi

    if command_exists python3; then
        echo "PYTHON_VERSION=$(python3 --version | cut -d' ' -f2)" >> "$SDAD_ROOT/.sdad-config"
    fi

    if command_exists uv; then
        echo "UV_VERSION=$(uv --version | cut -d' ' -f2)" >> "$SDAD_ROOT/.sdad-config"
    fi

    print_success "Configuration created at $SDAD_ROOT/.sdad-config"
}

# Show summary
show_summary() {
    echo ""
    print_success "Bootstrap completed successfully!"
    echo ""
    echo -e "${CYAN}Summary:${NC}"
    echo "  SDAD Root: $SDAD_ROOT"
    echo "  Dependencies: $DEPS_DIR"
    echo ""
    echo -e "${CYAN}Available Tools:${NC}"

    if command_exists openspec; then
        echo -e "  ${GREEN}✓${NC} OpenSpec CLI"
    else
        echo -e "  ${RED}✗${NC} OpenSpec CLI (install manually for OpenSpec mode)"
    fi

    if [ -d "$DEPS_DIR/BMAD-METHOD" ]; then
        echo -e "  ${GREEN}✓${NC} BMAD-METHOD"
    else
        echo -e "  ${RED}✗${NC} BMAD-METHOD"
    fi

    if [ -d "$DEPS_DIR/spec-kit" ]; then
        echo -e "  ${GREEN}✓${NC} Spec-Kit"
    else
        echo -e "  ${RED}✗${NC} Spec-Kit"
    fi

    if command_exists python3 && command_exists uv; then
        echo -e "  ${GREEN}✓${NC} Python + uv (for Spec-Kit)"
    else
        echo -e "  ${YELLOW}⚠${NC} Python + uv (optional, for Spec-Kit mode)"
    fi

    echo ""
    echo -e "${CYAN}Next Steps:${NC}"
    echo "  1. Initialize a project:"
    echo "     ./scripts/init-project.sh my-project"
    echo ""
    echo "  2. Or choose a specific mode:"
    echo "     ./scripts/init-project.sh -m sdad-simple my-project"
    echo "     ./scripts/init-project.sh -m openspec my-project"
    echo "     ./scripts/init-project.sh -m spec-kit my-project"
    echo "     ./scripts/init-project.sh -m bmad my-project"
    echo "     ./scripts/init-project.sh -m sdad-full my-project"
    echo ""
    echo "  3. See documentation:"
    echo "     cat docs/INITIALIZATION.md"
    echo ""
}

# Main execution
main() {
    print_logo

    # Check prerequisites
    check_prerequisites
    check_optional_prerequisites
    echo ""

    # Create deps directory
    create_deps_dir

    # Install OpenSpec
    install_openspec

    # Clone dependencies
    clone_bmad
    clone_spec_kit

    # Install SDAD templates
    install_sdad_templates

    # Create gitignore
    create_gitignore

    # Create config
    create_config

    # Show summary
    show_summary
}

# Run main
main
