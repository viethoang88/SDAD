/**
 * Type definitions for SDAD Template System
 */

// ============================================================================
// Template Configuration Types
// ============================================================================

export type ComplexityLevel = 'light' | 'moderate' | 'high' | 'very-high';
export type PhaseDepth = 'minimal' | 'light' | 'moderate' | 'rigorous';
export type TestType = 'unit' | 'integration' | 'e2e' | 'performance' | 'security' | 'load-testing' |
                       'manual-testing' | 'device-testing' | 'platform-testing' | 'browser-testing' |
                       'hardware-in-the-loop' | 'stress-testing' | 'long-term-testing' | 'contract-testing' |
                       'visual-regression' | 'cross-browser' | 'widget-testing' | 'e2e-cli';

export interface TemplateMetadata {
  id: string;
  name: string;
  version: string;
  sdad_version: string;
  category: string;
  complexity: ComplexityLevel;
  estimated_duration: string;
  team_size: string | number;
}

export interface PhaseConfiguration {
  depth: PhaseDepth;
  weight: string; // e.g., "10%"
  focus: string[];
  deliverables: string[];
  estimated_duration?: string;
  testing?: TestingConfiguration;
}

export interface TestingConfiguration {
  coverage_target?: number | string;
  critical_paths_coverage?: number;
  manual_testing?: number;
  automated_testing?: number;
  types: TestType[];
  tools?: string[];
}

export interface TemplateVariable {
  name: string;
  type: 'string' | 'choice' | 'boolean' | 'number';
  required: boolean;
  description: string;
  options?: string[];
  default?: string | boolean | number;
  example?: string;
}

export interface TemplateFile {
  path: string;
  template: string;
}

export interface QualityGates {
  [phaseName: string]: string[];
}

export interface TechStack {
  [category: string]: {
    recommended: string | string[];
    alternatives?: string | string[];
  };
}

export interface HookDefinition {
  name: string;
  description?: string;
}

export interface TemplateConfig {
  template: TemplateMetadata;
  phases: {
    analysis: PhaseConfiguration;
    planning: PhaseConfiguration;
    architecture: PhaseConfiguration;
    specification: PhaseConfiguration;
    implementation: PhaseConfiguration;
    review: PhaseConfiguration;
  };
  variables: TemplateVariable[];
  files: TemplateFile[];
  quality_gates: QualityGates;
  tech_stack?: TechStack;
  hooks?: {
    pre_generate?: HookDefinition[];
    post_generate?: HookDefinition[];
    post_customize?: HookDefinition[];
  };
}

// ============================================================================
// Template Info Types (JSON metadata)
// ============================================================================

export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  category: string;
  tags: string[];
  complexity: ComplexityLevel;
  estimatedDuration: string;
  teamSize: string;
  stars: number;
  features: string[];
  techStack: Record<string, string[]>;
  useCases: string[];
  prerequisites: string[];
  learningCurve: 'low' | 'medium' | 'medium-high' | 'high' | 'very-high';
  maintenanceLevel: 'low' | 'medium' | 'medium-high' | 'high';
  scalability: 'low' | 'medium' | 'medium-high' | 'high' | 'very-high';
  documentation: 'minimal' | 'good' | 'comprehensive' | 'extensive';
}

// ============================================================================
// Template Loading Types
// ============================================================================

export interface Template {
  id: string;
  config: TemplateConfig;
  info: TemplateInfo;
  path: string;
}

export interface TemplateVariableValue {
  name: string;
  value: string | boolean | number;
}

// ============================================================================
// Hook Types
// ============================================================================

export enum HookType {
  PRE_GENERATE = 'pre_generate',
  POST_GENERATE = 'post_generate',
  POST_CUSTOMIZE = 'post_customize',
}

export interface HookContext {
  templateId: string;
  templatePath: string;
  projectName: string;
  projectPath: string;
  variables: Record<string, any>;
  flags: HookFlags;
  config: TemplateConfig;
  info: TemplateInfo;
}

export interface HookFlags {
  install?: boolean;
  build?: boolean;
  git?: boolean;
  skipHooks?: boolean;
  verbose?: boolean;
}

export interface HookResult {
  success: boolean;
  message?: string;
  error?: Error;
  warnings?: string[];
  data?: any;
}

export type HookFunction = (context: HookContext) => Promise<HookResult>;

export interface HookRegistry {
  [HookType.PRE_GENERATE]: HookFunction[];
  [HookType.POST_GENERATE]: HookFunction[];
  [HookType.POST_CUSTOMIZE]: HookFunction[];
}

// ============================================================================
// Generation Types
// ============================================================================

export interface GenerationOptions {
  templateId: string;
  projectName: string;
  projectPath?: string;
  variables?: Record<string, any>;
  flags?: HookFlags;
  customize?: boolean;
}

export interface GenerationResult {
  success: boolean;
  projectPath: string;
  filesCreated: string[];
  message?: string;
  error?: Error;
  warnings?: string[];
}

// ============================================================================
// CLI Types
// ============================================================================

export interface CLIOptions {
  template?: string;
  customize?: boolean;
  quick?: boolean;
  guided?: boolean;
  install?: boolean;
  build?: boolean;
  git?: boolean;
  skipHooks?: boolean;
  verbose?: boolean;
}

// ============================================================================
// Validation Types
// ============================================================================

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings?: string[];
}

// ============================================================================
// File System Types
// ============================================================================

export interface FileToGenerate {
  sourcePath: string;
  destPath: string;
  content?: string;
  template?: boolean;
}

export interface DirectoryStructure {
  path: string;
  files: FileToGenerate[];
  directories: string[];
}
