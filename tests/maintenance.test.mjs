import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../src/app/api/dev/reseed/route.ts';

test('retired maintenance route is inert without a database connection', async () => {
  const response = await GET();
  assert.equal(response.status, 410);
  assert.equal(await response.text(), '');
});
