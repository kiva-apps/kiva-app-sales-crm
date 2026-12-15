import { StrictMode } from 'react'

import ReactDOM from 'react-dom/client'
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter
} from '@tanstack/react-router'
import { KivaAuthProvider } from '@kivacore/signin'
import { KivaDevtools } from '@kivacore/devtools'
import { I18nextProvider } from 'react-i18next'
import { ThemeProvider } from '@kivacore/theme-provider'

import * as TanStackQueryProvider from './integrations/tanstack-query/root-provider.tsx'
import i18n from './i18n'
import { I18nDirectionProvider } from './components/ui/i18n-direction-provider'
import { GlobalDialogProvider } from './components/docyrus/awesome-dialog'
import { KivaDevtoolsClientRegistration } from './components/devtools/kiva-devtools-client-registration'

import './styles.css'
import reportWebVitals from './reportWebVitals.ts'

import App from './App.tsx'
import { Dashboard } from './routes/dashboard.tsx'
import { Deals } from './routes/deals.tsx'
import { DealDetail } from './routes/deal-detail.tsx'
import { Leads } from './routes/leads.tsx'
import { LeadDetail } from './routes/lead-detail.tsx'
import { Companies } from './routes/companies.tsx'
import { CompanyDetail } from './routes/company-detail.tsx'
import { Tasks } from './routes/tasks.tsx'
import { CalendarPage } from './routes/calendar.tsx'
import { Products } from './routes/products.tsx'
import { SalesOrders } from './routes/sales-orders.tsx'
import { SalesOrderDetail } from './routes/sales-order-detail.tsx'
import { QuoteCreatePage } from './routes/quote-create.tsx'
import { QuoteDetail } from './routes/quote-detail.tsx'
import { QuoteBuild } from './routes/quote-build.tsx'
import { Contacts } from './routes/contacts.tsx'
import { ContactDetail } from './routes/contact-detail.tsx'
import { Activities } from './routes/activities.tsx'
import { AppConfigPage } from './routes/app-config.tsx'
import { CallsPage } from './routes/calls.tsx'
import { FieldSalesPlansPage } from './routes/field-sales-plans.tsx'
import { FieldSalesApprovalsPage } from './routes/field-sales-approvals.tsx'
import { FieldSalesCalendarPage } from './routes/field-sales-calendar.tsx'
import { ModuleGuard } from './components/shared/module-guard.tsx'

const rootRoute = createRootRoute({
  component: App
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  staticData: { titleKey: 'nav.dashboard' },
  component: Dashboard
})

const dealsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/deals',
  staticData: { titleKey: 'deals.title' },
  component: Deals
})

const dealDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/deals/$dealId',
  staticData: { titleKey: 'deals.dealDetails' },
  component: DealDetail,
  validateSearch: (search: Record<string, unknown>) => ({
    tab: (search.tab as string) || 'overview'
  })
})

const leadsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/leads',
  staticData: { titleKey: 'leads.title' },
  component: Leads
})

const leadDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/leads/$leadId',
  staticData: { titleKey: 'leads.leadDetails' },
  component: LeadDetail,
  validateSearch: (search: Record<string, unknown>) => ({
    tab: (search.tab as string) || 'overview'
  })
})

const companiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/companies',
  staticData: { titleKey: 'companies.title' },
  component: Companies
})

const companyDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/companies/$companyId',
  staticData: { titleKey: 'companies.companyOverview' },
  component: CompanyDetail,
  validateSearch: (search: Record<string, unknown>) => ({
    tab: (search.tab as string) || 'overview'
  })
})

const contactsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contacts',
  staticData: { titleKey: 'contacts.title' },
  component: Contacts
})

const contactDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contacts/$contactId',
  staticData: { titleKey: 'contacts.contactDetails' },
  component: ContactDetail,
  validateSearch: (search: Record<string, unknown>) => ({
    tab: (search.tab as string) || 'overview'
  })
})

const tasksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tasks',
  staticData: { titleKey: 'tasks.title' },
  component: Tasks
})

const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/calendar',
  staticData: { titleKey: 'calendar.title' },
  component: CalendarPage
})

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  staticData: { titleKey: 'products.title' },
  component: Products
})

const salesOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales-orders',
  staticData: { titleKey: 'quotes.title' },
  component: SalesOrders
})

const salesOrderDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales-orders/$orderId',
  staticData: { titleKey: 'webmcp.routes.salesOrderDetail' },
  component: SalesOrderDetail
})

const quoteNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quotes/new',
  staticData: { titleKey: 'quotes.newQuote' },
  component: QuoteCreatePage,
  validateSearch: (
    search: Record<string, unknown>
  ): {
    organization?: string;
    organizationName?: string;
    deal?: string;
  } => ({
    organization: (search.organization as string) || undefined,
    organizationName: (search.organizationName as string) || undefined,
    deal: (search.deal as string) || undefined
  })
})

const quoteEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quotes/$quoteId',
  staticData: { titleKey: 'webmcp.routes.quoteDetail' },
  component: QuoteDetail
})

const quoteBuildRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quotes/$quoteId/build',
  staticData: { titleKey: 'webmcp.routes.quoteBuild' },
  component: QuoteBuild
})

const activitiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/activities',
  staticData: { titleKey: 'activities.title' },
  component: Activities
})

const appConfigRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/app-config',
  staticData: { titleKey: 'appConfig.navTitle' },
  component: AppConfigPage
})

const callsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/calls',
  staticData: { titleKey: 'webphone.calls.navTitle' },
  component: () => (
    <ModuleGuard module="webphone">
      <CallsPage />
    </ModuleGuard>
  )
})

const fieldSalesPlansRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/field-sales/plans',
  staticData: { titleKey: 'fieldSales.plans.title' },
  component: () => (
    <ModuleGuard module="fieldSales">
      <FieldSalesPlansPage />
    </ModuleGuard>
  )
})

const fieldSalesApprovalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/field-sales/approvals',
  staticData: { titleKey: 'fieldSales.approvals.title' },
  component: () => (
    <ModuleGuard module="fieldSales">
      <FieldSalesApprovalsPage />
    </ModuleGuard>
  )
})

const fieldSalesCalendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/field-sales/calendar',
  staticData: { titleKey: 'fieldSales.calendar.title' },
  component: () => (
    <ModuleGuard module="fieldSales">
      <FieldSalesCalendarPage />
    </ModuleGuard>
  )
})

const oauthRedirectPath = resolveOauthRedirectPath()

const authCallbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: oauthRedirectPath,
  component: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-pulse">Completing sign in...</div>
      </div>
    </div>
  )
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  dealsRoute,
  dealDetailRoute,
  leadsRoute,
  leadDetailRoute,
  companiesRoute,
  companyDetailRoute,
  contactsRoute,
  contactDetailRoute,
  tasksRoute,
  calendarRoute,
  productsRoute,
  salesOrdersRoute,
  salesOrderDetailRoute,
  quoteNewRoute,
  quoteEditRoute,
  quoteBuildRoute,
  activitiesRoute,
  appConfigRoute,
  callsRoute,
  fieldSalesPlansRoute,
  fieldSalesApprovalsRoute,
  fieldSalesCalendarRoute,
  authCallbackRoute
])

const router = createRouter({
  routeTree,
  context: {
    ...TanStackQueryProvider.getContext()
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }

  interface StaticDataRouteOption {
    /** i18n key of the route title; marks the route as addressable for WebMCP. */
    titleKey?: string;
  }
}

/*
 * Safety net for a Radix footgun: modal menus/dialogs set
 * `pointer-events: none` on <body> while open. If a menu item triggers route
 * navigation, the menu unmounts before Radix restores the style and the whole
 * app becomes unclickable until a reload. The primary fixes pass
 * `modal={false}` on menus that navigate; this guard catches any remaining
 * case by clearing a stale lock after navigation settles, but only when no
 * modal content is actually open.
 */
router.subscribe('onResolved', () => {
  window.setTimeout(() => {
    const { body } = document

    if (body.style.pointerEvents !== 'none') return

    const hasOpenModal = document.querySelector(
      '[data-state="open"][role="dialog"], [data-state="open"][role="menu"], [data-state="open"][role="alertdialog"], [data-state="open"][data-slot*="content"]'
    )

    if (!hasOpenModal) {
      body.style.pointerEvents = ''
    }
  }, 350)
})

const oauthScopes = (
  import.meta.env.VITE_OAUTH2_SCOPES || 'openid profile offline_access'
)
  .split(' ')
  .filter(Boolean)

function resolveOauthRedirectPath() {
  const redirectPath = (
    import.meta.env.VITE_OAUTH2_REDIRECT_PATH || '/auth/callback'
  ).trim()

  return redirectPath.startsWith('/') ? redirectPath : `/${redirectPath}`
}

function isEmbeddedInIframe() {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}

function resolveAllowedHostOrigins(): Array<string> {
  const origins = new Set<string>()

  const envOrigins = (import.meta.env.VITE_ALLOWED_HOST_ORIGINS || '')
    .split(',')
    .map((origin: string) => origin.trim())
    .filter(Boolean)

  for (const origin of envOrigins) {
    origins.add(origin)
  }

  const locationWithAncestors = window.location as Location &
    Record<string, unknown>
  const ancestorOrigins = locationWithAncestors.ancestorOrigins as
    | { length: number; [index: number]: string }
    | undefined

  if (ancestorOrigins && ancestorOrigins.length > 0) {
    const parentOrigin = ancestorOrigins[0]

    if (parentOrigin) {
      origins.add(parentOrigin)
    }
  }

  if (document.referrer) {
    try {
      origins.add(new URL(document.referrer).origin)
    } catch {
      // Ignore invalid referrer URLs.
    }
  }

  return Array.from(origins)
}

const allowedHostOrigins = resolveAllowedHostOrigins()
const oauthRedirectUri = `${window.location.origin}${oauthRedirectPath}`
const forceMode =
  isEmbeddedInIframe() &&
  new URLSearchParams(window.location.search).get('embedded') === 'true'
    ? 'iframe'
    : undefined

const rootElement = document.getElementById('app')

if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)

  root.render(
    <StrictMode>
      <ThemeProvider
        modeStorageKey="app-theme"
        colorThemeStorageKey="app-color-theme"
        defaultColorTheme="docyrus-default"
        disableTransitionOnChange>
        <KivaAuthProvider
          apiUrl={import.meta.env.VITE_API_BASE_URL}
          clientId={import.meta.env.VITE_OAUTH2_CLIENT_ID}
          redirectUri={oauthRedirectUri}
          scopes={oauthScopes}
          callbackPath={oauthRedirectPath}
          allowedHostOrigins={allowedHostOrigins.length > 0 ? allowedHostOrigins : undefined}
          forceMode={forceMode}
          syncRouteToHost>
          <TanStackQueryProvider.Provider>
            {/* @docyrus: [[architecture#Root Runtime Tooling]] */}
            <KivaDevtools
              queryClient={TanStackQueryProvider.queryClient}
              openApiSpecPath="/openapi.json">
              <KivaDevtoolsClientRegistration />
              <I18nextProvider i18n={i18n}>
                <I18nDirectionProvider>
                  <GlobalDialogProvider persist storageKey="sales-crm-dialogs">
                    <RouterProvider router={router} />
                  </GlobalDialogProvider>
                </I18nDirectionProvider>
              </I18nextProvider>
            </KivaDevtools>
          </TanStackQueryProvider.Provider>
        </KivaAuthProvider>
      </ThemeProvider>
    </StrictMode>
  )
}

/*
 * If you want to start measuring performance in your app, pass a function
 * to log results (for example: reportWebVitals(console.log))
 * or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
 */
reportWebVitals()
