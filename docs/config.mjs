import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Logistics Dispatcher API',
  description: 'Technical documentation for logistics dispatching and tracking services.',
  lang: 'en-US',
  cleanUrls: true,
  themeConfig: {
    nav: [{ text: 'Tracking API', link: '/tracking' }],
    sidebar: [
      {
        text: 'API Reference',
        items: [{ text: 'Tracking Endpoints', link: '/tracking' }]
      }
    ],
    search: {
      provider: 'local'
    }
  }
})
