import {
  ComplexityLevel,
  HookContext,
  PhaseConfiguration,
  TemplateConfig,
  TemplateInfo,
  TemplateVariable,
} from './types';

export type ValidationLevel = 'error' | 'warning';

export interface TemplateValidationIssue {
  level: ValidationLevel;
  message: string;
  path?: string;
}

export interface TemplateValidationResult {
  valid: boolean;
  errors: TemplateValidationIssue[];
  warnings: TemplateValidationIssue[];
}

const allowedVariableTypes = new Set<TemplateVariable['type']>([
  'string',
  'choice',
  'boolean',
  'number',
]);

const allowedPhaseDepths = new Set<PhaseConfiguration['depth']>([
  'minimal',
  'light',
  'moderate',
  'rigorous',
]);

const complexityLevels: ComplexityLevel[] = ['light', 'moderate', 'high', 'very-high'];

/**
 * Validate template configuration and metadata definitions.
 */
export function validateTemplateDefinition(
  config: TemplateConfig,
  info: TemplateInfo
): TemplateValidationResult {
  const errors: TemplateValidationIssue[] = [];
  const warnings: TemplateValidationIssue[] = [];

  // ---------------------------------------------------------------------------
  // Template metadata
  // ---------------------------------------------------------------------------

  if (!config.template.id) {
    errors.push({ level: 'error', message: 'Template metadata is missing id', path: 'template.id' });
  }

  if (!config.template.name) {
    errors.push({
      level: 'error',
      message: 'Template metadata is missing name',
      path: 'template.name',
    });
  }

  if (!config.template.version) {
    errors.push({
      level: 'error',
      message: 'Template metadata is missing version',
      path: 'template.version',
    });
  }

  if (!info.id) {
    errors.push({ level: 'error', message: 'template-info.json is missing id', path: 'info.id' });
  }

  if (!info.name) {
    errors.push({
      level: 'error',
      message: 'template-info.json is missing name',
      path: 'info.name',
    });
  }

  if (!info.version) {
    errors.push({
      level: 'error',
      message: 'template-info.json is missing version',
      path: 'info.version',
    });
  }

  if (config.template.id && info.id && config.template.id !== info.id) {
    errors.push({
      level: 'error',
      message: `Config id (${config.template.id}) does not match info id (${info.id})`,
      path: 'template.id',
    });
  }

  if (
    config.template.version &&
    info.version &&
    config.template.version !== info.version
  ) {
    warnings.push({
      level: 'warning',
      message: `Config version (${config.template.version}) differs from info version (${info.version})`,
      path: 'template.version',
    });
  }

  if (!complexityLevels.includes(config.template.complexity)) {
    errors.push({
      level: 'error',
      message: `Invalid template complexity "${config.template.complexity}"`,
      path: 'template.complexity',
    });
  }

  // ---------------------------------------------------------------------------
  // Phase configuration
  // ---------------------------------------------------------------------------

  const requiredPhases: Array<keyof TemplateConfig['phases']> = [
    'analysis',
    'planning',
    'architecture',
    'specification',
    'implementation',
    'review',
  ];

  for (const phase of requiredPhases) {
    const phaseConfig = config.phases[phase];
    if (!phaseConfig) {
      errors.push({
        level: 'error',
        message: `Missing phase configuration for "${phase}"`,
        path: `phases.${phase}`,
      });
      continue;
    }

    if (!allowedPhaseDepths.has(phaseConfig.depth)) {
      errors.push({
        level: 'error',
        message: `Invalid depth "${phaseConfig.depth}" for phase "${phase}"`,
        path: `phases.${phase}.depth`,
      });
    }

    if (!phaseConfig.weight || !/^\d+%$/.test(phaseConfig.weight)) {
      errors.push({
        level: 'error',
        message: `Invalid weight "${phaseConfig.weight}" for phase "${phase}" (expected number%)`,
        path: `phases.${phase}.weight`,
      });
    }

    if (!Array.isArray(phaseConfig.focus)) {
      errors.push({
        level: 'error',
        message: `Phase "${phase}" focus must be an array`,
        path: `phases.${phase}.focus`,
      });
    }

    if (!Array.isArray(phaseConfig.deliverables)) {
      errors.push({
        level: 'error',
        message: `Phase "${phase}" deliverables must be an array`,
        path: `phases.${phase}.deliverables`,
      });
    }
  }

  // Check weight balance: warn if not close to 100%
  const totalWeight = requiredPhases.reduce((acc, phase) => {
    const value = config.phases[phase]?.weight;
    if (!value) return acc;
    const numeric = parseInt(value.replace('%', ''), 10);
    return acc + (Number.isNaN(numeric) ? 0 : numeric);
  }, 0);

  if (totalWeight !== 100) {
    warnings.push({
      level: 'warning',
      message: `Phase weights sum to ${totalWeight}%. Expected 100%.`,
      path: 'phases',
    });
  }

  // ---------------------------------------------------------------------------
  // Variables
  // ---------------------------------------------------------------------------

  const variableNames = new Set<string>();
  for (const [index, variable] of config.variables.entries()) {
    if (!variable.name) {
      errors.push({
        level: 'error',
        message: `Variable is missing name at index ${index}`,
        path: `variables[${index}].name`,
      });
      continue;
    }

    if (variableNames.has(variable.name)) {
      errors.push({
        level: 'error',
        message: `Duplicate variable name "${variable.name}"`,
        path: `variables[${index}].name`,
      });
    }
    variableNames.add(variable.name);

    if (!allowedVariableTypes.has(variable.type)) {
      errors.push({
        level: 'error',
        message: `Invalid variable type "${variable.type}" for "${variable.name}"`,
        path: `variables[${index}].type`,
      });
    }

    if (variable.required !== true && variable.required !== false) {
      warnings.push({
        level: 'warning',
        message: `Variable "${variable.name}" missing explicit required flag`,
        path: `variables[${index}].required`,
      });
    }

    if (variable.type === 'choice' && (!Array.isArray(variable.options) || variable.options.length === 0)) {
      errors.push({
        level: 'error',
        message: `Choice variable "${variable.name}" must declare options`,
        path: `variables[${index}].options`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Convenience helper to validate context objects.
 */
export function validateTemplateContext(context: HookContext): TemplateValidationResult {
  return validateTemplateDefinition(context.config, context.info);
}
