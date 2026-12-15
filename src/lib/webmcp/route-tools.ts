import type { AnyRoute, AnyRouter } from '@tanstack/react-router'

import type { WebMcpToolDescriptor } from '@/types/webmcp'

/*
 * The three app-wide WebMCP tools every Kiva web app exposes
 * (kiva-web-app-webmcp-guide): list_routes, get_current_route and
 * navigate_to_route. Route metadata comes from the router itself: a route is
 * addressable when it declares `staticData.titleKey`, so the router stays the
 * only route catalog.
 *
 * @kiva: [[architecture#WebMCP Route Tools]]
 */

export const MAX_PATH_LENGTH = 2048

export type Translate = (key: string) => string

export interface WebMcpRouteSummary {
  path: string;
  title: string;
}

export interface WebMcpCurrentRoute {
  path: string;
  route: string | null;
  title: string | null;
}

export interface WebMcpToolError {
  code: 'INVALID_ARGUMENTS' | 'ROUTE_NOT_FOUND' | 'NAVIGATION_FAILED';
  error: string;
}

type PathValidation = { ok: true; path: string } | ({ ok: false } & WebMcpToolError)

const PLACEHOLDER_ORIGIN = 'https://app.invalid'

function getTitleKey(route: AnyRoute): string | undefined {
  return route.options.staticData?.titleKey
}

function isAddressable(route: AnyRoute): boolean {
  if (route.isRoot || !getTitleKey(route)) return false

  // Splat (catch-all) segments are `$` on their own.
  return !route.fullPath.split('/').includes('$')
}

function getAddressableRoutes(router: AnyRouter): Array<AnyRoute> {
  const routes = Object.values(router.routesById as Record<string, AnyRoute>)

  return routes.filter(isAddressable)
}

function findAddressableRoute(router: AnyRouter, pathname: string): AnyRoute | undefined {
  const { foundRoute } = router.getMatchedRoutes(pathname)

  return foundRoute && isAddressable(foundRoute) ? foundRoute : undefined
}

export function listRoutes(router: AnyRouter, translate: Translate): Array<WebMcpRouteSummary> {
  return getAddressableRoutes(router)
    .map(route => ({
      path: route.fullPath,
      title: translate(getTitleKey(route) as string)
    }))
    .sort((a, b) => a.path.localeCompare(b.path))
}

export function getCurrentRoute(router: AnyRouter, translate: Translate): WebMcpCurrentRoute {
  const { pathname } = router.state.location
  const route = findAddressableRoute(router, pathname)

  if (!route) return { path: pathname, route: null, title: null }

  return {
    path: pathname,
    route: route.fullPath,
    title: translate(getTitleKey(route) as string)
  }
}

export function validateNavigationPath(router: AnyRouter, input: unknown): PathValidation {
  const invalid = (error: string): PathValidation => ({
    ok: false,
    code: 'INVALID_ARGUMENTS',
    error
  })

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return invalid('Pass an object with a "path" string.')
  }

  const keys = Object.keys(input)

  if (keys.length !== 1 || keys[0] !== 'path') {
    return invalid('Pass only a "path" property.')
  }

  const { path } = input as { path: unknown }

  if (typeof path !== 'string' || path.length === 0 || path.length > MAX_PATH_LENGTH) {
    return invalid(`"path" must be a string of 1 to ${MAX_PATH_LENGTH} characters.`)
  }

  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    return invalid('Use a root-relative app pathname such as /deals.')
  }

  if (path.includes('?') || path.includes('#')) {
    return invalid('Pass only the pathname, without a query string or fragment.')
  }

  let normalized: URL

  try {
    normalized = new URL(path, PLACEHOLDER_ORIGIN)
  } catch {
    return invalid('Use a valid app pathname.')
  }

  if (normalized.origin !== PLACEHOLDER_ORIGIN || normalized.pathname !== path) {
    return invalid('Use a normalized app pathname without "." or ".." segments.')
  }

  if (path.split('/').some(segment => segment.startsWith('$'))) {
    return invalid(
      'Replace every route parameter such as $dealId with a record ID, for example /deals/123.'
    )
  }

  if (!findAddressableRoute(router, path)) {
    return {
      ok: false,
      code: 'ROUTE_NOT_FOUND',
      error: 'No app route matches this pathname. Call list_routes for the available routes.'
    }
  }

  return { ok: true, path }
}

export async function navigateToRoute(
  router: AnyRouter,
  input: unknown
): Promise<{ path: string } | WebMcpToolError> {
  const validation = validateNavigationPath(router, input)

  if (!validation.ok) {
    return { code: validation.code, error: validation.error }
  }

  try {
    // The app router applies its own guards and redirects.
    await router.navigate({ href: validation.path })
  } catch {
    return { code: 'NAVIGATION_FAILED', error: 'The app could not open this route.' }
  }

  return { path: router.state.location.pathname }
}

const EMPTY_INPUT_SCHEMA = {
  type: 'object',
  properties: {},
  additionalProperties: false
}

export function createRouteTools(
  router: AnyRouter,
  translate: Translate
): Array<WebMcpToolDescriptor> {
  return [
    {
      name: 'list_routes',
      title: translate('webmcp.tools.listRoutes'),
      description:
        'Lists the addressable routes of this Sales CRM app with their localized titles. Detail routes are templates such as /deals/$dealId. Read-only.',
      inputSchema: EMPTY_INPUT_SCHEMA,
      annotations: { readOnlyHint: true },
      execute: () => Promise.resolve({ routes: listRoutes(router, translate) })
    },
    {
      name: 'get_current_route',
      title: translate('webmcp.tools.getCurrentRoute'),
      description:
        'Returns the pathname currently open in this Sales CRM tab, the matched route template and its localized title. route is null when no app route matches. Read-only.',
      inputSchema: EMPTY_INPUT_SCHEMA,
      annotations: { readOnlyHint: true },
      execute: () => Promise.resolve(getCurrentRoute(router, translate))
    },
    {
      name: 'navigate_to_route',
      title: translate('webmcp.tools.navigateToRoute'),
      description:
        'Opens a route of this Sales CRM app in the current tab through the app router, so sign-in and module guards still apply. Pass a concrete pathname from list_routes with any record ID substituted, for example /deals/123. Only navigates; it changes no data.',
      inputSchema: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'Root-relative app pathname, without query string or fragment.',
            minLength: 1,
            maxLength: MAX_PATH_LENGTH,
            pattern: '^/'
          }
        },
        required: ['path'],
        additionalProperties: false
      },
      execute: input => navigateToRoute(router, input)
    }
  ]
}

/*
 * Parses a comma-separated list of trusted shell origins (for `exposedTo`).
 * Entries that are not exact HTTPS origins are dropped; plain HTTP is only
 * accepted for localhost during development.
 */
export function parseOriginList(value: string | undefined): Array<string> {
  if (!value) return []

  const origins = new Set<string>()

  for (const entry of value.split(',')) {
    const candidate = entry.trim()

    if (!candidate) continue

    try {
      const url = new URL(candidate)
      const isLocalHttp = url.protocol === 'http:' && url.hostname === 'localhost'

      if ((url.protocol === 'https:' || isLocalHttp) && url.origin === candidate) {
        origins.add(url.origin)
      }
    } catch {
      // Ignore entries that are not URLs.
    }
  }

  return Array.from(origins)
}
