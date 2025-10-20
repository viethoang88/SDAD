import { describe, it, expect, afterEach } from 'vitest';
import * as fs from 'fs/promises';
import * as path from 'path';
import os from 'os';
import yaml from 'yaml';

import { templateGenerator } from '../src/template-generator';
import { validateTemplateDefinition } from '../src/template-validator';

const tempDirs: string[] = [];

async function createTempDir(prefix: string): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

describe('TemplateGenerator', () => {
  afterEach(async () => {
    while (tempDirs.length) {
      const dir = tempDirs.pop();
      if (dir) {
        await fs.rm(dir, { recursive: true, force: true });
      }
    }
  });

  it('creates template skeleton and metadata from project', async () => {
    const workspace = await createTempDir('sdad-generator-');
    const projectPath = path.join(workspace, 'project');
    const outputPath = path.join(workspace, 'template');

    await fs.mkdir(path.join(projectPath, 'src'), { recursive: true });
    await fs.writeFile(
      path.join(projectPath, 'package.json'),
      JSON.stringify(
        {
          name: 'sample-app',
          version: '0.2.0',
          description: 'Sample application',
          author: 'Tester',
          dependencies: {
            react: '^18.0.0',
          },
        },
        null,
        2
      ),
      'utf-8'
    );
    await fs.writeFile(path.join(projectPath, 'README.md'), '# Sample App\n');
    await fs.writeFile(path.join(projectPath, 'src', 'index.ts'), 'console.log("Hello");\n');

    const result = await templateGenerator.generate({
      projectPath,
      outputPath,
      templateId: 'sample-app-template',
      tags: ['generated'],
    });

    const configPath = path.join(outputPath, '.sdad', 'config.yaml');
    const infoPath = path.join(outputPath, '.sdad', 'template-info.json');

    const configYaml = await fs.readFile(configPath, 'utf-8');
    const infoJson = await fs.readFile(infoPath, 'utf-8');

    const config = yaml.parse(configYaml);
    const info = JSON.parse(infoJson);

    const validation = validateTemplateDefinition(config, info);
    expect(validation.valid).toBe(true);

    expect(result.config.template.id).toBe('sample-app-template');
    expect(result.info.author).toBe('Tester');
    expect(result.files.length).toBeGreaterThan(0);
    expect(result.files.some(file => file.template.endsWith('README.template.md'))).toBe(true);
    expect(result.files.some(file => file.template.endsWith('src/index.template.ts'))).toBe(true);

    await expect(fs.stat(path.join(outputPath, 'README.template.md'))).resolves.toBeTruthy();
    await expect(fs.stat(path.join(outputPath, 'src', 'index.template.ts'))).resolves.toBeTruthy();
  });

  it('honors exclude patterns when copying files', async () => {
    const workspace = await createTempDir('sdad-generator-exclude-');
    const projectPath = path.join(workspace, 'project');
    const outputPath = path.join(workspace, 'template');

    await fs.mkdir(path.join(projectPath, 'logs'), { recursive: true });
    await fs.writeFile(path.join(projectPath, 'package.json'), JSON.stringify({ name: 'loggy' }, null, 2));
    await fs.writeFile(path.join(projectPath, 'README.md'), '# Loggy');
    await fs.writeFile(path.join(projectPath, 'logs', 'debug.log'), 'ignore');

    const result = await templateGenerator.generate({
      projectPath,
      outputPath,
      templateId: 'loggy',
      excludePatterns: ['^logs/'],
    });

    expect(result.files.some(file => file.template.includes('logs'))).toBe(false);
    await expect(fs.stat(path.join(outputPath, 'logs', 'debug.log'))).rejects.toThrow();
  });
});
