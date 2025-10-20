import { promises as fs } from 'fs';
import * as fssync from 'fs';
import * as path from 'path';
import yaml from 'yaml';

import type {
  ComplexityLevel,
  TemplateConfig,
  TemplateInfo,
  PhaseConfiguration,
  TemplateVariable,
  TemplateFile,
} from './types';

import { validateTemplateDefinition } from './template-validator';

export interface GenerateTemplateOptions {
  projectPath: string;
  outputPath: string;
  templateId: string;
  templateName?: string;
  description?: string;
  version?: string;
  category?: string;
  complexity?: ComplexityLevel;
  tags?: string[];
  includePatterns?: string[];
  excludePatterns?: string[];
}

export interface GeneratedTemplateResult {
  config: TemplateConfig;
  info: TemplateInfo;
  files: TemplateFile[];
  warnings: string[];
}

const DEFAULT_TRANSFORM_EXTENSIONS = new Set([
  '.md',
  '.markdown',
  '.mdx',
  '.json',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.html',
  '.css',
  '.scss',
  '.sass',
  '.yaml',
  '.yml',
]);

const DEFAULT_AUTHOR = 'Template Generator';

const DEFAULT_TEMPLATE_DESCRIPTION = 'Generated from existing project.';

const EXCLUDED_DIRECTORIES = new Set(['node_modules', '.git', '.turbo', '.next', 'dist', 'build', '.sdad']);

function toTitleCase(value: string): string {
  return value
    .split(/[\s-_]+/)
    .map(segment => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
}

function sanitizeTemplateId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, '-');
}

function hasTemplateExtension(filename: string): boolean {
  return filename.includes('.template.');
}

function shouldTransform(extension: string): boolean {
  return DEFAULT_TRANSFORM_EXTENSIONS.has(extension.toLowerCase());
}

function createPhase(depth: PhaseConfiguration['depth'], weight: string, focus: string[], deliverables: string[]): PhaseConfiguration {
  return {
    depth,
    weight,
    focus,
    deliverables,
  };
}

function createVariables(): TemplateVariable[] {
  return [
    {
      name: 'PROJECT_NAME',
      type: 'string',
      required: true,
      description: 'Project name used throughout generated files',
      example: 'awesome-project',
    },
    {
      name: 'PROJECT_DESCRIPTION',
      type: 'string',
      required: true,
      description: 'Short description of the project',
      example: 'A generated SDAD template',
    },
    {
      name: 'AUTHOR_NAME',
      type: 'string',
      required: false,
      description: 'Author or organization name',
      example: 'aigentdeck',
    },
  ];
}

function defaultQualityGates(): TemplateConfig['quality_gates'] {
  return {
    analysis: ['Requirements documented'],
    planning: ['Roadmap drafted'],
    architecture: ['Architecture documented'],
    specification: ['Specifications approved'],
    implementation: ['Core features implemented'],
    review: ['Review checklist completed'],
  };
}

function defaultTechStack(): TemplateConfig['tech_stack'] {
  return {
    frontend: {
      recommended: ['Framework selected from source project'],
    },
    backend: {
      recommended: ['Backend stack derived from source project'],
    },
  };
}

async function readPackageJson(projectPath: string): Promise<any | null> {
  try {
    const content = await fs.readFile(path.join(projectPath, 'package.json'), 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

async function ensureDirectory(targetPath: string): Promise<void> {
  await fs.mkdir(targetPath, { recursive: true });
}

async function walkProjectDirectory(
  root: string,
  callback: (source: string, relative: string, entry: fssync.Dirent) => Promise<void>,
  includeMatchers: RegExp[] = [],
  excludeMatchers: RegExp[] = []
): Promise<void> {
  async function walk(currentPath: string): Promise<void> {
    const entries = await fs.readdir(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);
      const relative = path.relative(root, fullPath);

      if (entry.isDirectory()) {
        if (EXCLUDED_DIRECTORIES.has(entry.name)) {
          continue;
        }
        if (excludeMatchers.some(pattern => pattern.test(relative))) {
          continue;
        }
        await walk(fullPath);
        continue;
      }

      if (!entry.isFile()) {
        continue;
      }

      if (excludeMatchers.some(pattern => pattern.test(relative))) {
        continue;
      }

      if (includeMatchers.length > 0 && !includeMatchers.some(pattern => pattern.test(relative))) {
        continue;
      }

      await callback(fullPath, relative, entry);
    }
  }

  await walk(root);
}

export class TemplateGenerator {
  async generate(options: GenerateTemplateOptions): Promise<GeneratedTemplateResult> {
    const projectStats = await fs.stat(options.projectPath).catch(() => null);
    if (!projectStats || !projectStats.isDirectory()) {
      throw new Error(`Project path "${options.projectPath}" does not exist or is not a directory.`);
    }

    const templateId = sanitizeTemplateId(options.templateId);
    const pkg = await readPackageJson(options.projectPath);

    const templateName = options.templateName ?? toTitleCase(templateId);
    const templateVersion = options.version ?? (pkg?.version || '1.0.0');
    const templateDescription = options.description ?? pkg?.description ?? DEFAULT_TEMPLATE_DESCRIPTION;
    const category = options.category ?? 'custom';
    const complexity: ComplexityLevel = options.complexity ?? 'moderate';

    const outputRoot = options.outputPath;
    await ensureDirectory(outputRoot);

    const sdadDir = path.join(outputRoot, '.sdad');
    await ensureDirectory(sdadDir);

    const phases: TemplateConfig['phases'] = {
      analysis: createPhase('light', '15%', ['Clarify goals'], ['Project brief']),
      planning: createPhase('light', '15%', ['Define roadmap'], ['Project plan']),
      architecture: createPhase('moderate', '20%', ['Outline architecture'], ['Architecture diagram']),
      specification: createPhase('moderate', '15%', ['Detail requirements'], ['Specification document']),
      implementation: createPhase('rigorous', '25%', ['Implement core features'], ['Working prototype']),
      review: createPhase('light', '10%', ['Review implementation'], ['Review report']),
    };

    const config: TemplateConfig = {
      template: {
        id: templateId,
        name: templateName,
        version: templateVersion,
        sdad_version: '1.0',
        category,
        complexity,
        estimated_duration: '1-2 weeks',
        team_size: pkg?.author ? 2 : 1,
      },
      phases,
      variables: createVariables(),
      files: [],
      quality_gates: defaultQualityGates(),
      tech_stack: defaultTechStack(),
    };

    const dependencies = pkg?.dependencies ? Object.keys(pkg.dependencies) : [];

    const info: TemplateInfo = {
      id: templateId,
      name: templateName,
      description: templateDescription,
      version: templateVersion,
      author: pkg?.author ?? DEFAULT_AUTHOR,
      category,
      tags: options.tags ?? [],
      complexity,
      estimatedDuration: '1-2 weeks',
      teamSize: typeof config.template.team_size === 'number' ? config.template.team_size.toString() : config.template.team_size,
      stars: 3,
      features: ['Generated template'],
      techStack: {
        dependencies,
      },
      useCases: ['Bootstrapped from existing project'],
      prerequisites: [],
      learningCurve: 'medium',
      maintenanceLevel: 'medium',
      scalability: 'medium',
      documentation: 'good',
    };

    const files: TemplateFile[] = [];
    const warnings: string[] = [];

    const includeMatchers = options.includePatterns?.map(pattern => new RegExp(pattern)) ?? [];
    const excludeMatchers = options.excludePatterns?.map(pattern => new RegExp(pattern)) ?? [];

    await walkProjectDirectory(
      options.projectPath,
      async (source, relative, entry) => {
        if (!entry.isFile()) {
          return;
        }

        const ext = path.extname(relative);
        const destRelative =
          shouldTransform(ext) && !hasTemplateExtension(relative)
            ? relative.replace(new RegExp(`${ext}$`), `.template${ext}`)
            : relative;

        const destPath = path.join(outputRoot, destRelative);
        await ensureDirectory(path.dirname(destPath));
        await fs.copyFile(source, destPath);

        files.push({
          path: relative.replace(/\\/g, '/'),
          template: destRelative.replace(/\\/g, '/'),
        });
      },
      includeMatchers,
      excludeMatchers
    );

    config.files = files;

    const validation = validateTemplateDefinition(config, info);
    if (!validation.valid) {
      const errorList = validation.errors.map(err => `${err.path ?? ''}: ${err.message}`).join('\n');
      throw new Error(`Generated template definition is invalid:\n${errorList}`);
    }
    warnings.push(...validation.warnings.map(w => `${w.path ?? ''}: ${w.message}`));

    const configYaml = yaml.stringify(config);
    await fs.writeFile(path.join(sdadDir, 'config.yaml'), configYaml, 'utf-8');
    await fs.writeFile(path.join(sdadDir, 'template-info.json'), JSON.stringify(info, null, 2), 'utf-8');

    return {
      config,
      info,
      files,
      warnings,
    };
  }
}

export const templateGenerator = new TemplateGenerator();
