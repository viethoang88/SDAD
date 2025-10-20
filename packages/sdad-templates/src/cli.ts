import { Command, CommanderError } from 'commander';
import * as fs from 'fs/promises';
import * as path from 'path';
import yaml from 'yaml';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

import { validateTemplateDefinition } from './template-validator';
import { templateGenerator } from './template-generator';

import type { TemplateConfig, TemplateInfo } from './types';

interface CliStreams {
  stdout?: (message: string) => void;
  stderr?: (message: string) => void;
}

interface ValidateOptions {
  json?: boolean;
}

interface GenerateCommandOptions {
  from: string;
  out: string;
  name?: string;
  description?: string;
  version?: string;
  category?: string;
  complexity?: string;
  tag?: string[];
  include?: string[];
  exclude?: string[];
}

interface RecommendOptions {
  dir: string;
  category?: string;
  complexity?: string;
  timeline?: 'short' | 'medium' | 'long';
  team?: 'solo' | 'small' | 'large';
  surfaces?: string;
}

interface RecommendationAnswers {
  category?: string;
  complexity?: string;
  timeline: 'short' | 'medium' | 'long';
  team: 'solo' | 'small' | 'large';
  surfaces: string[];
}

async function loadTemplateDefinition(templateDir: string): Promise<{ config: TemplateConfig; info: TemplateInfo }> {
  const absoluteDir = path.resolve(templateDir);
  const configPath = path.join(absoluteDir, '.sdad', 'config.yaml');
  const infoPath = path.join(absoluteDir, '.sdad', 'template-info.json');

  try {
    const [configYaml, infoJson] = await Promise.all([
      fs.readFile(configPath, 'utf-8'),
      fs.readFile(infoPath, 'utf-8'),
    ]);

    const config = yaml.parse(configYaml) as TemplateConfig;
    const info = JSON.parse(infoJson) as TemplateInfo;
    return { config, info };
  } catch (error: any) {
    throw new CommanderError(1, 'template:missing', `Unable to load template definition from ${absoluteDir}: ${error.message}`);
  }
}

function createLogger(streams: CliStreams) {
  const writeOut = streams.stdout ?? ((msg: string) => process.stdout.write(msg));
  const writeErr = streams.stderr ?? ((msg: string) => process.stderr.write(msg));

  return {
    log: (message: string) => writeOut(`${message}\n`),
    warn: (message: string) => writeOut(`⚠️  ${message}\n`),
    error: (message: string) => writeErr(`${message}\n`),
  };
}

export async function runCli(argv: string[], streams: CliStreams = {}): Promise<number> {
  const logger = createLogger(streams);

  const program = new Command();
  program.name('sdad-templates').description('SDAD template utilities');
  program.exitOverride();

  async function discoverTemplates(rootDir: string) {
    const absolute = path.resolve(rootDir);
    const entries = await fs.readdir(absolute, { withFileTypes: true });
    const templates: Array<{ dir: string; config: TemplateConfig; info: TemplateInfo }> = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const candidate = path.join(absolute, entry.name);
      try {
        const { config, info } = await loadTemplateDefinition(candidate);
        templates.push({ dir: candidate, config, info });
      } catch (error: any) {
        if (streams.stderr) {
          streams.stderr(`[WARN] Skipping ${candidate}: ${error.message}`);
        }
      }
    }

    return templates;
  }

function renderTemplateRow(template: { info: TemplateInfo; config: TemplateConfig }) {
  const id = template.info.id.padEnd(18, ' ');
  const name = template.info.name.padEnd(28, ' ');
  const category = template.info.category.padEnd(14, ' ');
  const complexity = template.info.complexity.padEnd(10, ' ');
  const duration = (template.info.estimatedDuration || '').padEnd(14, ' ');
  return `${id}  ${name}  ${category}  ${complexity}  ${duration}`;
}

function parseSurfaces(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

function parseDuration(estimated?: string): { min?: number; max?: number } {
  if (!estimated) return {};
  const matches = estimated.match(/\d+/g);
  if (!matches || matches.length === 0) return {};
  const values = matches.map(Number);
  if (values.length === 1) {
    return { min: values[0], max: values[0] };
  }
  return { min: values[0], max: values[1] };
}

function timelineScore(duration: { min?: number; max?: number }, desired: 'short' | 'medium' | 'long'): number {
  const min = duration.min ?? 0;
  const max = duration.max ?? min;
  const avg = (min + max) / 2;
  if (desired === 'short') return avg <= 6 ? 3 : avg <= 10 ? 1 : 0;
  if (desired === 'medium') return avg > 4 && avg <= 16 ? 3 : avg <= 24 ? 1 : 0;
  return avg >= 12 ? 3 : avg >= 8 ? 1 : 0;
}

function complexityScore(value: string | undefined, desired?: string): number {
  if (!desired) return 0;
  return value === desired ? 3 : 0;
}

function teamScore(teamSize: string | undefined, desired: 'solo' | 'small' | 'large'): number {
  if (!teamSize) return 0;
  const matches = teamSize.match(/\d+/g)?.map(Number) ?? [];
  const average = matches.length ? matches.reduce((sum, num) => sum + num, 0) / matches.length : 1;
  if (desired === 'solo') return average <= 1.5 ? 2 : 0;
  if (desired === 'small') return average > 1 && average <= 5 ? 2 : 0;
  return average >= 4 ? 2 : 0;
}

function surfaceScore(info: TemplateInfo, desired: string[]): number {
  if (!desired.length) return 0;
  const haystack = `${info.id} ${info.name} ${info.category} ${(info.tags || []).join(' ')}`.toLowerCase();
  let total = 0;
  desired.forEach((surface) => {
    if (haystack.includes(surface)) total += 2;
  });
  return total;
}

  program
    .command('validate')
    .argument('<templateDir>', 'Path to template directory containing .sdad/config.yaml')
    .option('--json', 'Output JSON result', false)
    .description('Validate an SDAD template definition and print errors/warnings')
    .action(async (templateDir: string, options: ValidateOptions) => {
      const { config, info } = await loadTemplateDefinition(templateDir);
      const result = validateTemplateDefinition(config, info);

      if (options.json) {
        logger.log(JSON.stringify(result, null, 2));
      } else {
        if (result.valid) {
          logger.log('✅ Template definition is valid');
        } else {
          logger.error('❌ Template definition has validation errors:');
        }

        if (result.errors.length > 0) {
          result.errors.forEach((errorIssue) => {
            logger.error(`  • ${errorIssue.path ?? 'unknown'}: ${errorIssue.message}`);
          });
        }

        if (result.warnings.length > 0) {
          logger.warn('Warnings:');
          result.warnings.forEach((warning) => {
            logger.warn(`  • ${warning.path ?? 'unknown'}: ${warning.message}`);
          });
        }
      }

      if (!result.valid) {
        throw new CommanderError(1, 'template:invalid', 'Template validation failed');
      }
    });

  program
    .command('templates')
    .description('List available templates with optional filtering')
    .option('-d, --dir <directory>', 'Directory containing templates', 'templates')
    .option('-c, --category <category>', 'Filter by category')
    .option('-x, --complexity <complexity>', 'Filter by complexity')
    .option('-s, --search <term>', 'Full-text search across id, name, description')
    .action(async (options) => {
      const templates = await discoverTemplates(options.dir);
      if (templates.length === 0) {
        logger.warn(`No templates found in ${path.resolve(options.dir)}`);
        return;
      }

      const searchTerm = options.search ? options.search.toLowerCase() : null;

      const filtered = templates.filter(({ info }) => {
        if (options.category && info.category !== options.category) return false;
        if (options.complexity && info.complexity !== options.complexity) return false;
        if (searchTerm) {
          const haystack = `${info.id} ${info.name} ${info.description}`.toLowerCase();
          if (!haystack.includes(searchTerm)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        logger.warn('No templates matched the provided filters.');
        return;
      }

      logger.log('ID                 Name                        Category       Complexity  Duration      ');
      logger.log('-'.repeat(86));
      filtered
        .sort((a, b) => a.info.id.localeCompare(b.info.id))
        .forEach((template) => logger.log(renderTemplateRow(template)));
      logger.log(`\nTotal: ${filtered.length}`);
    });

  program
    .command('compare <templateA> <templateB>')
    .description('Compare two templates side-by-side')
    .option('-d, --dir <directory>', 'Directory containing templates', 'templates')
    .action(async (templateA: string, templateB: string, options) => {
      const baseDir = options.dir;
      const templateADir = path.join(baseDir, templateA);
      const templateBDir = path.join(baseDir, templateB);

      const [a, b] = await Promise.all([
        loadTemplateDefinition(templateADir),
        loadTemplateDefinition(templateBDir),
      ]);

      const phases = Object.keys(a.config.phases);

      logger.log(`Template A: ${a.info.name} (${a.info.id})`);
      logger.log(`  Category: ${a.info.category}`);
      logger.log(`  Complexity: ${a.info.complexity}`);
      logger.log(`  Duration: ${a.info.estimatedDuration}`);
      logger.log('');
      logger.log(`Template B: ${b.info.name} (${b.info.id})`);
      logger.log(`  Category: ${b.info.category}`);
      logger.log(`  Complexity: ${b.info.complexity}`);
      logger.log(`  Duration: ${b.info.estimatedDuration}`);
      logger.log('');

      logger.log('Phase Weights:');
      phases.forEach((phase) => {
        const weightA = a.config.phases[phase]?.weight ?? 'n/a';
        const weightB = b.config.phases[phase]?.weight ?? 'n/a';
        logger.log(`  ${phase.padEnd(15)} | A: ${weightA.padEnd(6)} | B: ${weightB}`);
      });
    });

  program
    .command('preview <templateId>')
    .description('Preview template metadata, phases, and key variables')
    .option('-d, --dir <directory>', 'Directory containing templates', 'templates')
    .action(async (templateId: string, options) => {
      const templateDir = path.join(options.dir, templateId);
      const { config, info } = await loadTemplateDefinition(templateDir);

      logger.log(`${info.name} (${info.id})`);
      logger.log(`Category: ${info.category}`);
      logger.log(`Complexity: ${info.complexity}`);
      logger.log(`Duration: ${info.estimatedDuration}`);
      if (info.description) {
        logger.log(`\n${info.description}`);
      }

      if (info.features?.length) {
        logger.log('\nKey Features:');
        info.features.slice(0, 5).forEach((feature) => logger.log(`  • ${feature}`));
      }

      logger.log('\nPhase Weights:');
      Object.entries(config.phases).forEach(([phaseName, phaseConfig]) => {
        logger.log(`  ${phaseName}: ${phaseConfig.weight || 'n/a'} (${phaseConfig.depth})`);
      });

      if (config.variables?.length) {
        logger.log('\nRequired Variables:');
        config.variables
          .filter((variable) => variable.required)
          .slice(0, 10)
          .forEach((variable) => {
            logger.log(`  - ${variable.name}: ${variable.description || ''}`.trim());
          });
      }
    });

  program
    .command('recommend')
    .description('Help choose a template based on goals and constraints')
    .option('-d, --dir <directory>', 'Directory containing templates', 'templates')
    .option('-c, --category <category>', 'Preferred template category')
    .option('-x, --complexity <complexity>', 'Desired complexity (light|moderate|high|very-high)')
    .option('-t, --timeline <timeline>', 'Timeline (short|medium|long)')
    .option('--team <team>', 'Team size (solo|small|large)')
    .option('-s, --surfaces <surfaces>', 'Comma separated surfaces (marketing, web, backend, mobile, desktop, platform)')
    .action(async (options: RecommendOptions) => {
      const templates = await discoverTemplates(options.dir);
      if (templates.length === 0) {
        logger.warn(`No templates found in ${path.resolve(options.dir)}`);
        return;
      }

      const answers: RecommendationAnswers = {
        category: options.category,
        complexity: options.complexity,
        timeline: options.timeline ?? 'medium',
        team: options.team ?? 'small',
        surfaces: parseSurfaces(options.surfaces),
      };

      if (
        (!options.category || !options.complexity || !options.timeline || !options.team || !options.surfaces) &&
        process.stdin.isTTY
      ) {
        const rl = readline.createInterface({ input, output });
        try {
          if (!answers.category) {
            const response = (await rl.question('Preferred category (marketing, platform, engineering, tooling)? ')).trim();
            if (response) answers.category = response;
          }
          if (!answers.complexity) {
            const response = (await rl.question('Target complexity (light, moderate, high, very-high)? ')).trim();
            if (response) answers.complexity = response;
          }
          if (!options.timeline) {
            const response = (await rl.question('Timeline (short, medium, long)? ')).trim();
            if (response === 'short' || response === 'medium' || response === 'long') {
              answers.timeline = response;
            }
          }
          if (!options.team) {
            const response = (await rl.question('Team size (solo, small, large)? ')).trim();
            if (response === 'solo' || response === 'small' || response === 'large') {
              answers.team = response;
            }
          }
          if (!options.surfaces) {
            const response = (await rl.question('Surfaces (comma separated, e.g. web,backend,mobile)? ')).trim();
            if (response) {
              answers.surfaces = parseSurfaces(response);
            }
          }
        } finally {
          await rl.close();
        }
      }

      const scored = templates
        .map(({ config, info }) => {
          let score = 0;
          if (answers.category && info.category === answers.category) score += 4;
          score += complexityScore(info.complexity, answers.complexity);
          score += timelineScore(parseDuration(info.estimatedDuration), answers.timeline);
          score += teamScore(info.teamSize, answers.team);
          score += surfaceScore(info, answers.surfaces);
          return { config, info, score };
        })
        .sort((a, b) => b.score - a.score || a.info.id.localeCompare(b.info.id));

      const top = scored.slice(0, 3);
      logger.log('Recommended templates (top matches first):');
      top.forEach((entry, index) => {
        logger.log(`
${index + 1}. ${entry.info.name} (${entry.info.id})`);
        logger.log(`   Category: ${entry.info.category}`);
        logger.log(`   Complexity: ${entry.info.complexity}`);
        logger.log(`   Duration: ${entry.info.estimatedDuration}`);
        logger.log(`   Score: ${entry.score}`);
      });
    });

  program
    .command('generate <templateId>')
    .description('Generate an SDAD template from an existing project directory')
    .requiredOption('-f, --from <projectDir>', 'Path to source project directory')
    .requiredOption('-o, --out <outputDir>', 'Directory to write generated template')
    .option('-n, --name <templateName>', 'Template display name')
    .option('-d, --description <description>', 'Template description')
    .option('--version <version>', 'Template version')
    .option('--category <category>', 'Template category')
    .option('--complexity <level>', 'Template complexity level')
    .option('-t, --tag <tag...>', 'Tags to attach to template')
    .option('--include <pattern...>', 'Include file patterns (RegExp)')
    .option('--exclude <pattern...>', 'Exclude file patterns (RegExp)')
    .action(async (templateId: string, options: GenerateCommandOptions) => {
      const result = await templateGenerator.generate({
        projectPath: options.from,
        outputPath: options.out,
        templateId,
        templateName: options.name,
        description: options.description,
        version: options.version,
        category: options.category,
        complexity: options.complexity as any,
        tags: options.tag,
        includePatterns: options.include,
        excludePatterns: options.exclude,
      });

      logger.log(`✅ Template generated at ${path.resolve(options.out)}`);
      logger.log(`   Files processed: ${result.files.length}`);

      if (result.warnings.length > 0) {
        logger.warn('Generation warnings:');
        result.warnings.forEach((warning) => {
          logger.warn(`  • ${warning}`);
        });
      }
    });

  try {
    await program.parseAsync(argv);
    return 0;
  } catch (error: any) {
    if (error instanceof CommanderError) {
      if (error.code && !error.code.startsWith('commander.')) {
        logger.error(error.message);
      }
      return error.exitCode ?? 1;
    }

    throw error;
  }
}

export default runCli;
