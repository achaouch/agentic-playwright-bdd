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

/**
 * Returns the token with a forged signature: same header and claims, so only a server
 * that actually verifies signatures can tell it apart. Used by negative API scenarios.
 * @throws when the token does not have the three JWT segments.
 */
export function withForgedSignature(token: string): string {
  const [header, payload, signature] = token.split('.');
  if (header === undefined || payload === undefined || !signature) {
    throw new Error('Malformed JWT: expected header.payload.signature');
  }
  // The first base64url character carries 6 significant bits: changing it always
  // changes the decoded signature (unlike the last one, which may only hold padding).
  const forgedFirst = signature.startsWith('A') ? 'B' : 'A';
  return `${header}.${payload}.${forgedFirst}${signature.slice(1)}`;
}
