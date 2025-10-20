/**
 * Hook Executor
 *
 * Manages execution of template hooks with error handling and logging
 */

import type {
  HookContext,
  HookResult,
  HookFunction,
  HookType,
} from './types';
import { defaultHooks } from './hooks';

// ============================================================================
// Types
// ============================================================================

interface ExecuteHooksOptions {
  type: HookType;
  context: HookContext;
  hooks?: HookFunction[];
  continueOnError?: boolean;
  verbose?: boolean;
}

interface ExecuteHooksResult {
  success: boolean;
  results: HookResult[];
  errors: Error[];
  warnings: string[];
}

// ============================================================================
// Hook Executor
// ============================================================================

export class HookExecutor {
  private verbose: boolean;

  constructor(verbose = false) {
    this.verbose = verbose;
  }

  /**
   * Execute a list of hooks sequentially
   */
  async executeHooks(options: ExecuteHooksOptions): Promise<ExecuteHooksResult> {
    const {
      type,
      context,
      hooks = this.getDefaultHooks(type),
      continueOnError = false,
    } = options;

    const results: HookResult[] = [];
    const errors: Error[] = [];
    const warnings: string[] = [];

    // Skip hooks if flag is set
    if (context.flags.skipHooks) {
      this.log('Hooks skipped (--skip-hooks flag)', options.verbose);
      return { success: true, results, errors, warnings };
    }

    this.log(`\nExecuting ${type} hooks...`, options.verbose);

    for (const hook of hooks) {
      const hookName = hook.name || 'anonymous';
      this.log(`  → Running: ${hookName}`, options.verbose);

      try {
        const result = await hook(context);
        results.push(result);

        if (result.success) {
          if (result.message) {
            this.log(`    ✓ ${result.message}`, options.verbose);
          }
          if (result.warnings) {
            warnings.push(...result.warnings);
            result.warnings.forEach(w => this.log(`    ⚠ ${w}`, options.verbose));
          }
        } else {
          const error = result.error || new Error(`Hook ${hookName} failed`);
          errors.push(error);
          this.log(`    ✗ ${error.message}`, true); // Always show errors

          if (!continueOnError) {
            // Stop execution on first error
            return {
              success: false,
              results,
              errors,
              warnings,
            };
          }
        }
      } catch (error: any) {
        const hookError = new Error(`Hook ${hookName} threw an exception: ${error.message}`);
        errors.push(hookError);
        this.log(`    ✗ ${hookError.message}`, true); // Always show errors

        if (!continueOnError) {
          return {
            success: false,
            results,
            errors,
            warnings,
          };
        }
      }
    }

    const success = errors.length === 0;
    this.log(
      success ? `✓ All ${type} hooks completed successfully` : `✗ ${type} hooks completed with errors`,
      options.verbose
    );

    return {
      success,
      results,
      errors,
      warnings,
    };
  }

  /**
   * Execute pre_generate hooks
   */
  async executePreGenerate(context: HookContext): Promise<ExecuteHooksResult> {
    return this.executeHooks({
      type: 'pre_generate' as HookType,
      context,
      continueOnError: false, // Stop on first error for pre-generate
      verbose: context.flags.verbose,
    });
  }

  /**
   * Execute post_generate hooks
   */
  async executePostGenerate(context: HookContext): Promise<ExecuteHooksResult> {
    return this.executeHooks({
      type: 'post_generate' as HookType,
      context,
      continueOnError: true, // Continue on error for post-generate
      verbose: context.flags.verbose,
    });
  }

  /**
   * Execute post_customize hooks
   */
  async executePostCustomize(context: HookContext): Promise<ExecuteHooksResult> {
    return this.executeHooks({
      type: 'post_customize' as HookType,
      context,
      continueOnError: true, // Continue on error for post-customize
      verbose: context.flags.verbose,
    });
  }

  /**
   * Get default hooks for a hook type
   */
  private getDefaultHooks(type: HookType): HookFunction[] {
    switch (type) {
      case 'pre_generate':
        return defaultHooks.pre_generate;
      case 'post_generate':
        return defaultHooks.post_generate;
      case 'post_customize':
        return defaultHooks.post_customize;
      default:
        return [];
    }
  }

  /**
   * Log message (if verbose)
   */
  private log(message: string, verbose?: boolean): void {
    if (verbose ?? this.verbose) {
      console.log(message);
    }
  }
}

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Execute all hooks in sequence (pre → post_generate → post_customize)
 */
export async function executeAllHooks(context: HookContext): Promise<{
  success: boolean;
  preGenerateResult?: ExecuteHooksResult;
  postGenerateResult?: ExecuteHooksResult;
  postCustomizeResult?: ExecuteHooksResult;
  error?: Error;
}> {
  const executor = new HookExecutor(context.flags.verbose);

  // Execute pre_generate hooks
  const preGenerateResult = await executor.executePreGenerate(context);
  if (!preGenerateResult.success) {
    return {
      success: false,
      preGenerateResult,
      error: preGenerateResult.errors[0] || new Error('Pre-generate hooks failed'),
    };
  }

  // TODO: Template generation would happen here

  // Execute post_generate hooks
  const postGenerateResult = await executor.executePostGenerate(context);

  // Execute post_customize hooks (if customization was requested)
  let postCustomizeResult: ExecuteHooksResult | undefined;
  if (context.flags.verbose) {
    postCustomizeResult = await executor.executePostCustomize(context);
  }

  const allSuccess =
    preGenerateResult.success &&
    postGenerateResult.success &&
    (!postCustomizeResult || postCustomizeResult.success);

  return {
    success: allSuccess,
    preGenerateResult,
    postGenerateResult,
    postCustomizeResult,
  };
}

/**
 * Execute a single hook with error handling
 */
export async function executeSingleHook(
  hook: HookFunction,
  context: HookContext
): Promise<HookResult> {
  try {
    return await hook(context);
  } catch (error: any) {
    return {
      success: false,
      error: new Error(`Hook execution failed: ${error.message}`),
    };
  }
}

// ============================================================================
// Export hook executor instance
// ============================================================================

export const hookExecutor = new HookExecutor();
