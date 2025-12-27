/* eslint-disable */
declare namespace NodeJS {
  interface ProcessEnv {
    readonly NODE_ENV: 'development' | 'production'
  }
}

interface ImportMetaEnv {
  readonly VITE_DEV_SERVER_URL: string
  readonly VITE_RENDERER_PORT: number
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
