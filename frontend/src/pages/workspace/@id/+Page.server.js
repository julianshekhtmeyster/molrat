import { defineConfig } from 'vike/config'

export default defineConfig({
  ssr: true,
  passToClient: ['routeParams', 'urlPathname'],
  async onBeforeRender(pageContext) {
    const urlParts = pageContext.urlPathname.split('/');
    const id = urlParts[urlParts.indexOf('workspace') + 1] || null;
    return {
      pageContext: {
        routeParams: { id }
      }
    };
  }
})
