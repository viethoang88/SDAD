# SDAD Simple - Lightweight Templates for Solo Developers

## Overview

**SDAD Simple** is a streamlined template system designed specifically for solo developers who want structure without the overhead of enterprise-grade workflows like BMAD-Method.

### What You Get

- ✅ **Zero heavyweight dependencies** - Just Node.js and Git
- ✅ **Simple template management** - Create and reuse project templates
- ✅ **Record keeping** - Track decisions and changes
- ✅ **Easy API** - Programmatic access via JavaScript/TypeScript
- ✅ **No learning curve** - Start using in minutes

### What You DON'T Get (by design)

- ❌ BMAD-Method agents and workflows
- ❌ spec-kit Python dependency
- ❌ OpenSpec complexity
- ❌ Multi-agent orchestration
- ❌ Enterprise process overhead

## When to Use SDAD Simple

**Perfect for:**
- Solo developers
- Small projects (<10k LOC)
- Rapid prototyping
- Personal projects
- Learning new technologies
- Side projects

**Not ideal for:**
- Large teams (3+ developers)
- Enterprise projects
- Complex multi-agent workflows
- Projects requiring formal specifications

## Installation

### Option 1: Initialize a New Project

```bash
# Using the init-project tool
node /path/to/tools/init-project.js new

# Select "SDAD Simple" when prompted
```

### Option 2: Add to Existing Project

```bash
# Install the SDAD templates package
npm install @aigentdeck/sdad-templates

# Initialize in your project
npx sdad-templates init
```

## Quick Start

### 1. Initialize SDAD Simple

```javascript
import { SimpleSDAD } from '@aigentdeck/sdad-templates';

const sdad = new SimpleSDAD(process.cwd(), {
  verbose: true,      // Show detailed logs
  minimal: false,     // Use full validations
  autoConfig: true    // Auto-generate config
});

// Initialize (creates .sdad/ directory)
await sdad.init();
```

### 2. Create a Template from Your Project

```javascript
// Create template from current project
const template = await sdad.createTemplate(
  process.cwd(),
  'my-express-api',
  'Express.js API template with TypeScript and Prisma'
);

console.log(`Template created: ${template.name}`);
console.log(`Location: ${template.path}`);
```

### 3. List Available Templates

```javascript
const templates = await sdad.listTemplates();

templates.forEach(t => {
  console.log(`${t.name}: ${t.description}`);
});
```

### 4. Validate a Template

```javascript
const isValid = await sdad.validateTemplate('my-express-api');

if (isValid) {
  console.log('Template is valid and ready to use!');
} else {
  console.log('Template has validation errors');
}
```

## Quick Helpers

For common one-liners:

```javascript
import { quickInit, createTemplateFromCurrent } from '@aigentdeck/sdad-templates';

// Quick init
await quickInit({ verbose: true });

// Quick template creation from current directory
const template = await createTemplateFromCurrent(
  'my-template',
  'My awesome template'
);
```

## API Reference

### SimpleSDAD Class

```typescript
class SimpleSDAD {
  constructor(
    projectPath?: string,   // Default: process.cwd()
    options?: SimpleSDADOptions
  )

  // Initialize SDAD in project
  async init(): Promise<void>

  // Create template from existing project
  async createTemplate(
    sourcePath: string,
    templateName: string,
    description?: string
  ): Promise<ProjectTemplate>

  // List all templates
  async listTemplates(): Promise<ProjectTemplate[]>

  // Validate template
  async validateTemplate(
    templateNameOrPath: string
  ): Promise<boolean>

  // Get template by name
  async getTemplate(
    templateName: string
  ): Promise<ProjectTemplate | null>

  // Get SDAD root directory
  getSDADRoot(): string

  // Check if initialized
  isInitialized(): boolean
}
```

### Options

```typescript
interface SimpleSDADOptions {
  sdadRoot?: string;      // Default: '.sdad'
  minimal?: boolean;      // Skip complex validations
  autoConfig?: boolean;   // Auto-generate config
  verbose?: boolean;      // Detailed logging
}
```

### ProjectTemplate

```typescript
interface ProjectTemplate {
  name: string;           // Template name
  description: string;    // Template description
  path: string;           // Absolute path to template
  config: TemplateConfig; // Full template configuration
}
```

## Configuration

SDAD Simple creates a minimal configuration file at `.sdad/config/sdad.json`:

```json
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
```

## Project Structure

```
your-project/
├── .sdad/
│   ├── config/
│   │   └── sdad.json       # SDAD Simple configuration
│   ├── templates/          # Your project templates
│   │   └── my-template/
│   │       ├── template.json
│   │       └── files/
│   └── records/            # Project records (optional)
│       ├── decisions/
│       └── changes/
├── src/
├── package.json
└── SDAD-SIMPLE-SETUP.md
```

## Upgrading to More Powerful Tools

As your project grows, you can add more tools:

### Add OpenSpec (AI-native specs)

```bash
npm install -g @fission-ai/openspec
openspec init
```

### Add Spec-Kit (Structured specs)

```bash
# Install uv from https://docs.astral.sh/uv/
uvx --from git+https://github.com/github/spec-kit.git specify init
```

### Add BMAD-METHOD (Multi-agent workflows)

```bash
node /path/to/BMAD-METHOD/tools/installer/bin/bmad.js install -d . --full
```

### Upgrade to SDAD Full

```bash
node /path/to/tools/init-project.js bootstrap --path .
# Select "SDAD Full" when prompted
```

## Common Use Cases

### 1. Create Templates for Different Project Types

```javascript
const sdad = new SimpleSDAD();

// Express API template
await sdad.createTemplate(
  './projects/express-api',
  'express-api',
  'Express.js REST API with TypeScript'
);

// React app template
await sdad.createTemplate(
  './projects/react-app',
  'react-app',
  'React 18 + Vite + Tailwind CSS'
);

// CLI tool template
await sdad.createTemplate(
  './projects/cli-tool',
  'cli-tool',
  'Node.js CLI with Commander'
);
```

### 2. Automate Project Setup

```javascript
import { SimpleSDAD } from '@aigentdeck/sdad-templates';

async function setupProject(type) {
  const sdad = new SimpleSDAD();

  const templates = await sdad.listTemplates();
  const template = templates.find(t => t.name === type);

  if (!template) {
    throw new Error(`Template "${type}" not found`);
  }

  console.log(`Using template: ${template.description}`);
  // Your project setup logic here
}

await setupProject('express-api');
```

### 3. Validate Before Sharing

```javascript
async function validateAllTemplates() {
  const sdad = new SimpleSDAD();
  const templates = await sdad.listTemplates();

  for (const template of templates) {
    const isValid = await sdad.validateTemplate(template.name);
    console.log(`${template.name}: ${isValid ? '✓' : '✗'}`);
  }
}

await validateAllTemplates();
```

## Comparison with Other Modes

| Feature | SDAD Simple | OpenSpec | Spec-Kit | BMAD | SDAD Full |
|---------|-------------|----------|----------|------|-----------|
| Dependencies | Node.js + Git | Node.js + OpenSpec CLI | Python + uv | Node.js + Git | All |
| Learning Curve | Minutes | Hours | Hours | Days | Days |
| Solo Developer | ✅ Perfect | ✅ Good | ⚠️ Overkill | ⚠️ Overkill | ❌ Overkill |
| Small Team | ✅ Good | ✅ Good | ✅ Perfect | ✅ Perfect | ⚠️ Complex |
| Enterprise | ❌ Too simple | ⚠️ Limited | ✅ Good | ✅ Good | ✅ Perfect |
| Templates | ✅ Yes | ❌ No | ❌ No | ✅ Yes | ✅ Yes |
| AI Agents | ❌ No | ⚠️ Limited | ⚠️ Limited | ✅ Full | ✅ Full |
| Specifications | ❌ No | ✅ AI-generated | ✅ Structured | ⚠️ Limited | ✅ Full |

## FAQ

### Q: Can I use SDAD Simple with other tools?

**A:** Yes! SDAD Simple is completely independent. You can use it alongside OpenSpec, spec-kit, or BMAD-Method.

### Q: Do I need to install BMAD-Method to use SDAD Simple?

**A:** No. SDAD Simple has zero dependencies on BMAD, spec-kit, or OpenSpec.

### Q: Can I upgrade from SDAD Simple to SDAD Full later?

**A:** Yes! You can add OpenSpec, spec-kit, or BMAD-Method to your project anytime. Your existing `.sdad/` directory will be preserved.

### Q: Is SDAD Simple production-ready?

**A:** Yes. It's a focused tool for template management and is suitable for production use. However, for larger teams or complex workflows, consider upgrading to SDAD Full.

### Q: What's the difference between SDAD Simple and SDAD Full?

**A:** SDAD Simple is a lightweight subset focused on templates only. SDAD Full includes BMAD-Method (multi-agent workflows), spec-kit (structured specs), and OpenSpec (AI analysis).

### Q: Can I create custom template hooks?

**A:** Yes! SDAD Simple supports the full template system with hooks. See the full SDAD Templates documentation for advanced features.

## Resources

- **Package**: [@aigentdeck/sdad-templates](https://www.npmjs.com/package/@aigentdeck/sdad-templates)
- **GitHub**: [aigentdeck/sdad-templates](https://github.com/aigentdeck/sdad-templates)
- **OpenSpec** (optional): [@fission-ai/openspec](https://www.npmjs.com/package/@fission-ai/openspec)
- **Spec-Kit** (optional): [github/spec-kit](https://github.com/github/spec-kit)
- **BMAD-Method** (optional): [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)

## Support

For issues or questions:
- GitHub Issues: [aigentdeck/sdad-templates/issues](https://github.com/aigentdeck/sdad-templates/issues)
- Documentation: [Full SDAD Templates Docs](https://github.com/aigentdeck/sdad-templates/blob/main/README.md)

---

**SDAD Simple** - Because solo developers deserve simple tools.
