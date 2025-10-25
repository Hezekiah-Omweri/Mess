/// <reference types="react-scripts" />

interface ImportMetaEnv {
  readonly DEV: boolean;
  // Add other environment variables here if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
