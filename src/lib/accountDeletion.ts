// Only report deletion after the server explicitly confirms it.
export async function assertAccountDeleted(response: Response): Promise<void> {
  if (!response.ok) {
    throw new Error('Account deletion failed');
  }

  const body: unknown = await response.json();
  if (!body || typeof body !== 'object' || !('success' in body) || body.success !== true) {
    throw new Error('Account deletion was not confirmed');
  }
}
