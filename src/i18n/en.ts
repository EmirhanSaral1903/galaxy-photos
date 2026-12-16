import type { ErrorInfo } from '../lib/errors'
import type { Messages } from './tr'

const http = (e: ErrorInfo) => (e.status ? ` (HTTP ${e.status})` : '')

export const en: Messages = {
  locale: 'en-US',
  appName: 'Space Gallery',
  tagline: 'NASA and space telescope photos',
  languageLabel: 'Language',
  loading: 'Loading',
  retry: 'Try again',
  close: 'Close',

  hero: {
    featured: 'Featured image',
    today: (date) => `Picture of the day · ${date}`,
    loadingDate: (date) => `Loading ${date}…`,
    failedDate: (date) => `${date} · photo unavailable`,
    ofDate: (date) => `Picture of ${date}`,
    openVideo: 'Open video',
    viewLarge: 'View large',
    dateLabel: 'What was in space on your birthday?',
    show: 'Show',
    random: '🎲 Random day',
    backToToday: 'Back to today',
    archiveNote: 'The APOD archive has a photo for every day since June 16, 1995.',
  },

  search: {
    archive: 'Archive',
    inputLabel: 'Search images',
    placeholder: 'Search: andromeda, saturn, pillars of creation…',
    submit: 'Search',
    filters: 'Telescope filters',
    favorites: '★ Favorites',
    compare: '⇆ Webb vs Hubble',
    hint: 'Tip: searches run in the archive selected on the left.',
  },

  results: {
    count: (n) => `${n} images found`,
    empty: 'No results. Try a different word or another archive.',
    noFavorites: 'No favorites yet. Add one with the ★ on any image.',
    slow: 'The archive is responding slowly, still waiting… (ESA archives can take 20–30 seconds)',
    sharedFailed: (reason) => `Couldn't open the shared image: ${reason}`,
  },

  card: {
    addFavorite: 'Add to favorites',
    removeFavorite: 'Remove from favorites',
  },

  lightbox: {
    prev: 'Previous image',
    next: 'Next image',
    date: 'Date',
    credit: 'Credit',
    license: 'License',
    resolution: 'Resolution',
    openOriginal: 'Open full size',
    openVideo: 'Open video',
    bigFile: '(large file)',
    favorited: '★ Favorited',
    addFavorite: '☆ Add to favorites',
    copyLink: '🔗 Copy link',
    copied: '✓ Copied',
    copyPrompt: 'Copy the link:',
    loadingDescription: 'Loading description…',
    deepZoom: '🔍 Deep zoom',
  },

  // Açıklamalar zaten İngilizce; İngilizce arayüzde çeviri düğmesi gösterilmiyor.
  translate: {
    translate: 'Translate to Turkish',
    translating: 'Translating…',
    showOriginal: 'Show original (EN)',
    showTranslation: 'Show Turkish translation',
    machine: 'Machine translation',
  },

  zoom: {
    label: (title) => `${title} — zoom`,
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fit: 'Fit',
    close: 'Close (Esc)',
    hint: 'Scroll or pinch to zoom, drag to pan.',
    failed: "The image couldn't be opened for zooming.",
  },

  sky: {
    open: '🔭 Where is it in the sky?',
    label: (title) => `${title} — location in the sky`,
    title: 'Location in the sky',
    fieldOfView: 'field of view',
    note: 'Background: ground-based DSS survey. The yellow frame is the area covered by the photo.',
    showPhoto: 'Show photo',
    hidePhoto: 'Hide photo',
    recenter: 'Recenter',
    failed: "The sky map couldn't be loaded.",
  },

  compare: {
    hint: 'Drag the line: **Hubble** (visible light) on the left, **Webb** (infrared) on the right.',
    images: 'Images:',
    and: 'and',
    listLabel: 'Comparison pairs',
    slider: (before, after) => `Slide between ${before} and ${after}`,
  },

  offline: {
    title: "You're offline.",
    body: 'Your favorites and images you have already viewed are available; new searches need a connection.',
    goFavorites: '★ Go to favorites',
  },

  update: {
    available: 'A new version of the site is ready.',
    offlineReady: 'The site now works offline too.',
    reload: 'Reload',
  },

  footer: {
    images: 'Images:',
    and: 'and',
    esaImages: 'ESA images',
    translations: 'Translations are machine translations by MyMemory.',
    disclaimer: 'This site is not affiliated with NASA or ESA.',
  },

  error: (e) => {
    switch (e.code) {
      case 'search':
        return `${e.source ? `${e.source} search` : 'Search'} failed${http(e)}`
      case 'details':
        return `Couldn't load details${http(e)}`
      case 'notFound':
        return 'Image not found'
      case 'fetchItem':
        return `Couldn't load the image${http(e)}`
      case 'apodRateLimit':
        return 'NASA APOD rate limit reached (free DEMO_KEY hourly limit). Try again a bit later.'
      case 'apodNoImage':
        return 'No APOD photo was found for this date.'
      case 'apod':
        return `Couldn't load APOD${http(e)}`
      case 'translateQuota':
        return 'The free daily translation quota is used up. Try again tomorrow.'
      case 'translateDown':
        return 'The translation service is not responding right now.'
      case 'network':
        return "Couldn't connect. Check your internet connection and try again."
    }
  },
}
