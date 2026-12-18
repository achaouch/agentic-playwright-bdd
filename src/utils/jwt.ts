/**
 * Reads the `exp` claim (seconds since epoch) of a JWT without verifying its signature.
 * Test code only needs to know when a token expires, never to trust its content.
 * @throws when the token is not a well-formed JWT carrying a numeric `exp` claim.
 */
export function jwtExpiry(token: string): number {
  const payload = token.split('.')[1];
  if (payload === undefined) throw new Error('Malformed JWT: missing payload segment');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as unknown;
  if (
    typeof claims !== 'object' ||
    claims === null ||
    !('exp' in claims) ||
    typeof claims.exp !== 'number'
  ) {
    throw new Error('Malformed JWT: no numeric "exp" claim');
  }
  return claims.exp;
}

/** Whether a JWT is still valid for at least `marginSeconds`. */
export function isJwtFresh(token: string, marginSeconds: number, now = Date.now()): boolean {
  return jwtExpiry(token) - now / 1000 > marginSeconds;
}
