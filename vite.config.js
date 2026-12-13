import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fetchCatalog, catalogIndex } from './scripts/catalog.js'

export default defineConfig({
  plugins: [vue(), {
    name: 'dev-catalog-index',
    configureServer(server) {
      server.middlewares.use('/catalog-index.json', async (req, res) => {
        try {
          const songs = await fetchCatalog()
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(catalogIndex(songs)))
        } catch (error) {
          server.config.logger.error(`Could not load catalog: ${error.message}`)
          res.statusCode = 503
          res.end('Catalog unavailable')
        }
      })
    },
  }],
})
