import { defineConfig } from 'vite'
import { resolve, extname } from 'path'
import fs from 'fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const GAME_DIRS = [
    'hello-world',
    'hacking_wars',
    'shelter_war',
    'sprite_forge',
    'mammoth_lake',
    'brineward_again',
]

const STATIC_ASSET_MIME = {
    '.xml': 'application/xml; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
}

function collectFilesRecursive(dir, basePrefix) {
    if (!fs.existsSync(dir)) return []
    const results = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = resolve(dir, entry.name)
        const relPath = basePrefix ? `${basePrefix}/${entry.name}` : entry.name
        if (entry.isDirectory()) {
            results.push(...collectFilesRecursive(fullPath, relPath))
        } else {
            results.push({ fullPath, relPath })
        }
    }
    return results
}

function krossGamesLayoutPlugin() {
    const staticCopies = [
        {
            srcDir: resolve(__dirname, 'games/brineward_again/story'),
            destPrefix: 'brineward_again/story',
        },
        {
            srcDir: resolve(__dirname, 'games/brineward_again/assets'),
            destPrefix: 'brineward_again/assets',
        },
        {
            srcDir: resolve(__dirname, 'games/shelter_war/assets'),
            destPrefix: 'shelter_war/assets',
        },
    ]

    return {
        name: 'kross-games-layout',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const rawUrl = req.url || ''
                const [urlPath, query] = rawUrl.split('?')

                // Serve Brineward live XML with Cache-Control: no-store
                if (urlPath === '/brineward_again/story/brineward-script.xml') {
                    const xmlPath = resolve(
                        __dirname,
                        'games/brineward_again/story/brineward-script.xml',
                    )
                    if (!fs.existsSync(xmlPath)) {
                        res.statusCode = 404
                        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
                        res.end('Missing games/brineward_again/story/brineward-script.xml')
                        return
                    }
                    res.statusCode = 200
                    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
                    res.setHeader('Cache-Control', 'no-store')
                    res.end(fs.readFileSync(xmlPath, 'utf-8'))
                    return
                }

                // Serve static runtime assets from games/<game>/assets/
                for (const { srcDir, destPrefix } of staticCopies) {
                    const prefix = `/${destPrefix}/`
                    if (urlPath.startsWith(prefix)) {
                        const relFile = urlPath.slice(prefix.length)
                        const fullPath = resolve(srcDir, relFile)
                        if (fullPath.startsWith(srcDir) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
                            const mime = STATIC_ASSET_MIME[extname(fullPath).toLowerCase()] || 'application/octet-stream'
                            res.statusCode = 200
                            res.setHeader('Content-Type', mime)
                            res.end(fs.readFileSync(fullPath))
                            return
                        }
                    }
                }

                // Rewrite /<game>/... requests to /games/<game>/... during dev
                for (const game of GAME_DIRS) {
                    if (urlPath === `/${game}` || urlPath === `/${game}/`) {
                        req.url = `/games/${game}/index.html${query ? `?${query}` : ''}`
                        break
                    }
                    if (urlPath.startsWith(`/${game}/`)) {
                        req.url = `/games${urlPath}${query ? `?${query}` : ''}`
                        break
                    }
                }

                next()
            })
        },
        generateBundle() {
            // Emit static runtime story XML and game artwork into dist/<game>/...
            for (const { srcDir, destPrefix } of staticCopies) {
                for (const file of collectFilesRecursive(srcDir, destPrefix)) {
                    this.emitFile({
                        type: 'asset',
                        fileName: file.relPath,
                        source: fs.readFileSync(file.fullPath),
                    })
                }
            }
        },
        writeBundle(outputOptions) {
            const outDir = outputOptions.dir
                ? resolve(outputOptions.dir)
                : resolve(__dirname, 'dist')
            const gamesOutDir = resolve(outDir, 'games')
            if (!fs.existsSync(gamesOutDir)) return

            for (const game of GAME_DIRS) {
                const srcHtml = resolve(gamesOutDir, game, 'index.html')
                if (!fs.existsSync(srcHtml)) continue
                const destDir = resolve(outDir, game)
                fs.mkdirSync(destDir, { recursive: true })
                const html = fs
                    .readFileSync(srcHtml, 'utf-8')
                    .replaceAll('../../assets/', '../assets/')
                fs.writeFileSync(resolve(destDir, 'index.html'), html, 'utf-8')
            }

            fs.rmSync(gamesOutDir, { recursive: true, force: true })
        },
    }
}

export default defineConfig({
    base: './',
    plugins: [react(), tailwindcss(), krossGamesLayoutPlugin()],
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                hello: resolve(__dirname, 'games/hello-world/index.html'),
                hacking: resolve(__dirname, 'games/hacking_wars/index.html'),
                war: resolve(__dirname, 'games/shelter_war/index.html'),
                sprite_forge: resolve(__dirname, 'games/sprite_forge/index.html'),
                mammoth_lake: resolve(__dirname, 'games/mammoth_lake/index.html'),
                brineward_again: resolve(__dirname, 'games/brineward_again/index.html'),
            },
        },
    },
    define: {
        '__APP_VERSION__': JSON.stringify(process.env.npm_package_version),
    },
})
