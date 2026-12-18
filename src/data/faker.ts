import { en, Faker } from '@faker-js/faker';
import { config } from '@config/env';

/**
 * Project-wide faker instance. Set `FAKER_SEED` to reproduce the data of a failed run;
 * values that must be unique (emails) get an extra random suffix regardless of the seed.
 */
export const faker = new Faker({ locale: [en] });

if (config.fakerSeed !== undefined) {
  faker.seed(config.fakerSeed);
}
