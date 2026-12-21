import { defineConfig } from 'vite'
import { resolve } from 'path'
import fs from 'fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function brinewardStoryXmlPlugin() {
    const sourcePath = resolve(__dirname, 'public/story/brineward-script.xml')
    return {
        name: 'brineward-story-xml',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const urlPath = (req.url || '').split('?')[0]
                if (urlPath === '/brineward_again/story/brineward-script.xml') {
                    if (!fs.existsSync(sourcePath)) {
                        res.statusCode = 404
                        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
                        res.end('Missing public/story/brineward-script.xml')
                        return
                    }
                    res.statusCode = 200
                    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
                    res.setHeader('Cache-Control', 'no-store')
                    res.end(fs.readFileSync(sourcePath, 'utf-8'))
                    return
                }
                next()
            })
        },
        generateBundle() {
            if (fs.existsSync(sourcePath)) {
                this.emitFile({
                    type: 'asset',
                    fileName: 'brineward_again/story/brineward-script.xml',
                    source: fs.readFileSync(sourcePath, 'utf-8'),
                })
            }
        },
    }
}

export default defineConfig({
    base: './',
    plugins: [react(), tailwindcss(), brinewardStoryXmlPlugin()],
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                hello: resolve(__dirname, 'hello-world/index.html'),
                hacking: resolve(__dirname, 'hacking_wars/index.html'),
                war: resolve(__dirname, 'shelter_war/index.html'),
                sprite_forge: resolve(__dirname, 'sprite_forge/index.html'),
                mammoth_lake: resolve(__dirname, 'mammoth_lake/index.html'),
                brineward_again: resolve(__dirname, 'brineward_again/index.html'),
            },

        },
    },
    define: {
        '__APP_VERSION__': JSON.stringify(process.env.npm_package_version),
    },
})
