import type { Actor, ScenarioContext, Session } from '@fixtures/index';

/**
 * The person driving the scenario: the persona of the session tag when there is one,
 * otherwise the actor a previous step registered or selected.
 */
export function currentActor(session: Session | undefined, ctx: ScenarioContext): Actor {
  return session?.actor ?? ctx.get('actor');
}
