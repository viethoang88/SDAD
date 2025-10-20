import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'fs/promises';
import * as path from 'path';
import os from 'os';

import runCli from '../src/cli';
import { templateGenerator } from '../src/template-generator';

const tempDirs: string[] = [];

async function createTempDir(prefix: string): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

describe('CLI', () => {
  const stdoutLines: string[] = [];
  const stderrLines: string[] = [];

  const streams = {
    stdout: (message: string) => stdoutLines.push(message.trimEnd()),
    stderr: (message: string) => stderrLines.push(message.trimEnd()),
  };

  beforeEach(() => {
    stdoutLines.length = 0;
    stderrLines.length = 0;
  });

  afterEach(async () => {
    while (tempDirs.length) {
      const dir = tempDirs.pop();
      if (dir) {
        await fs.rm(dir, { recursive: true, force: true });
      }
    }
  });

  it('validates a template directory successfully', async () => {
    const workspace = await createTempDir('sdad-cli-');
    const sourceProject = path.join(workspace, 'project');
    const templateOut = path.join(workspace, 'template');

    await fs.mkdir(path.join(sourceProject, 'src'), { recursive: true });
    await fs.writeFile(path.join(sourceProject, 'package.json'), JSON.stringify({ name: 'cli-sample' }));
    await fs.writeFile(path.join(sourceProject, 'README.md'), '# CLI Sample');
    await fs.writeFile(path.join(sourceProject, 'src', 'index.ts'), 'console.log("hello");');

    await templateGenerator.generate({
      projectPath: sourceProject,
      outputPath: templateOut,
      templateId: 'cli-sample',
    });

    const exitCode = await runCli(['node', 'cli', 'validate', templateOut], streams);
    expect(exitCode).toBe(0);
    expect(stdoutLines.some(line => line.includes('Template definition is valid'))).toBe(true);
  });

  it('detects invalid template definition', async () => {
    const workspace = await createTempDir('sdad-cli-invalid-');
    const sourceProject = path.join(workspace, 'project');
    const templateOut = path.join(workspace, 'template');

    await fs.mkdir(sourceProject, { recursive: true });
    await fs.writeFile(path.join(sourceProject, 'package.json'), JSON.stringify({ name: 'invalid' }));

    await templateGenerator.generate({
      projectPath: sourceProject,
      outputPath: templateOut,
      templateId: 'invalid-template',
    });

    // Tamper with metadata
    const infoPath = path.join(templateOut, '.sdad', 'template-info.json');
    const info = JSON.parse(await fs.readFile(infoPath, 'utf-8'));
    info.id = 'different-id';
    await fs.writeFile(infoPath, JSON.stringify(info, null, 2));

    const exitCode = await runCli(['node', 'cli', 'validate', templateOut], streams);
    expect(exitCode).toBe(1);
    expect(stderrLines.some(line => line.includes('Template validation failed'))).toBe(true);
  });

  it('generates template via CLI command', async () => {
    const workspace = await createTempDir('sdad-cli-generate-');
    const projectPath = path.join(workspace, 'project');
    const templateOut = path.join(workspace, 'template-out');

    await fs.mkdir(path.join(projectPath, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectPath, 'package.json'), JSON.stringify({ name: 'gen' }));
    await fs.writeFile(path.join(projectPath, 'src', 'main.ts'), 'console.log("generate")');

    const exitCode = await runCli(
      [
        'node',
        'cli',
        'generate',
        'generated-template',
        '--from',
        projectPath,
        '--out',
        templateOut,
      ],
      streams
    );

    expect(exitCode).toBe(0);
    expect(stdoutLines.some(line => line.includes('Template generated'))).toBe(true);
    await expect(fs.stat(path.join(templateOut, '.sdad', 'config.yaml'))).resolves.toBeTruthy();
  });

  it('lists templates with filters and search', async () => {
    const workspace = await createTempDir('sdad-cli-list-');
    const projectA = path.join(workspace, 'project-a');
    const projectB = path.join(workspace, 'project-b');
    const templatesDir = path.join(workspace, 'templates');

    await fs.mkdir(path.join(projectA, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectA, 'package.json'), JSON.stringify({ name: 'alpha' }));
    await fs.writeFile(path.join(projectA, 'src', 'index.ts'), 'console.log("A");');

    await fs.mkdir(path.join(projectB, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectB, 'package.json'), JSON.stringify({ name: 'beta' }));
    await fs.writeFile(path.join(projectB, 'src', 'index.ts'), 'console.log("B");');

    await templateGenerator.generate({
      projectPath: projectA,
      outputPath: path.join(templatesDir, 'alpha'),
      templateId: 'alpha-template',
      templateName: 'Alpha Template',
      category: 'marketing',
      complexity: 'light',
    });

    await templateGenerator.generate({
      projectPath: projectB,
      outputPath: path.join(templatesDir, 'suite'),
      templateId: 'suite-template',
      templateName: 'Suite Template',
      category: 'platform',
      complexity: 'very-high',
    });

    stdoutLines.length = 0;
    const exitCode = await runCli(
      ['node', 'cli', 'templates', '--dir', templatesDir, '--category', 'platform'],
      streams
    );

    expect(exitCode).toBe(0);
    const output = stdoutLines.join('\n');
    expect(output).toContain('suite-template');
    expect(output).not.toContain('alpha-template');

    stdoutLines.length = 0;
    await runCli(
      ['node', 'cli', 'templates', '--dir', templatesDir, '--search', 'alpha'],
      streams
    );
    expect(stdoutLines.join('\n')).toContain('alpha-template');
  });

  it('compares two templates', async () => {
    const workspace = await createTempDir('sdad-cli-compare-');
    const projectA = path.join(workspace, 'project-a');
    const projectB = path.join(workspace, 'project-b');
    const templatesDir = path.join(workspace, 'templates');

    await fs.mkdir(path.join(projectA, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectA, 'package.json'), JSON.stringify({ name: 'alpha' }));
    await fs.writeFile(path.join(projectA, 'src', 'index.ts'), 'console.log("A");');

    await fs.mkdir(path.join(projectB, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectB, 'package.json'), JSON.stringify({ name: 'beta' }));
    await fs.writeFile(path.join(projectB, 'src', 'index.ts'), 'console.log("B");');

    await templateGenerator.generate({
      projectPath: projectA,
      outputPath: path.join(templatesDir, 'alpha'),
      templateId: 'alpha-template',
      templateName: 'Alpha Template',
      category: 'marketing',
      complexity: 'light',
    });

    await templateGenerator.generate({
      projectPath: projectB,
      outputPath: path.join(templatesDir, 'suite'),
      templateId: 'suite-template',
      templateName: 'Suite Template',
      category: 'platform',
      complexity: 'very-high',
    });

    stdoutLines.length = 0;
    const exitCode = await runCli(
      ['node', 'cli', 'compare', 'alpha', 'suite', '--dir', templatesDir],
      streams
    );

    expect(exitCode).toBe(0);
    const output = stdoutLines.join('\n');
    expect(output).toContain('Template A: Alpha Template');
    expect(output).toContain('Template B: Suite Template');
    expect(output).toContain('Phase Weights');
  });

  it('recommends templates based on inputs', async () => {
    const workspace = await createTempDir('sdad-cli-recommend-');
    const projectA = path.join(workspace, 'project-a');
    const projectB = path.join(workspace, 'project-b');
    const templatesDir = path.join(workspace, 'templates');

    await fs.mkdir(path.join(projectA, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectA, 'package.json'), JSON.stringify({ name: 'alpha' }));
    await fs.writeFile(path.join(projectA, 'src', 'index.ts'), 'console.log("A");');

    await fs.mkdir(path.join(projectB, 'src'), { recursive: true });
    await fs.writeFile(path.join(projectB, 'package.json'), JSON.stringify({ name: 'suite' }));
    await fs.writeFile(path.join(projectB, 'src', 'index.ts'), 'console.log("B");');

    await templateGenerator.generate({
      projectPath: projectA,
      outputPath: path.join(templatesDir, 'alpha'),
      templateId: 'alpha-template',
      templateName: 'Alpha Template',
      category: 'marketing',
      complexity: 'light',
      tags: ['marketing', 'web'],
    });

    await templateGenerator.generate({
      projectPath: projectB,
      outputPath: path.join(templatesDir, 'suite'),
      templateId: 'suite-template',
      templateName: 'Suite Template',
      category: 'platform',
      complexity: 'very-high',
      tags: ['platform', 'web', 'backend', 'mobile', 'desktop'],
    });

    stdoutLines.length = 0;
    const exitCode = await runCli(
      [
        'node',
        'cli',
        'recommend',
        '--dir',
        templatesDir,
        '--category',
        'platform',
        '--complexity',
        'very-high',
        '--timeline',
        'long',
        '--team',
        'large',
        '--surfaces',
        'web,backend,desktop,mobile',
      ],
      streams
    );

    expect(exitCode).toBe(0);
    const output = stdoutLines.join('\n');
    expect(output).toContain('1. Suite Template');
  });

  it('previews template metadata', async () => {
    const workspace = await createTempDir('sdad-cli-preview-');
    const project = path.join(workspace, 'project');
    const templatesDir = path.join(workspace, 'templates');

    await fs.mkdir(path.join(project, 'src'), { recursive: true });
    await fs.writeFile(
      path.join(project, 'package.json'),
      JSON.stringify({ name: 'preview-app', description: 'Preview app' })
    );
    await fs.writeFile(path.join(project, 'src', 'index.ts'), 'console.log("preview");');

    await templateGenerator.generate({
      projectPath: project,
      outputPath: path.join(templatesDir, 'preview'),
      templateId: 'preview-template',
      templateName: 'Preview Template',
      category: 'tooling',
      complexity: 'moderate',
      description: 'CLI preview test',
      tags: ['web'],
    });

    stdoutLines.length = 0;
    const exitCode = await runCli(
      ['node', 'cli', 'preview', 'preview', '--dir', templatesDir],
      streams
    );

    expect(exitCode).toBe(0);
    const output = stdoutLines.join('\n');
    expect(output).toContain('Preview Template (preview-template)');
    expect(output).toContain('Phase Weights');
    expect(output).toContain('Required Variables');
  });
});
