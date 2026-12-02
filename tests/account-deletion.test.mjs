import assert from 'node:assert/strict';
import test from 'node:test';
import { assertAccountDeleted } from '../src/lib/accountDeletion.ts';

test('requires a successful status and an explicit deletion confirmation', async () => {
  await assert.doesNotReject(assertAccountDeleted(Response.json({ success: true })));
  await assert.rejects(
    assertAccountDeleted(Response.json({ error: 'Server unavailable' }, { status: 500 })),
    /Account deletion failed/,
  );
  await assert.rejects(
    assertAccountDeleted(Response.json({ success: false })),
    /Account deletion was not confirmed/,
  );
});
