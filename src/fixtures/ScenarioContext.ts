import type { z } from 'zod';
import type { ApiResponse } from '@api/ApiResponse';
import type { CustomerData } from '@data/factories/user.factory';

/** Values that steps hand over to later steps of the same scenario. */
export interface ScenarioValues {
  customer: CustomerData;
  accessToken: string;
  lastResponse: ApiResponse<z.ZodType>;
}

/**
 * Typed, per-scenario store replacing Cucumber's untyped `World`.
 * A fresh instance is created for every scenario, so nothing leaks between tests.
 */
export class ScenarioContext {
  private readonly values: Partial<ScenarioValues> = {};

  /** Stores a value for later steps. */
  set<K extends keyof ScenarioValues>(key: K, value: ScenarioValues[K]): void {
    this.values[key] = value;
  }

  /**
   * Reads a value stored by a previous step.
   * @throws when no previous step stored it — a scenario wiring error, not a product bug.
   */
  get<K extends keyof ScenarioValues>(key: K): ScenarioValues[K] {
    const value = this.values[key];
    if (value === undefined) {
      throw new Error(
        `Scenario context has no "${key}": a previous step must set it. Check the step order.`,
      );
    }
    return value;
  }
}
