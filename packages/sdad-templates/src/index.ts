/**
 * SDAD Templates - Template System with Hooks
 *
 * @packageDocumentation
 */

// Export types
export * from './types';

// Export hooks
export * from './hooks';

// Export hook executor
export * from './hook-executor';

// Export simplified API for solo developers
export * from './simple-api';

// Re-export commonly used items
export { HookType } from './types';
export { defaultHooks } from './hooks';
export { HookExecutor, hookExecutor, executeAllHooks, executeSingleHook } from './hook-executor';
export {
  validateTemplateDefinition,
  validateTemplateContext,
  TemplateValidationIssue,
  TemplateValidationResult,
} from './template-validator';
export { TemplateGenerator, templateGenerator, GenerateTemplateOptions, GeneratedTemplateResult } from './template-generator';
export { default as runCli } from './cli';
