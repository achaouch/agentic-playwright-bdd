import { test as setup } from '@playwright/test';
import { config, type UserRole } from '@config/env';
import { ToolshopApi } from '@api/ToolshopApi';
import { authFile, saveStorageState, storageStateFor } from '@fixtures/auth/authState';

/** Shared, pre-seeded accounts whose sessions are prepared once per run. */
const SHARED_ROLES: readonly UserRole[] = ['customer', 'admin'];

for (const role of SHARED_ROLES) {
  setup(`authenticate shared "${role}" account through the API`, async ({ playwright }) => {
    const request = await playwright.request.newContext({ baseURL: config.apiUrl });
    try {
      const api = new ToolshopApi(request);
      const { access_token: token } = await (
        await api.users.login(config.credentials(role))
      ).data(200);
      await saveStorageState(authFile(role), storageStateFor(token));
    } finally {
      await request.dispose();
    }
  });
}
