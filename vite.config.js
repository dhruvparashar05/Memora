import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { GoogleGenerativeAI } from '@google/generative-ai'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env variables (including those without VITE_ prefix)
  const env = loadEnv(mode, process.cwd(), '')
  const geminiApiKey = env.GEMINI_API_KEY || ''

  return {
    plugins: [
      react(),
      {
        name: 'gemini-secure-proxy',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url && req.url.startsWith('/api/gemini')) {
              // Set headers
              res.setHeader('Content-Type', 'application/json')
              
              const url = new URL(req.url, 'http://localhost')
              const pathname = url.pathname

              if (pathname === '/api/gemini/config') {
                const isConfigured = !!geminiApiKey && geminiApiKey !== 'YOUR_GEMINI_API_KEY_HERE'
                res.end(JSON.stringify({ hasServerKey: isConfigured }))
                return
              }

              if (req.method === 'POST') {
                let body = ''
                req.on('data', chunk => {
                  body += chunk
                })

                req.on('end', async () => {
                  try {
                    const payload = JSON.parse(body)
                    const isConfigured = !!geminiApiKey && geminiApiKey !== 'YOUR_GEMINI_API_KEY_HERE'
                    
                    if (!isConfigured) {
                      res.statusCode = 500
                      res.end(JSON.stringify({ message: 'GEMINI_API_KEY is not configured on the server.' }))
                      return
                    }

                    const ai = new GoogleGenerativeAI(geminiApiKey)

                    if (pathname === '/api/gemini/generate') {
                      const { model, generationConfig, contents } = payload
                      const genModel = ai.getGenerativeModel({ model, generationConfig })
                      const result = await genModel.generateContent(contents)
                      const text = result.response.text()
                      res.end(JSON.stringify({ text }))
                    } else if (pathname === '/api/gemini/embed') {
                      const { model, content } = payload
                      const embedModel = ai.getGenerativeModel({ model })
                      const result = await embedModel.embedContent(content)
                      const values = result.embedding.values
                      res.end(JSON.stringify({ values }))
                    } else {
                      res.statusCode = 404
                      res.end(JSON.stringify({ message: 'Not Found' }))
                    }
                  } catch (err) {
                    res.statusCode = 500
                    res.end(JSON.stringify({ message: err.message || 'Error processing request' }))
                  }
                })
                return
              }
            }
            next()
          })
        }
      }
    ]
  }
})
