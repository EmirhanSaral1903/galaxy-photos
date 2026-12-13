// scripts/og-card.html sayfasının 1200×630 ekran görüntüsünü alıp public/og-image.jpg olarak kaydeder.
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { screenshot } from './headless.mjs'

screenshot(pathToFileURL(resolve('scripts/og-card.html')).href, resolve('public/og-image.jpg'), 1200, 630)
