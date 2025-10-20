# SDAD Modes Comparison Guide

## Overview

SDAD (Spec-Driven Agentic Development) offers multiple modes to fit different project sizes and team structures. This guide helps you choose the right mode for your needs.

## Quick Decision Tree

```
Are you a solo developer?
├─ Yes → Use SDAD Simple (Recommended)
│
└─ No → Is this a greenfield (new) or brownfield (existing) project?
    ├─ Greenfield → Do you need structured specifications?
    │   ├─ Yes → Use Spec-Kit or SDAD Full
    │   └─ No → Use SDAD Simple or BMAD
    │
    └─ Brownfield → Use OpenSpec for analysis
        └─ Then add SDAD Full if needed
```

## Mode Comparison

| Mode | Best For | Dependencies | Setup Time | Complexity |
|------|----------|--------------|------------|------------|
| **SDAD Simple** | Solo developers, small projects | Node.js + Git | 5 min | ⭐ Easy |
| **OpenSpec** | Existing projects, AI analysis | Node.js + OpenSpec CLI | 10 min | ⭐⭐ Moderate |
| **Spec-Kit** | Structured specs, team projects | Python + uv | 15 min | ⭐⭐ Moderate |
| **BMAD** | Multi-agent workflows | Node.js + Git | 20 min | ⭐⭐⭐ Advanced |
| **SDAD Full** | Enterprise, large teams | All of the above | 30 min | ⭐⭐⭐⭐ Expert |

## Detailed Mode Breakdown

### 1. SDAD Simple 🪶

**Tagline:** Lightweight templates for solo developers

**What it includes:**
- Template management system
- Project records and decision tracking
- Simple configuration
- Zero external dependencies (beyond Node.js)

**Prerequisites:**
- Node.js 20+
- Git

**Installation:**
```bash
node tools/init-project.js new
# Select "SDAD Simple"
```

**Directory structure:**
```
.sdad/
├── config/sdad.json
├── templates/
└── records/
```

**When to use:**
- ✅ Solo developer
- ✅ Small projects (<10k LOC)
- ✅ Rapid prototyping
- ✅ Side projects
- ✅ Learning new technologies

**When NOT to use:**
- ❌ Large teams (3+ developers)
- ❌ Need formal specifications
- ❌ Complex multi-agent workflows
- ❌ Enterprise compliance requirements

**Sample workflow:**
```javascript
import { SimpleSDAD } from '@aigentdeck/sdad-templates';

const sdad = new SimpleSDAD();
await sdad.init();

// Create template
await sdad.createTemplate(
  './my-project',
  'my-template',
  'My project template'
);

// List templates
const templates = await sdad.listTemplates();
```

---

### 2. OpenSpec 📋

**Tagline:** AI-native spec-driven development

**What it includes:**
- Project structure analysis
- AI-generated specifications
- Code analysis and insights
- Brownfield project bootstrapping

**Prerequisites:**
- Node.js 20+
- OpenSpec CLI: `npm install -g @fission-ai/openspec`

**Installation:**
```bash
node tools/init-project.js new
# Select "OpenSpec"
```

**Directory structure:**
```
.openspec/
├── spec/
├── analysis/
└── config.json
```

**When to use:**
- ✅ Existing (brownfield) projects
- ✅ Need project analysis
- ✅ AI-driven development
- ✅ Understanding legacy code

**When NOT to use:**
- ❌ Greenfield projects (start with SDAD Simple)
- ❌ Need multi-agent workflows
- ❌ Prefer manual specifications

**Sample workflow:**
```bash
# Initialize
openspec init

# Analyze project
openspec analyze

# Generate specs
openspec spec

# View results
openspec view
```

---

### 3. Spec-Kit 📝

**Tagline:** GitHub's toolkit for spec-driven development

**What it includes:**
- Constitution (project principles)
- Structured specifications
- Technical planning
- Task breakdown
- Implementation tracking

**Prerequisites:**
- Node.js 20+
- Python 3.11+
- uv (Python package manager)

**Installation:**
```bash
# Install uv from https://docs.astral.sh/uv/

node tools/init-project.js new
# Select "Spec-Kit"
```

**Directory structure:**
```
.specify/
├── memory/
│   └── constitution/
├── scripts/
└── templates/
    ├── commands/
    ├── spec/
    ├── plan/
    └── tasks/
```

**When to use:**
- ✅ Team projects (2-5 developers)
- ✅ Need structured specifications
- ✅ Formal planning required
- ✅ AI IDE integration (Cursor, Claude Code)

**When NOT to use:**
- ❌ Solo developer (use SDAD Simple)
- ❌ Don't want Python dependency
- ❌ Prefer flexible workflows

**Sample workflow:**
```bash
# Establish principles
/speckit.constitution

# Create specifications
/speckit.specify "Build user authentication system"

# Create technical plan
/speckit.plan "Use JWT, PostgreSQL, Express"

# Generate tasks
/speckit.tasks

# Implement
/speckit.implement
```

---

### 4. BMAD 🤖

**Tagline:** Multi-agent workflows for agile development

**What it includes:**
- 9 specialized AI agents (analyst, architect, dev, qa, etc.)
- Greenfield & brownfield workflows
- Task management
- Document templates
- Agent orchestration

**Prerequisites:**
- Node.js 20+
- Git
- BMAD-METHOD repository

**Installation:**
```bash
node tools/init-project.js new
# Select "BMAD"
```

**Directory structure:**
```
.bmad-core/
├── agents/
├── workflows/
├── tasks/
├── templates/
└── core-config.yaml
```

**When to use:**
- ✅ Complex projects
- ✅ Need specialized agents
- ✅ Agile workflows
- ✅ Multiple AI assistants working in parallel

**When NOT to use:**
- ❌ Solo developer on simple project
- ❌ Don't need multi-agent orchestration
- ❌ Prefer simple workflows

**Available agents:**
- **analyst** - Market research, competitive analysis
- **pm** - Product management, PRDs
- **architect** - System design, API specs
- **dev** - Implementation, TDD
- **qa** - Test strategy, quality gates
- **po** - Product ownership
- **sm** - Scrum master
- **ux-expert** - UX/UI design
- **bmad-orchestrator** - Workflow coordination

**Sample workflow:**
```bash
# Use analyst agent
/bmad analyst "Analyze market for task management tools"

# Use architect agent
/bmad architect "Design system for multi-tenant SaaS"

# Use dev agent
/bmad dev "Implement user authentication with JWT"
```

---

### 5. SDAD Full 🚀

**Tagline:** Complete spec-driven agentic development stack

**What it includes:**
- OpenSpec (AI analysis)
- Spec-Kit (structured specs)
- BMAD-METHOD (multi-agent workflows)
- Complete integration of all tools

**Prerequisites:**
- Node.js 20+
- Python 3.11+
- uv
- OpenSpec CLI
- Git
- BMAD-METHOD repository

**Installation:**
```bash
node tools/init-project.js new
# Select "SDAD Full"
```

**Directory structure:**
```
.openspec/          # OpenSpec analysis
.specify/           # Spec-kit templates
.bmad-core/         # BMAD agents
SDAD-SETUP.md       # Complete guide
```

**When to use:**
- ✅ Large teams (5+ developers)
- ✅ Enterprise projects
- ✅ Need all features
- ✅ Complex specifications + multi-agent workflows
- ✅ Formal development process

**When NOT to use:**
- ❌ Solo developer (use SDAD Simple)
- ❌ Small project (use SDAD Simple or Spec-Kit)
- ❌ Don't want complexity

**Sample workflow:**
```bash
# Phase 1: Constitution
/speckit.constitution

# Phase 2: Specifications
/speckit.specify "Build enterprise task management system"

# Phase 3: Planning
/speckit.plan "Use Next.js, PostgreSQL, Redis, BullMQ"

# Phase 4: Tasks
/speckit.tasks

# Phase 5: Implementation with BMAD agents
/bmad dev "Implement user authentication"
/bmad qa "Create test strategy for authentication"

# Phase 6: Implementation tracking
/speckit.implement
```

---

## Feature Comparison Matrix

| Feature | SDAD Simple | OpenSpec | Spec-Kit | BMAD | SDAD Full |
|---------|-------------|----------|----------|------|-----------|
| **Templates** | ✅ Full | ❌ No | ❌ No | ✅ Full | ✅ Full |
| **Project Analysis** | ❌ No | ✅ AI-powered | ❌ No | ⚠️ Manual | ✅ AI-powered |
| **Specifications** | ❌ No | ✅ AI-generated | ✅ Structured | ⚠️ Templates | ✅ Both |
| **AI Agents** | ❌ No | ⚠️ Limited | ⚠️ IDE-based | ✅ 9 agents | ✅ 9 agents |
| **Workflows** | ❌ No | ❌ No | ✅ Linear | ✅ Complex | ✅ Complex |
| **Records** | ✅ Yes | ❌ No | ⚠️ Memory | ✅ Yes | ✅ Yes |
| **Team Collaboration** | ⚠️ Limited | ⚠️ Limited | ✅ Good | ✅ Good | ✅ Excellent |
| **Learning Curve** | ⭐ 5min | ⭐⭐ 30min | ⭐⭐ 1hr | ⭐⭐⭐ 2hr | ⭐⭐⭐⭐ 4hr |
| **Setup Time** | 5 min | 10 min | 15 min | 20 min | 30 min |

## Use Case Examples

### Scenario 1: Solo Developer Building a SaaS MVP

**Recommendation:** SDAD Simple

**Why:**
- Minimal overhead
- Fast setup
- Can create templates for reuse
- Easy to upgrade later if project grows

**Workflow:**
```bash
# Initialize
node tools/init-project.js new
# Select "SDAD Simple"

# Build your MVP
# ...

# Create template for future SaaS projects
# (using Simple API)
```

### Scenario 2: Startup Team (3-5 developers) Building New Product

**Recommendation:** Spec-Kit or SDAD Full

**Why:**
- Need structured specifications
- Team collaboration
- Formal planning helps alignment
- Can add BMAD agents if needed

**Workflow:**
```bash
# Initialize with Spec-Kit
node tools/init-project.js new
# Select "Spec-Kit"

# Or go full stack
# Select "SDAD Full"
```

### Scenario 3: Understanding and Modernizing Legacy Codebase

**Recommendation:** OpenSpec → then add SDAD Full

**Why:**
- OpenSpec analyzes existing code
- Generates specifications from code
- Can then add BMAD/Spec-Kit on top

**Workflow:**
```bash
# Bootstrap existing project
node tools/init-project.js bootstrap --path /path/to/legacy

# Use OpenSpec analysis
# Then add SDAD stack
```

### Scenario 4: Enterprise Project (10+ developers)

**Recommendation:** SDAD Full

**Why:**
- Need all features
- Formal specifications required
- Multi-agent workflows for parallel work
- Complete audit trail

**Workflow:**
```bash
# Initialize with full stack
node tools/init-project.js new
# Select "SDAD Full"

# Use all components
# - OpenSpec for analysis
# - Spec-Kit for specifications
# - BMAD for multi-agent development
```

## Migration Paths

### From SDAD Simple → OpenSpec

```bash
# Install OpenSpec
npm install -g @fission-ai/openspec

# Initialize in project
cd your-project
openspec init
```

### From SDAD Simple → Spec-Kit

```bash
# Install uv and Python
# Then initialize Spec-Kit
uvx --from git+https://github.com/github/spec-kit.git specify init
```

### From SDAD Simple → SDAD Full

```bash
# Use bootstrap command
node tools/init-project.js bootstrap --path .
# Select "SDAD Full"
```

### From OpenSpec → SDAD Full

```bash
# Bootstrap adds remaining components
node tools/init-project.js bootstrap --path .
# Select "Add SDAD on top"
```

## Installation Prerequisites

### All Modes
- Node.js 20+ LTS
- Git

### SDAD Simple
- ✅ Nothing else needed!

### OpenSpec
- OpenSpec CLI: `npm install -g @fission-ai/openspec`

### Spec-Kit
- Python 3.11+
- uv: Install from https://docs.astral.sh/uv/

### BMAD
- BMAD-METHOD repository cloned locally

### SDAD Full
- All of the above

## Summary

| If you are... | Use this mode |
|--------------|---------------|
| Solo developer | **SDAD Simple** |
| Small team (2-5) | **Spec-Kit** |
| Working with legacy code | **OpenSpec** |
| Need multi-agent workflows | **BMAD** |
| Enterprise team (5+) | **SDAD Full** |
| Not sure | **Start with SDAD Simple, upgrade later** |

## Resources

- **SDAD Simple Guide**: [SDAD-SIMPLE-GUIDE.md](./SDAD-SIMPLE-GUIDE.md)
- **SDAD Templates**: https://www.npmjs.com/package/@aigentdeck/sdad-templates
- **OpenSpec**: https://www.npmjs.com/package/@fission-ai/openspec
- **Spec-Kit**: https://github.com/github/spec-kit
- **BMAD-METHOD**: https://github.com/bmad-code-org/BMAD-METHOD

---

**Remember:** You can always start simple and upgrade later. SDAD is designed to grow with your project.
