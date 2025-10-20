/**
 * Template Hooks Implementation
 *
 * Provides pre/post generation hooks for template automation
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { execSync } from 'child_process';
import type { HookContext, HookResult, HookFunction } from './types';
import { validateTemplateContext } from './template-validator';

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if a command exists in the system PATH
 */
async function commandExists(command: string): Promise<boolean> {
  try {
    execSync(`which ${command}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Execute a shell command
 */
function executeCommand(command: string, cwd?: string): { stdout: string; stderr: string } {
  try {
    const stdout = execSync(command, {
      cwd,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return { stdout, stderr: '' };
  } catch (error: any) {
    return {
      stdout: error.stdout || '',
      stderr: error.stderr || error.message,
    };
  }
}

/**
 * Check if directory exists
 */
async function directoryExists(dirPath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(dirPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Check if file exists
 */
async function fileExists(filePath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(filePath);
    return stats.isFile();
  } catch {
    return false;
  }
}

/**
 * Validate project name (kebab-case)
 */
function isValidProjectName(name: string): boolean {
  // Must be kebab-case: lowercase letters, numbers, hyphens
  // Cannot start or end with hyphen
  const kebabCaseRegex = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
  return kebabCaseRegex.test(name);
}

// ============================================================================
// PRE_GENERATE Hooks
// ============================================================================

/**
 * Validate template configuration before generation
 */
export const validateTemplateConfig: HookFunction = async (context) => {
  const result = validateTemplateContext(context);

  if (!result.valid) {
    const errorMessages = result.errors.map(err => `${err.path ?? 'config'}: ${err.message}`).join('\n');
    return {
      success: false,
      error: new Error(`Template configuration failed validation:\n${errorMessages}`),
    };
  }

  return {
    success: true,
    message: 'Template configuration validated',
    warnings: result.warnings.map(warn => `${warn.path ?? 'config'}: ${warn.message}`),
  };
};

/**
 * Validate project name is kebab-case
 */
export const validateProjectName: HookFunction = async (context) => {
  const { projectName } = context;

  if (!isValidProjectName(projectName)) {
    return {
      success: false,
      error: new Error(
        `Invalid project name: "${projectName}". ` +
        `Project name must be kebab-case (lowercase letters, numbers, and hyphens only). ` +
        `Examples: my-app, todo-list, api-client-v2`
      ),
    };
  }

  return {
    success: true,
    message: `Project name "${projectName}" is valid`,
  };
};

/**
 * Check if project directory already exists
 */
export const checkExistingProject: HookFunction = async (context) => {
  const { projectPath } = context;

  const exists = await directoryExists(projectPath);

  if (exists) {
    return {
      success: false,
      error: new Error(
        `Directory "${projectPath}" already exists. ` +
        `Please choose a different project name or remove the existing directory.`
      ),
    };
  }

  return {
    success: true,
    message: `Project directory "${projectPath}" is available`,
  };
};

/**
 * Verify Node.js and npm are installed (for Node.js-based templates)
 */
export const verifyNodeInstalled: HookFunction = async (context) => {
  const { config } = context;

  // Check if template uses Node.js
  const usesNode = context.templateId.includes('saas') ||
                   context.templateId.includes('website') ||
                   context.templateId.includes('mobile') ||
                   context.templateId.includes('desktop') ||
                   context.templateId.includes('api') ||
                   context.templateId.includes('cli') ||
                   context.templateId.includes('npm') ||
                   context.templateId.includes('browser');

  if (!usesNode) {
    return { success: true, message: 'Node.js not required for this template' };
  }

  // Check Node.js
  const nodeExists = await commandExists('node');
  if (!nodeExists) {
    return {
      success: false,
      error: new Error(
        'Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/'
      ),
    };
  }

  // Check npm
  const npmExists = await commandExists('npm');
  if (!npmExists) {
    return {
      success: false,
      error: new Error(
        'npm is not installed. Please install npm (usually comes with Node.js)'
      ),
    };
  }

  // Get versions
  const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
  const npmVersion = execSync('npm --version', { encoding: 'utf-8' }).trim();

  return {
    success: true,
    message: `Node.js ${nodeVersion} and npm ${npmVersion} detected`,
    data: { nodeVersion, npmVersion },
  };
};

/**
 * Verify template-specific prerequisites
 */
export const verifyPrerequisites: HookFunction = async (context) => {
  const { info, templateId } = context;
  const warnings: string[] = [];

  // Check prerequisites based on template type
  if (templateId === 'firmware') {
    // Check for build tools
    const gccExists = await commandExists('gcc');
    if (!gccExists) {
      warnings.push('GCC not found. Install build-essential or equivalent for your platform.');
    }
  }

  if (templateId === 'mobile-app') {
    // React Native checks (optional, just warnings)
    const watchmanExists = await commandExists('watchman');
    if (!watchmanExists) {
      warnings.push('Watchman not found (optional but recommended for React Native)');
    }
  }

  if (templateId === 'desktop-app') {
    // Check for Rust if using Tauri
    const variables = context.variables;
    if (variables.FRAMEWORK === 'Tauri (Rust + Web)') {
      const rustExists = await commandExists('rustc');
      if (!rustExists) {
        return {
          success: false,
          error: new Error(
            'Rust is not installed. Tauri requires Rust. Install from https://rustup.rs/'
          ),
        };
      }
    }
  }

  return {
    success: true,
    message: 'Prerequisites checked',
    warnings: warnings.length > 0 ? warnings : undefined,
  };
};

// ============================================================================
// POST_GENERATE Hooks
// ============================================================================

/**
 * Initialize git repository
 */
export const initGitRepository: HookFunction = async (context) => {
  const { projectPath, flags } = context;

  if (flags.git === false) {
    return { success: true, message: 'Git initialization skipped (--no-git flag)' };
  }

  const gitExists = await commandExists('git');
  if (!gitExists) {
    return {
      success: true,
      message: 'Git not found, skipping git initialization',
      warnings: ['Git is not installed. Install git to enable version control.'],
    };
  }

  try {
    // Initialize git repo
    executeCommand('git init', projectPath);

    // Set initial branch to main
    executeCommand('git branch -M main', projectPath);

    return {
      success: true,
      message: 'Git repository initialized',
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to initialize git repository: ${error.message}`),
    };
  }
};

/**
 * Create .gitignore file
 */
export const createGitIgnore: HookFunction = async (context) => {
  const { projectPath, templateId, flags } = context;

  if (flags.git === false) {
    return { success: true, message: '.gitignore creation skipped' };
  }

  // Default .gitignore patterns
  let gitIgnoreContent = `# Dependencies
node_modules/
bower_components/

# Build outputs
dist/
build/
out/
*.log

# Environment variables
.env
.env.local
.env.*.local

# OS files
.DS_Store
Thumbs.db

# IDE files
.vscode/
.idea/
*.swp
*.swo
*~

# Testing
coverage/
.nyc_output/

# Temporary files
*.tmp
*.temp
.cache/
`;

  // Add template-specific ignores
  if (templateId.includes('saas') || templateId.includes('api')) {
    gitIgnoreContent += `
# Database
*.db
*.sqlite
*.sqlite3

# Uploads
uploads/
`;
  }

  if (templateId === 'mobile-app') {
    gitIgnoreContent += `
# Mobile specific
ios/Pods/
ios/build/
android/build/
android/.gradle/
*.apk
*.ipa
`;
  }

  if (templateId === 'desktop-app') {
    gitIgnoreContent += `
# Desktop specific
target/
*.exe
*.app
*.dmg
`;
  }

  if (templateId === 'firmware') {
    gitIgnoreContent += `
# Firmware specific
*.o
*.elf
*.hex
*.bin
build/
`;
  }

  try {
    const gitIgnorePath = path.join(projectPath, '.gitignore');
    await fs.writeFile(gitIgnorePath, gitIgnoreContent.trim() + '\n', 'utf-8');

    return {
      success: true,
      message: '.gitignore created',
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to create .gitignore: ${error.message}`),
    };
  }
};

/**
 * Generate package.json
 */
export const generatePackageJson: HookFunction = async (context) => {
  const { projectPath, projectName, variables, templateId, info } = context;

  // Only for Node.js-based templates
  const usesNode = templateId.includes('saas') ||
                   templateId.includes('website') ||
                   templateId.includes('api') ||
                   templateId.includes('cli') ||
                   templateId.includes('npm') ||
                   templateId.includes('browser');

  if (!usesNode) {
    return { success: true, message: 'package.json not needed for this template' };
  }

  try {
    const packageJson: any = {
      name: projectName,
      version: '0.1.0',
      description: variables.DESCRIPTION || variables.APP_DESCRIPTION || info.description,
      private: templateId !== 'npm-library',
      scripts: {},
      dependencies: {},
      devDependencies: {},
    };

    // Add template-specific scripts and dependencies
    if (templateId === 'micro-saas' || templateId === 'saas-platform') {
      packageJson.scripts = {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        lint: 'eslint .',
        test: 'vitest',
        'test:coverage': 'vitest --coverage',
        'db:migrate': 'prisma migrate dev',
        'db:generate': 'prisma generate',
        'db:studio': 'prisma studio',
      };
    } else if (templateId === 'marketing-website') {
      packageJson.scripts = {
        dev: 'astro dev',
        build: 'astro build',
        preview: 'astro preview',
      };
    } else if (templateId === 'backend-api') {
      packageJson.scripts = {
        dev: 'tsx watch src/index.ts',
        build: 'tsc',
        start: 'node dist/index.js',
        test: 'vitest',
        'test:coverage': 'vitest --coverage',
        lint: 'eslint src',
      };
    } else if (templateId === 'cli-tool') {
      packageJson.scripts = {
        build: 'tsup',
        dev: 'tsup --watch',
        test: 'vitest',
        lint: 'eslint src',
      };
      packageJson.bin = {
        [projectName]: './dist/index.js',
      };
    } else if (templateId === 'npm-library') {
      packageJson.scripts = {
        build: 'tsup',
        test: 'vitest',
        'test:coverage': 'vitest --coverage',
        lint: 'eslint src',
        prepublishOnly: 'npm run build && npm test',
      };
      packageJson.main = './dist/index.js';
      packageJson.module = './dist/index.mjs';
      packageJson.types = './dist/index.d.ts';
      packageJson.exports = {
        '.': {
          require: './dist/index.js',
          import: './dist/index.mjs',
          types: './dist/index.d.ts',
        },
      };
    }

    const packageJsonPath = path.join(projectPath, 'package.json');
    await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n', 'utf-8');

    return {
      success: true,
      message: 'package.json created',
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to create package.json: ${error.message}`),
    };
  }
};

/**
 * Install dependencies
 */
export const installDependencies: HookFunction = async (context) => {
  const { projectPath, flags } = context;

  if (!flags.install) {
    return {
      success: true,
      message: 'Dependency installation skipped (use --install to install)',
    };
  }

  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageJsonExists = await fileExists(packageJsonPath);

  if (!packageJsonExists) {
    return { success: true, message: 'No package.json found, skipping installation' };
  }

  try {
    console.log('Installing dependencies... This may take a few minutes.');
    executeCommand('npm install', projectPath);

    return {
      success: true,
      message: 'Dependencies installed successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to install dependencies: ${error.message}`),
    };
  }
};

/**
 * Run initial build
 */
export const runInitialBuild: HookFunction = async (context) => {
  const { projectPath, flags } = context;

  if (!flags.build) {
    return {
      success: true,
      message: 'Initial build skipped (use --build to build)',
    };
  }

  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageJsonExists = await fileExists(packageJsonPath);

  if (!packageJsonExists) {
    return { success: true, message: 'No package.json found, skipping build' };
  }

  try {
    // Check if build script exists
    const packageJsonContent = await fs.readFile(packageJsonPath, 'utf-8');
    const packageJson = JSON.parse(packageJsonContent);

    if (!packageJson.scripts?.build) {
      return {
        success: true,
        message: 'No build script found, skipping build',
      };
    }

    console.log('Running initial build...');
    executeCommand('npm run build', projectPath);

    return {
      success: true,
      message: 'Initial build completed successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to run initial build: ${error.message}`),
      warnings: ['Build failed, but project was created successfully. You can fix errors and build manually.'],
    };
  }
};

/**
 * Create initial git commit
 */
export const createInitialCommit: HookFunction = async (context) => {
  const { projectPath, flags, projectName } = context;

  if (flags.git === false) {
    return { success: true, message: 'Git commit skipped' };
  }

  const gitExists = await commandExists('git');
  if (!gitExists) {
    return { success: true, message: 'Git not available, skipping commit' };
  }

  try {
    // Check if git is initialized
    const gitDirExists = await directoryExists(path.join(projectPath, '.git'));
    if (!gitDirExists) {
      return { success: true, message: 'Git not initialized, skipping commit' };
    }

    // Stage all files
    executeCommand('git add .', projectPath);

    // Create initial commit
    const commitMessage = `chore: initialize ${projectName} project

Generated with aigentdeck SDAD template system.`;

    executeCommand(`git commit -m "${commitMessage}"`, projectPath);

    return {
      success: true,
      message: 'Initial git commit created',
    };
  } catch (error: any) {
    return {
      success: true,
      message: 'Git commit skipped (nothing to commit or git not configured)',
      warnings: ['Configure git with: git config --global user.name "Your Name" && git config --global user.email "you@example.com"'],
    };
  }
};

// ============================================================================
// POST_CUSTOMIZE Hooks
// ============================================================================

/**
 * Update package.json with selected stack
 */
export const updatePackageJson: HookFunction = async (context) => {
  const { projectPath, variables } = context;

  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageJsonExists = await fileExists(packageJsonPath);

  if (!packageJsonExists) {
    return { success: true, message: 'No package.json to update' };
  }

  try {
    const packageJsonContent = await fs.readFile(packageJsonPath, 'utf-8');
    const packageJson = JSON.parse(packageJsonContent);

    // Update based on template variables
    // This is a simplified example - would be more comprehensive in production
    if (variables.AUTHOR_NAME) {
      packageJson.author = variables.AUTHOR_NAME;
    }

    if (variables.AUTHOR_EMAIL) {
      packageJson.author = `${packageJson.author || ''} <${variables.AUTHOR_EMAIL}>`.trim();
    }

    await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n', 'utf-8');

    return {
      success: true,
      message: 'package.json updated with customizations',
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to update package.json: ${error.message}`),
    };
  }
};

/**
 * Generate environment variables template
 */
export const generateEnvTemplate: HookFunction = async (context) => {
  const { projectPath, variables, templateId } = context;

  let envContent = '# Environment Variables\n\n';

  // Add template-specific environment variables
  if (templateId === 'micro-saas' || templateId === 'saas-platform') {
    envContent += `# Database
DATABASE_URL="${variables.DATABASE}://user:password@localhost:5432/${context.projectName}"

# Authentication
AUTH_SECRET="your-secret-key-here"
AUTH_URL="http://localhost:3000"

# Payments
${variables.PAYMENT_PROVIDER}_SECRET_KEY="sk_test_..."
${variables.PAYMENT_PROVIDER}_PUBLISHABLE_KEY="pk_test_..."
${variables.PAYMENT_PROVIDER}_WEBHOOK_SECRET="whsec_..."

# Email
${variables.EMAIL_SERVICE}_API_KEY="your-api-key"
`;
  } else if (templateId === 'backend-api') {
    envContent += `# Database
DATABASE_URL="${variables.DATABASE}://user:password@localhost:5432/${context.projectName}"

# API
PORT=3000
NODE_ENV=development

# Authentication
JWT_SECRET="your-jwt-secret"
`;
  }

  try {
    const envPath = path.join(projectPath, '.env.example');
    await fs.writeFile(envPath, envContent, 'utf-8');

    return {
      success: true,
      message: '.env.example created',
      warnings: ['Remember to copy .env.example to .env and fill in your credentials'],
    };
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Failed to create .env.example: ${error.message}`),
    };
  }
};

/**
 * Setup database migrations (if database selected)
 */
export const setupDatabaseMigrations: HookFunction = async (context) => {
  const { projectPath, variables } = context;

  const hasDatabase = variables.DATABASE && variables.DATABASE !== 'None';

  if (!hasDatabase) {
    return { success: true, message: 'No database selected, skipping migrations' };
  }

  // This would create initial Prisma schema or migration files
  // Simplified for this implementation
  return {
    success: true,
    message: 'Database setup ready (manual configuration required)',
    warnings: [`Configure ${variables.DATABASE} connection in .env file`],
  };
};

// ============================================================================
// Hook Registry
// ============================================================================

export const defaultHooks = {
  pre_generate: [
    validateTemplateConfig,
    validateProjectName,
    checkExistingProject,
    verifyNodeInstalled,
    verifyPrerequisites,
  ],
  post_generate: [
    initGitRepository,
    createGitIgnore,
    generatePackageJson,
    installDependencies,
    runInitialBuild,
    createInitialCommit,
  ],
  post_customize: [
    updatePackageJson,
    generateEnvTemplate,
    setupDatabaseMigrations,
  ],
};
