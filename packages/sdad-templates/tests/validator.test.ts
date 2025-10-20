import { describe, it, expect } from 'vitest';

import {
  validateTemplateDefinition,
  TemplateValidationResult,
} from '../src/template-validator';

import type { TemplateConfig, TemplateInfo } from '../src/types';

const makeConfig = (): TemplateConfig => ({
  template: {
    id: 'example',
    name: 'Example Template',
    version: '1.0.0',
    sdad_version: '1.0',
    category: 'example',
    complexity: 'moderate',
    estimated_duration: '1-2 weeks',
    team_size: 2,
  },
  phases: {
    analysis: {
      depth: 'light',
      weight: '15%',
      focus: ['focus'],
      deliverables: ['deliverable'],
    },
    planning: {
      depth: 'light',
      weight: '15%',
      focus: ['focus'],
      deliverables: ['deliverable'],
    },
    architecture: {
      depth: 'moderate',
      weight: '20%',
      focus: ['focus'],
      deliverables: ['deliverable'],
    },
    specification: {
      depth: 'moderate',
      weight: '15%',
      focus: ['focus'],
      deliverables: ['deliverable'],
    },
    implementation: {
      depth: 'rigorous',
      weight: '25%',
      focus: ['focus'],
      deliverables: ['deliverable'],
    },
    review: {
      depth: 'light',
      weight: '10%',
      focus: ['focus'],
      deliverables: ['deliverable'],
    },
  },
  variables: [
    {
      name: 'PROJECT_NAME',
      type: 'string',
      required: true,
      description: 'Project name',
    },
    {
      name: 'FRAMEWORK',
      type: 'choice',
      required: true,
      description: 'Frontend framework',
      options: ['Next.js', 'Astro'],
    },
  ],
  files: [],
  quality_gates: {},
});

const makeInfo = (): TemplateInfo => ({
  id: 'example',
  name: 'Example Template',
  description: 'Example description',
  version: '1.0.0',
  author: 'Test Author',
  category: 'example',
  tags: ['tag'],
  complexity: 'moderate',
  estimatedDuration: '1-2 weeks',
  teamSize: '2',
  stars: 4,
  features: ['feature'],
  techStack: { frontend: ['Next.js'] },
  useCases: ['example'],
  prerequisites: [],
  learningCurve: 'medium',
  maintenanceLevel: 'medium',
  scalability: 'high',
  documentation: 'good',
});

describe('template validator', () => {
  it('validates correct template definitions', () => {
    const config = makeConfig();
    const info = makeInfo();

    const result = validateTemplateDefinition(config, info);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some(w => w.message.includes('Phase weights'))).toBe(false);
  });

  it('detects metadata mismatches', () => {
    const config = makeConfig();
    const info = { ...makeInfo(), id: 'different' };

    const result = validateTemplateDefinition(config, info);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('does not match'))).toBe(true);
  });

  it('detects invalid variables', () => {
    const config = makeConfig();
    config.variables.push({
      name: 'FRAMEWORK', // duplicate
      type: 'choice',
      required: true,
      description: 'Duplicate',
      options: ['A'],
    });

    const info = makeInfo();

    const result: TemplateValidationResult = validateTemplateDefinition(config, info);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('Duplicate variable'))).toBe(true);
  });

  it('emits warning when weights do not sum to 100%', () => {
    const config = makeConfig();
    config.phases.implementation.weight = '10%';
    const info = makeInfo();

    const result = validateTemplateDefinition(config, info);
    expect(result.valid).toBe(true);
    expect(result.warnings.some(w => w.message.includes('sum to'))).toBe(true);
  });
});
