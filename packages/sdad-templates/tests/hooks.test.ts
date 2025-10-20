import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'fs/promises';
import * as path from 'path';
import os from 'os';

import type {
  HookContext,
  HookFlags,
  HookFunction,
  HookResult,
  TemplateConfig,
  TemplateInfo,
  PhaseConfiguration,
} from '../src/types';

const execMock = vi.fn<(command: string, options?: any) => string>();

vi.mock('child_process', () => ({
  __esModule: true,
  execSync: (...args: any[]) => execMock(...args),
}));

import {
  validateTemplateConfig,
  validateProjectName,
  checkExistingProject,
  verifyNodeInstalled,
  verifyPrerequisites,
  initGitRepository,
  createGitIgnore,
  generatePackageJson,
  installDependencies,
  runInitialBuild,
  createInitialCommit,
  updatePackageJson,
  generateEnvTemplate,
  setupDatabaseMigrations,
  defaultHooks,
} from '../src/hooks';

import {
  HookExecutor,
  executeAllHooks,
  executeSingleHook,
} from '../src/hook-executor';

// -----------------------------------------------------------------------------
// Test helpers
// -----------------------------------------------------------------------------

const defaultCommands = new Set(['node', 'npm', 'git', 'gcc', 'watchman', 'rustc']);
let availableCommands = new Set(defaultCommands);
const failingCommands = new Set<string>();
const commandOutputs = new Map<string, string>();
const executedCommands: string[] = [];
const tempDirs: string[] = [];

const defaultExecImplementation = (command: string): string => {
  executedCommands.push(command);

  if (command.startsWith('which ')) {
    const target = command.split(' ')[1];
    if (!availableCommands.has(target)) {
      const error: any = new Error(`Command not found: ${target}`);
      error.stdout = '';
      error.stderr = '';
      throw error;
    }
    return '';
  }

  if (failingCommands.has(command)) {
    const error: any = new Error(`Command failed: ${command}`);
    error.stdout = '';
    error.stderr = '';
    throw error;
  }

  if (command === 'node --version') {
    return 'v20.0.0\n';
  }

  if (command === 'npm --version') {
    return '10.0.0\n';
  }

  return commandOutputs.get(command) ?? '';
};

const phaseConfig: PhaseConfiguration = {
  depth: 'minimal',
  weight: '10%',
  focus: [],
  deliverables: [],
};

const baseConfig: TemplateConfig = {
  template: {
    id: 'micro-saas',
    name: 'Micro SaaS',
    version: '1.0.0',
    sdad_version: '1.0.0',
    category: 'web',
    complexity: 'moderate',
    estimated_duration: '4-8 weeks',
    team_size: 3,
  },
  phases: {
    analysis: phaseConfig,
    planning: phaseConfig,
    architecture: phaseConfig,
    specification: phaseConfig,
    implementation: phaseConfig,
    review: phaseConfig,
  },
  variables: [],
  files: [],
  quality_gates: {},
};

const baseInfo: TemplateInfo = {
  id: 'micro-saas',
  name: 'Micro SaaS',
  description: 'Base template description',
  version: '1.0.0',
  author: 'aigentdeck',
  category: 'web',
  tags: ['saas'],
  complexity: 'moderate',
  estimatedDuration: '4-8 weeks',
  teamSize: '3-5',
  stars: 4,
  features: [],
  techStack: {},
  useCases: [],
  prerequisites: [],
  learningCurve: 'medium',
  maintenanceLevel: 'medium',
  scalability: 'high',
  documentation: 'good',
};

interface SetupContextOptions {
  projectName?: string;
  templateId?: string;
  variables?: Record<string, any>;
  flags?: HookFlags;
  createProjectDir?: boolean;
}

async function createWorkspace(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sdad-hooks-'));
  tempDirs.push(dir);
  return dir;
}

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

async function setupContext(options: SetupContextOptions = {}): Promise<HookContext> {
  const workspace = await createWorkspace();
  const projectName = options.projectName ?? 'test-project';
  const templateId = options.templateId ?? 'micro-saas';
  const createProjectDir = options.createProjectDir ?? true;

  const projectPath = path.join(workspace, projectName);
  if (createProjectDir) {
    await fs.mkdir(projectPath, { recursive: true });
  }

  const templatePath = path.join(workspace, 'templates', templateId);
  await fs.mkdir(templatePath, { recursive: true });

  return {
    templateId,
    templatePath,
    projectName,
    projectPath,
    variables: {
      DATABASE: 'PostgreSQL',
      PAYMENT_PROVIDER: 'STRIPE',
      EMAIL_SERVICE: 'MAILCHIMP',
      ...options.variables,
    },
    flags: {
      install: false,
      build: false,
      git: true,
      skipHooks: false,
      verbose: false,
      ...options.flags,
    },
    config: clone(baseConfig),
    info: clone(baseInfo),
  };
}

// -----------------------------------------------------------------------------
// Lifecycle
// -----------------------------------------------------------------------------

let logSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  availableCommands = new Set(defaultCommands);
  failingCommands.clear();
  commandOutputs.clear();
  executedCommands.length = 0;
  execMock.mockReset();
  execMock.mockImplementation(defaultExecImplementation);
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(async () => {
  logSpy.mockRestore();

  while (tempDirs.length) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true });
    }
  }
});

// -----------------------------------------------------------------------------
// Pre-generate hooks
// -----------------------------------------------------------------------------

describe('pre-generate hooks', () => {
  it('validates template configuration', async () => {
    const context = await setupContext();
    const result = await validateTemplateConfig(context);

    expect(result.success).toBe(true);
    if (result.warnings.length > 0) {
      expect(Array.isArray(result.warnings)).toBe(true);
    }
  });

  it('fails validation when config and info mismatch', async () => {
    const context = await setupContext();
    context.info.id = 'different-id';

    const result = await validateTemplateConfig(context);
    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('Template configuration failed validation');
  });

  it('validates project name format', async () => {
    const context = await setupContext({ projectName: 'valid-name' });
    const ok = await validateProjectName(context);
    expect(ok.success).toBe(true);

    const bad = await validateProjectName({ ...context, projectName: 'InvalidName' });
    expect(bad.success).toBe(false);
    expect(bad.error?.message).toContain('kebab-case');
  });

  it('checks if project directory already exists', async () => {
    const context = await setupContext();
    const result = await checkExistingProject(context);
    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('already exists');

    const noDirContext = await setupContext({ createProjectDir: false });
    const ok = await checkExistingProject(noDirContext);
    expect(ok.success).toBe(true);
  });

  it('verifies Node.js tools when required', async () => {
    const context = await setupContext();
    const result = await verifyNodeInstalled(context);

    expect(result.success).toBe(true);
    expect(executedCommands).toContain('node --version');
    expect(result.message).toContain('Node.js');
  });

  it('returns failure when Node.js is missing for Node templates', async () => {
    availableCommands.delete('node');
    const context = await setupContext();
    const result = await verifyNodeInstalled(context);

    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('Node.js is not installed');
  });

  it('skips Node verification for non-node templates', async () => {
    const context = await setupContext({ templateId: 'firmware' });
    const result = await verifyNodeInstalled(context);

    expect(result.success).toBe(true);
    expect(executedCommands.some(cmd => cmd.includes('node'))).toBe(false);
  });

  it('returns warnings for missing prerequisites', async () => {
    availableCommands.delete('watchman');
    const context = await setupContext({ templateId: 'mobile-app' });
    const result = await verifyPrerequisites(context);

    expect(result.success).toBe(true);
    expect(result.warnings).toEqual([
      'Watchman not found (optional but recommended for React Native)',
    ]);
  });

  it('fails when critical prerequisites are missing', async () => {
    availableCommands.delete('rustc');
    const context = await setupContext({
      templateId: 'desktop-app',
      variables: { FRAMEWORK: 'Tauri (Rust + Web)' },
    });

    const result = await verifyPrerequisites(context);
    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('Rust is not installed');
  });
});

// -----------------------------------------------------------------------------
// Post-generate hooks
// -----------------------------------------------------------------------------

describe('post-generate hooks', () => {
  it('initializes git repository when available', async () => {
    const context = await setupContext();
    const result = await initGitRepository(context);

    expect(result.success).toBe(true);
    expect(executedCommands).toContain('git init');
    expect(executedCommands).toContain('git branch -M main');
  });

  it('skips git initialization when disabled', async () => {
    const context = await setupContext({ flags: { git: false } });
    const result = await initGitRepository(context);

    expect(result.success).toBe(true);
    expect(result.message).toContain('skipped');
    expect(executedCommands.length).toBe(0);
  });

  it('creates gitignore with template-specific entries', async () => {
    const context = await setupContext();
    const result = await createGitIgnore(context);

    expect(result.success).toBe(true);

    const gitignore = await fs.readFile(path.join(context.projectPath, '.gitignore'), 'utf-8');
    expect(gitignore).toContain('node_modules/');
    expect(gitignore).toContain('*.db');
  });

  it('generates package.json for micro-saas template', async () => {
    const context = await setupContext();
    const result = await generatePackageJson(context);
    expect(result.success).toBe(true);

    const pkg = JSON.parse(
      await fs.readFile(path.join(context.projectPath, 'package.json'), 'utf-8')
    );
    expect(pkg.name).toBe(context.projectName);
    expect(pkg.scripts.dev).toBe('next dev');
    expect(pkg.scripts['db:migrate']).toBe('prisma migrate dev');
  });

  it('generates package.json for npm library template', async () => {
    const context = await setupContext({ templateId: 'npm-library' });
    const result = await generatePackageJson(context);
    expect(result.success).toBe(true);

    const pkg = JSON.parse(
      await fs.readFile(path.join(context.projectPath, 'package.json'), 'utf-8')
    );
    expect(pkg.private).toBe(false);
    expect(pkg.exports['.'].require).toBe('./dist/index.js');
  });

  it('skips dependency installation when flag not set', async () => {
    const context = await setupContext();
    const result = await installDependencies(context);
    expect(result.success).toBe(true);
    expect(result.message).toContain('skipped');
    expect(executedCommands.length).toBe(0);
  });

  it('installs dependencies when requested', async () => {
    const context = await setupContext({ flags: { install: true } });
    await generatePackageJson(context);

    const result = await installDependencies(context);
    expect(result.success).toBe(true);
    expect(executedCommands).toContain('npm install');
  });

  it('runs initial build when build flag is set', async () => {
    const context = await setupContext({ flags: { build: true } });
    await generatePackageJson(context);

    const result = await runInitialBuild(context);
    expect(result.success).toBe(true);
    expect(executedCommands).toContain('npm run build');
  });

  it('creates initial commit when git repository exists', async () => {
    const context = await setupContext();
    await fs.mkdir(path.join(context.projectPath, '.git'), { recursive: true });

    const result = await createInitialCommit(context);
    expect(result.success).toBe(true);
    expect(executedCommands).toContain('git add .');
    expect(executedCommands.some(cmd => cmd.startsWith('git commit -m "chore: initialize'))).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// Post-customize hooks
// -----------------------------------------------------------------------------

describe('post-customize hooks', () => {
  it('updates package.json with author details', async () => {
    const context = await setupContext({
      variables: {
        AUTHOR_NAME: 'Jane Doe',
        AUTHOR_EMAIL: 'jane@example.com',
      },
    });

    await generatePackageJson(context);
    const result = await updatePackageJson(context);

    expect(result.success).toBe(true);

    const pkg = JSON.parse(
      await fs.readFile(path.join(context.projectPath, 'package.json'), 'utf-8')
    );
    expect(pkg.author).toBe('Jane Doe <jane@example.com>');
  });

  it('generates environment template for micro-saas', async () => {
    const context = await setupContext({
      variables: {
        PAYMENT_PROVIDER: 'STRIPE',
        EMAIL_SERVICE: 'MAILCHIMP',
      },
    });

    const result = await generateEnvTemplate(context);
    expect(result.success).toBe(true);

    const env = await fs.readFile(path.join(context.projectPath, '.env.example'), 'utf-8');
    expect(env).toContain('STRIPE_SECRET_KEY');
    expect(env).toContain('AUTH_SECRET');
  });

  it('provides migration guidance when database selected', async () => {
    const context = await setupContext({
      variables: { DATABASE: 'PostgreSQL' },
    });

    const result = await setupDatabaseMigrations(context);
    expect(result.success).toBe(true);
    expect(result.warnings).toContain('Configure PostgreSQL connection in .env file');
  });
});

// -----------------------------------------------------------------------------
// Hook executor
// -----------------------------------------------------------------------------

describe('hook executor', () => {
  it('skips hooks when skip flag is set', async () => {
    const context = await setupContext({ flags: { skipHooks: true } });
    const executor = new HookExecutor(true);
    const result = await executor.executeHooks({
      type: 'pre_generate',
      context,
      hooks: [
        async (): Promise<HookResult> => ({ success: true, message: 'should not run' }),
      ],
    });

    expect(result.success).toBe(true);
    expect(result.results).toHaveLength(0);
  });

  it('stops on first error when continueOnError is false', async () => {
    const context = await setupContext();
    const executor = new HookExecutor(true);

    const failingHook: HookFunction = async () => ({
      success: false,
      error: new Error('boom'),
    });
    const neverCalled = vi.fn<HookFunction>();

    const result = await executor.executeHooks({
      type: 'pre_generate',
      context,
      hooks: [
        async () => ({ success: true, message: 'ok' }),
        failingHook,
        neverCalled,
      ],
      continueOnError: false,
    });

    expect(result.success).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(neverCalled).not.toHaveBeenCalled();
  });

  it('continues when continueOnError is true', async () => {
    const context = await setupContext();
    const executor = new HookExecutor(true);

    const result = await executor.executeHooks({
      type: 'post_generate',
      context,
      hooks: [
        async () => ({ success: false, error: new Error('fail') }),
        async () => ({ success: true, message: 'ok' }),
      ],
      continueOnError: true,
    });

    expect(result.success).toBe(false);
    expect(result.results).toHaveLength(2);
  });

  it('executes all hook phases via executeAllHooks', async () => {
    const context = await setupContext();

    const preSpy = vi.spyOn(HookExecutor.prototype, 'executePreGenerate').mockResolvedValue({
      success: true,
      results: [],
      errors: [],
      warnings: [],
    });
    const postSpy = vi.spyOn(HookExecutor.prototype, 'executePostGenerate').mockResolvedValue({
      success: true,
      results: [],
      errors: [],
      warnings: [],
    });
    const postCustomizeSpy = vi
      .spyOn(HookExecutor.prototype, 'executePostCustomize')
      .mockResolvedValue({
        success: true,
        results: [],
        errors: [],
        warnings: [],
      });

    const result = await executeAllHooks(context);

    expect(result.success).toBe(true);
    expect(preSpy).toHaveBeenCalled();
    expect(postSpy).toHaveBeenCalled();
    expect(postCustomizeSpy).toHaveBeenCalledTimes(context.flags.verbose ? 1 : 0);

    preSpy.mockRestore();
    postSpy.mockRestore();
    postCustomizeSpy.mockRestore();
  });

  it('wraps single hook execution with error handling', async () => {
    const context = await setupContext();
    const success = await executeSingleHook(async () => ({ success: true }), context);
    expect(success.success).toBe(true);

    const failure = await executeSingleHook(async () => {
      throw new Error('explode');
    }, context);
    expect(failure.success).toBe(false);
    expect(failure.error?.message).toContain('explode');
  });
});

// -----------------------------------------------------------------------------
// Registry
// -----------------------------------------------------------------------------

describe('default hook registry', () => {
  it('exposes pre/post hooks in default order', () => {
    expect(defaultHooks.pre_generate).toHaveLength(5);
    expect(defaultHooks.post_generate).toHaveLength(6);
    expect(defaultHooks.post_customize).toHaveLength(3);
  });
});
