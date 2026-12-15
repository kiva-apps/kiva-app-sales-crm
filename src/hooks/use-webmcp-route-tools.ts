import { useEffect } from 'react'

import { useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { createRouteTools, parseOriginList } from '@/lib/webmcp/route-tools'

/*
 * Trusted Kiva web shell origins allowed to discover these tools when the app
 * is embedded cross-origin. Unset for direct browser agents and Kiva Desktop.
 */
const shellOrigins = parseOriginList(import.meta.env.VITE_WEBMCP_SHELL_ORIGINS)

/**
 * Registers the app-wide WebMCP route tools (list_routes, get_current_route,
 * navigate_to_route) while the app root is mounted. No-op in browsers without
 * `document.modelContext`. Re-registers when the UI language changes so tool
 * titles stay localized.
 *
 * @kiva: [[architecture#WebMCP Route Tools]]
 */
export function useWebMcpRouteTools() {
  const router = useRouter()
  const { i18n } = useTranslation()
  const { language } = i18n

  useEffect(() => {
    const { modelContext } = document

    if (typeof modelContext?.registerTool !== 'function') return

    const controller = new AbortController()
    const translate = i18n.getFixedT(language)
    const options = {
      signal: controller.signal,
      ...(shellOrigins.length > 0 ? { exposedTo: shellOrigins } : {})
    }

    const registration = Promise.allSettled(
      createRouteTools(router, key => translate(key)).map(tool => modelContext.registerTool(tool, options))
    ).then((results) => {
      if (controller.signal.aborted) return

      for (const result of results) {
        if (result.status === 'rejected') {
          console.warn('[webmcp] Tool registration failed', result.reason)
        }
      }
    })

    modelContext.waitForToolsUntil?.(registration)

    return () => controller.abort()
  }, [router, i18n, language])
}
