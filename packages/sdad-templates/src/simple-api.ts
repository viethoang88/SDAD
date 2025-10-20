/**
 * Simplified SDAD API for Solo Developers
 *
 * This provides a lightweight, minimal interface to SDAD templates
 * without requiring BMAD-Method, spec-kit, or openspec.
 *
 * Perfect for solo developers who want structured templates without
 * heavyweight enterprise workflows.
 */

import * as fs from 'fs';
import * as path from 'path';
import { TemplateGenerator } from './template-generator';
import { validateTemplateDefinition } from './template-validator';
import type { TemplateConfig, Phase } from './types';

export interface SimpleSDADOptions {
  /**
   * Root directory for SDAD templates
   * @default '.sdad'
   */
  sdadRoot?: string;

  /**
   * Minimal mode - skip complex validations
   * @default false
   */
  minimal?: boolean;

  /**
   * Auto-generate basic config if missing
   * @default true
   */
  autoConfig?: boolean;

  /**
   * Verbose logging
   * @default false
   */
  verbose?: boolean;
}

export interface ProjectTemplate {
  name: string;
  description: string;
  path: string;
  config: TemplateConfig;
}

/**
 * Simplified SDAD API - No BMAD, spec-kit, or openspec required
 */
export class SimpleSDAD {
  private sdadRoot: string;
  private options: SimpleSDADOptions;
  private generator: TemplateGenerator;

  constructor(projectPath: string = process.cwd(), options: SimpleSDADOptions = {}) {
    this.sdadRoot = path.join(projectPath, options.sdadRoot || '.sdad');
    this.options = {
      minimal: false,
      autoConfig: true,
      verbose: false,
      ...options,
    };

    this.generator = new TemplateGenerator();
  }

  /**
   * Initialize SDAD in a project (lightweight mode)
   */
  async init(): Promise<void> {
    if (this.options.verbose) {
      console.log(`Initializing SDAD at ${this.sdadRoot}...`);
    }

    // Create basic directory structure
    await this.createDirectoryStructure();

    // Generate minimal config if needed
    if (this.options.autoConfig) {
      await this.createMinimalConfig();
    }

    if (this.options.verbose) {
      console.log('SDAD initialized successfully!');
    }
  }

  /**
   * Create a template from an existing project
   */
  async createTemplate(
    sourcePath: string,
    templateName: string,
    description?: string
  ): Promise<ProjectTemplate> {
    if (this.options.verbose) {
      console.log(`Creating template '${templateName}' from ${sourcePath}...`);
    }

    const templatePath = path.join(this.sdadRoot, 'templates', templateName);

    // Generate template
    await this.generator.generateFromExisting(sourcePath, templatePath, {
      name: templateName,
      description: description || `Template generated from ${sourcePath}`,
    });

    // Load generated config
    const configPath = path.join(templatePath, 'template.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as TemplateConfig;

    return {
      name: templateName,
      description: description || config.metadata.description,
      path: templatePath,
      config,
    };
  }

  /**
   * List all available templates
   */
  async listTemplates(): Promise<ProjectTemplate[]> {
    const templatesDir = path.join(this.sdadRoot, 'templates');

    if (!fs.existsSync(templatesDir)) {
      return [];
    }

    const templates: ProjectTemplate[] = [];
    const entries = fs.readdirSync(templatesDir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const templatePath = path.join(templatesDir, entry.name);
        const configPath = path.join(templatePath, 'template.json');

        if (fs.existsSync(configPath)) {
          const config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as TemplateConfig;

          templates.push({
            name: entry.name,
            description: config.metadata.description,
            path: templatePath,
            config,
          });
        }
      }
    }

    return templates;
  }

  /**
   * Validate a template
   */
  async validateTemplate(templateNameOrPath: string): Promise<boolean> {
    const templatePath = this.resolveTemplatePath(templateNameOrPath);

    if (this.options.verbose) {
      console.log(`Validating template at ${templatePath}...`);
    }

    try {
      const configPath = path.join(templatePath, 'template.json');
      if (!fs.existsSync(configPath)) {
        throw new Error(`Template config not found at ${configPath}`);
      }

      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as TemplateConfig;
      const result = validateTemplateDefinition(config);

      if (result.issues.length > 0) {
        const errors = result.issues.filter(i => i.level === 'error');
        if (errors.length > 0 && this.options.verbose) {
          console.error('Validation errors:');
          errors.forEach((err) => console.error(`  - ${err.message}`));
        }
        return errors.length === 0;
      }

      if (this.options.verbose) {
        console.log('Template is valid!');
      }

      return true;
    } catch (error) {
      if (this.options.verbose) {
        console.error(`Validation failed: ${error}`);
      }
      return false;
    }
  }

  /**
   * Get template by name
   */
  async getTemplate(templateName: string): Promise<ProjectTemplate | null> {
    const templates = await this.listTemplates();
    return templates.find((t) => t.name === templateName) || null;
  }

  /**
   * Get SDAD root directory
   */
  getSDADRoot(): string {
    return this.sdadRoot;
  }

  /**
   * Check if SDAD is initialized
   */
  isInitialized(): boolean {
    return fs.existsSync(this.sdadRoot);
  }

  // Private helper methods

  private async createDirectoryStructure(): Promise<void> {
    const dirs = [
      this.sdadRoot,
      path.join(this.sdadRoot, 'templates'),
      path.join(this.sdadRoot, 'config'),
      path.join(this.sdadRoot, 'records'),
    ];

    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  private async createMinimalConfig(): Promise<void> {
    const configPath = path.join(this.sdadRoot, 'config', 'sdad.json');

    if (fs.existsSync(configPath)) {
      return; // Config already exists
    }

    const minimalConfig = {
      version: '1.0.0',
      mode: 'simple',
      description: 'Simplified SDAD configuration for solo developers',
      features: {
        bmad: false,
        specKit: false,
        openspec: false,
      },
      templates: {
        directory: 'templates',
        autoValidate: !this.options.minimal,
      },
      records: {
        enabled: true,
        directory: 'records',
      },
    };

    fs.writeFileSync(configPath, JSON.stringify(minimalConfig, null, 2), 'utf-8');

    if (this.options.verbose) {
      console.log(`Created minimal config at ${configPath}`);
    }
  }

  private resolveTemplatePath(templateNameOrPath: string): string {
    // If it's an absolute path or relative path with separators, use as-is
    if (path.isAbsolute(templateNameOrPath) || templateNameOrPath.includes(path.sep)) {
      return templateNameOrPath;
    }

    // Otherwise, treat as template name
    return path.join(this.sdadRoot, 'templates', templateNameOrPath);
  }
}

/**
 * Quick start helper - Initialize SDAD in current directory
 */
export async function quickInit(options?: SimpleSDADOptions): Promise<SimpleSDAD> {
  const sdad = new SimpleSDAD(process.cwd(), options);
  await sdad.init();
  return sdad;
}

/**
 * Create a template from current directory
 */
export async function createTemplateFromCurrent(
  templateName: string,
  description?: string,
  options?: SimpleSDADOptions
): Promise<ProjectTemplate> {
  const sdad = new SimpleSDAD(process.cwd(), options);

  if (!sdad.isInitialized()) {
    await sdad.init();
  }

  return sdad.createTemplate(process.cwd(), templateName, description);
}

// Export types for TypeScript users
export type { TemplateConfig, Phase, SimpleSDADOptions, ProjectTemplate };
