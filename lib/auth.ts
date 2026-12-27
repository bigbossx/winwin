import { currentSpace, AUTH_COOKIE, type SpaceKind } from './spaces'

export { AUTH_COOKIE }

// Authenticated iff the request carries a valid, in-config cookie for a space
// of this kind: a badminton login is no login for the poker API, and vice versa.
export async function isAuthenticated(kind: SpaceKind): Promise<boolean> {
  return (await currentSpace())?.kind === kind
}
