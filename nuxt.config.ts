// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '@nuxt/image', '@nuxtjs/plausible', '@nuxt/eslint'],

  plugins: ['~/plugins/og-meta.js'],
  devtools: { enabled: false },

  app: {
    head: {
      title: 'Tom van As - Kunstgalerie',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Ontdek de schilderijen van kunstenaar Tom van As. Bekijk zijn collectie en vind uw favoriete kunstwerk.',
        },

        // Open Graph / Facebook
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://tomvanas-kunst.nl/' },
        { property: 'og:title', content: 'Tom van As - Kunstgalerie' },
        {
          property: 'og:description',
          content:
            'Ontdek de schilderijen van kunstenaar Tom van As. Bekijk zijn collectie en vind uw favoriete kunstwerk.',
        },
        {
          property: 'og:image',
          content: 'https://tomvanas-kunst.nl/images/og-image.jpg',
        },

        // Twitter
        { property: 'twitter:card', content: 'summary_large_image' },
        { property: 'twitter:url', content: 'https://tomvanas-kunst.nl' },
        { property: 'twitter:title', content: 'Tom van As - Kunstgalerie' },
        {
          property: 'twitter:description',
          content:
            'Ontdek de schilderijen van kunstenaar Tom van As. Bekijk zijn collectie en vind uw favoriete kunstwerk.',
        },
        {
          property: 'twitter:image',
          content: 'https://tomvanas-kunst.nl/images/og-image.jpg',
        },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },
  css: ['~/assets/css/tailwind.css'],

  runtimeConfig: {
    // Server-side variables
    adminPassword: process.env.ADMIN_PASSWORD || '', // Without a password nobody can sign in

    // Database configuration
    dbPath: process.env.DB_PATH || './data/database.sqlite',

    // Imagor configuration
    imagorBaseUrl: process.env.IMAGOR_BASE_URL || 'https://afbeeldingen.tomvanas-kunst.nl',
    imageStorageUrl: process.env.IMAGE_STORAGE_URL || 'http://minio.minio:9000/tomvanas-kunst',

    // Google Sheets API configuration
    googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
    googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY || '',
    googleSheetId: process.env.GOOGLE_SHEET_ID || '',

    // Client-side variables
    public: {
      imagorBaseUrl: process.env.IMAGOR_BASE_URL || 'https://afbeeldingen.tomvanas-kunst.nl',
      imageStorageUrl: process.env.IMAGE_STORAGE_URL || 'http://minio.minio:9000/tomvanas-kunst',
    },
  },

  compatibilityDate: '2025-03-10',

  eslint: {
    config: {
      stylistic: true,
      indent: 'tab',
      semi: true,
    },
  },

  image: {
    // The only one we use. Without this the default comes along: an image server of its own, on /_ipx
    provider: 'imagor',
    providers: {
      imagor: {
        provider: '~/providers/imagor-provider.js',
        options: {
          baseURL: process.env.IMAGOR_BASE_URL || 'https://afbeeldingen.tomvanas-kunst.nl',
          imageBaseURL: process.env.IMAGE_STORAGE_URL || 'http://minio.minio:9000/tomvanas-kunst',
          defaultFormat: 'webp',
          defaultQuality: 80,
        },
      },
    },
  },

  plausible: {
    domain: 'tomvanas-kunst.nl',
    autoPageviews: true,
  },
});
