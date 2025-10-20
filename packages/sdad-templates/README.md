# @aigentdeck/sdad-templates

Template system with adaptive phase weights and automation hooks for the SDAD methodology.

## Features

- **12 Production Templates:** Covering all major project types
- **Adaptive Phase Weights:** Custom SDAD phase distribution per template
- **Automation Hooks:** Pre/post generation hooks for setup automation
- **Type-Safe:** Full TypeScript support
- **Extensible:** Easy to add custom templates and hooks
- **CLI Utilities:** Validate, list, compare, and generate templates from the terminal

## Installation

```bash
npm install @aigentdeck/sdad-templates
```

## Usage

### Using Templates

```typescript
import { HookExecutor, HookContext } from '@aigentdeck/sdad-templates';

const context: HookContext = {
  templateId: 'micro-saas',
  templatePath: '/path/to/templates/micro-saas',
  projectName: 'my-app',
  projectPath: '/path/to/my-app',
  variables: {
    FRONTEND_FRAMEWORK: 'React + Next.js',
    DATABASE: 'PostgreSQL',
    // ... other variables
  },
  flags: {
    install: true,
    build: false,
    git: true,
    verbose: true,
  },
  config: templateConfig,
  info: templateInfo,
};

const executor = new HookExecutor(true); // verbose = true

// Execute pre-generate hooks (validation)
const preResult = await executor.executePreGenerate(context);
if (!preResult.success) {
  console.error('Pre-generate hooks failed:', preResult.errors);
  process.exit(1);
}

// ... generate template files ...

// Execute post-generate hooks (git, npm install, etc.)
const postResult = await executor.executePostGenerate(context);
if (!postResult.success) {
  console.warn('Some post-generate hooks failed:', postResult.errors);
}
```

### Available Hooks

#### Pre-Generate Hooks
- **validateProjectName:** Ensures project name is kebab-case
- **checkExistingProject:** Checks if project directory already exists
- **verifyNodeInstalled:** Verifies Node.js and npm are installed (for Node.js templates)
- **verifyPrerequisites:** Checks template-specific prerequisites

#### Post-Generate Hooks
- **initGitRepository:** Initializes git repository
- **createGitIgnore:** Creates .gitignore with template-specific patterns
- **generatePackageJson:** Generates package.json with scripts and dependencies
- **installDependencies:** Runs `npm install` (if `--install` flag is set)
- **runInitialBuild:** Runs `npm run build` (if `--build` flag is set)
- **createInitialCommit:** Creates initial git commit

#### Post-Customize Hooks
- **updatePackageJson:** Updates package.json with customizations
- **generateEnvTemplate:** Creates .env.example with template-specific variables
- **setupDatabaseMigrations:** Sets up database migrations (if database selected)

### Custom Hooks

You can create custom hooks:

```typescript
import type { HookFunction } from '@aigentdeck/sdad-templates';

const myCustomHook: HookFunction = async (context) => {
  // Your custom logic here

  return {
    success: true,
    message: 'Custom hook executed successfully',
  };
};

// Use with executor
const executor = new HookExecutor();
await executor.executeHooks({
  type: 'post_generate',
  context,
  hooks: [myCustomHook],
});
```

### CLI Commands

```bash
# Validate a template directory
sdad-templates validate templates/micro-saas

# List templates with filters or search
sdad-templates templates --dir templates --category platform --search suite

# Compare two templates side-by-side
sdad-templates compare micro-saas saas-platform --dir templates

# Preview template metadata and phases
sdad-templates preview full-stack --dir templates

# Get a recommendation using the decision tree
sdad-templates recommend --dir templates --timeline medium --team small --surfaces web,backend

# Generate a template snapshot from an existing project
sdad-templates generate my-template --from ./project --out ./templates/my-template
```

## Available Templates

### Web Applications
- **micro-saas** (⭐⭐⭐ | 4-8 weeks) - Full-stack SaaS with auth & payments
- **saas-platform** (⭐⭐⭐⭐⭐ | 3-6 months) - Enterprise microservices platform
- **full-stack** (⭐⭐⭐⭐⭐ | 12-24 weeks) - Monorepo spanning marketing, web, backend, desktop, and mobile surfaces
- **marketing-website** (⭐⭐ | 1-2 weeks) - Multi-page marketing site
- **ecommerce-platform** (⭐⭐⭐⭐⭐ | 4-8 months) - Full online store

### Mobile & Desktop
- **mobile-app** (⭐⭐⭐ | 8-16 weeks) - Cross-platform mobile (React Native/Flutter)
- **desktop-app** (⭐⭐⭐⭐ | 8-12 weeks) - Cross-platform desktop (Tauri/Electron)

### Backend & APIs
- **backend-api** (⭐⭐⭐⭐ | 6-10 weeks) - RESTful/GraphQL API with 90%+ testing

### Embedded & Systems
- **firmware** (⭐⭐⭐⭐⭐ | 4-12 months) - Safety-critical embedded systems

### Developer Tools
- **cli-tool** (⭐⭐ | 2-4 weeks) - Command-line developer tools
- **npm-library** (⭐⭐⭐ | 3-6 weeks) - TypeScript libraries for npm
- **browser-extension** (⭐⭐⭐ | 3-6 weeks) - Cross-browser extensions

## Hook Flags

Control hook behavior with flags:

```typescript
const flags = {
  install: true,      // Run npm install
  build: true,        // Run npm run build
  git: true,          // Initialize git and create commit
  skipHooks: false,   // Skip all hooks
  verbose: true,      // Verbose output
};
```

## Template Structure

Each template includes:

```
template-name/
├── .sdad/
│   ├── config.yaml           # SDAD phase configuration
│   └── template-info.json    # Template metadata
├── docs/                     # SDAD phase documentation
├── README.template.md        # Project README template
└── TEMPLATE-GUIDE.md         # Template usage guide
```

## API Reference

### Types

- `HookContext` - Context passed to hooks
- `HookResult` - Result returned by hooks
- `HookFunction` - Hook function signature
- `HookType` - Hook type enum
- `TemplateConfig` - Template configuration
- `TemplateInfo` - Template metadata

### Classes

- `HookExecutor` - Main hook execution engine

### Functions

- `executeAllHooks()` - Execute all hooks in sequence
- `executeSingleHook()` - Execute a single hook

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Development mode (watch)
npm run dev

# Type check
npm run type-check

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## License

MIT

---

Built with ❤️ by the aigentdeck team.
