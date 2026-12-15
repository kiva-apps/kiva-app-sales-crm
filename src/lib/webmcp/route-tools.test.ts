import { beforeEach, describe, expect, it } from 'vitest'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter
} from '@tanstack/react-router'

import {
  createRouteTools,
  getCurrentRoute,
  listRoutes,
  navigateToRoute,
  parseOriginList,
  validateNavigationPath
} from './route-tools'

const translate = (key: string) => `t:${key}`

function buildRouter(initialPath = '/') {
  const rootRoute = createRootRoute()
  const route = (path: string, titleKey?: string) => createRoute({
      getParentRoute: () => rootRoute,
      path,
      ...(titleKey ? { staticData: { titleKey } } : {})
    })

  const routeTree = rootRoute.addChildren([
    route('/', 'nav.dashboard'),
    route('/deals', 'deals.title'),
    route('/deals/$dealId', 'deals.dealDetails'),
    route('/quotes/new', 'quotes.newQuote'),
    route('/quotes/$quoteId', 'webmcp.routes.quoteDetail'),
    route('/auth/callback'),
    route('/files/$', 'files.title')
  ])

  return createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] })
  })
}

describe('WebMCP route tools', () => {
  let router: ReturnType<typeof buildRouter>

  beforeEach(async () => {
    router = buildRouter('/deals/42')
    await router.load()
  })

  it('lists titled routes, including detail templates, and skips untitled and catch-all routes', () => {
    expect(listRoutes(router, translate)).toEqual([
      { path: '/', title: 't:nav.dashboard' },
      { path: '/deals', title: 't:deals.title' },
      { path: '/deals/$dealId', title: 't:deals.dealDetails' },
      { path: '/quotes/$quoteId', title: 't:webmcp.routes.quoteDetail' },
      { path: '/quotes/new', title: 't:quotes.newQuote' }
    ])
  })

  it('reports the current pathname with its route template', () => {
    expect(getCurrentRoute(router, translate)).toEqual({
      path: '/deals/42',
      route: '/deals/$dealId',
      title: 't:deals.dealDetails'
    })
  })

  it('reports a null route for an unmatched or untitled location', async () => {
    await router.navigate({ href: '/auth/callback' })

    expect(getCurrentRoute(router, translate)).toEqual({
      path: '/auth/callback',
      route: null,
      title: null
    })
  })

  it('prefers a static route over a parameter route', () => {
    expect(validateNavigationPath(router, { path: '/quotes/new' })).toEqual({
      ok: true,
      path: '/quotes/new'
    })
  })

  it.each([
    ['external URL', 'https://example.com/deals'],
    ['protocol-relative URL', '//example.com/deals'],
    ['relative path', 'deals'],
    ['query string', '/deals?tab=notes'],
    ['fragment', '/deals#top'],
    ['dot segments', '/deals/../leads'],
    ['backslash', '/deals\\42'],
    ['unsubstituted parameter', '/deals/$dealId']
  ])('rejects a %s', (_, path) => {
    expect(validateNavigationPath(router, { path })).toMatchObject({
      ok: false,
      code: 'INVALID_ARGUMENTS'
    })
  })

  it.each([
[null],
['/deals'],
[{}],
[{ path: '/deals', extra: true }],
[{ path: 42 }]
])(
    'rejects malformed input %j',
    (input) => {
      expect(validateNavigationPath(router, input)).toMatchObject({
        ok: false,
        code: 'INVALID_ARGUMENTS'
      })
    }
  )

  it.each(['/unknown', '/auth/callback', '/files/report.pdf'])(
    'rejects %s, which matches no addressable route',
    (path) => {
      expect(validateNavigationPath(router, { path })).toMatchObject({
        ok: false,
        code: 'ROUTE_NOT_FOUND'
      })
    }
  )

  it('navigates through the router and returns the reached pathname', async () => {
    await expect(navigateToRoute(router, { path: '/deals' })).resolves.toEqual({ path: '/deals' })
    expect(router.state.location.pathname).toBe('/deals')
  })

  it('does not navigate when the input is rejected', async () => {
    await expect(
      navigateToRoute(router, { path: 'https://example.com' })
    ).resolves.toMatchObject({ code: 'INVALID_ARGUMENTS' })
    expect(router.state.location.pathname).toBe('/deals/42')
  })

  it('exposes the three stable tools with read-only hints on the first two', async () => {
    const tools = createRouteTools(router, translate)

    expect(tools.map(tool => [tool.name, tool.annotations?.readOnlyHint ?? false])).toEqual([['list_routes', true], ['get_current_route', true], ['navigate_to_route', false]])

    const {signal} = new AbortController()
    const current = await tools[1].execute({}, { signal })

    expect(current).toMatchObject({ route: '/deals/$dealId' })
  })
})

describe('parseOriginList', () => {
  it('keeps exact HTTPS origins and localhost HTTP, and drops everything else', () => {
    expect(
      parseOriginList(
        ' https://alpha.kiva.app , http://localhost:5173,http://evil.example,https://kiva.work/?canvas=1,not a url,https://alpha.kiva.app'
      )
    ).toEqual(['https://alpha.kiva.app', 'http://localhost:5173'])
  })

  it('returns an empty list when unset', () => {
    expect(parseOriginList(undefined)).toEqual([])
  })
})
