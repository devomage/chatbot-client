/** Environment config for app and Settings. */
export const env = {
  environment: import.meta.env.MODE ?? "development",
  dev: import.meta.env.DEV,
  prod: import.meta.env.PROD,
  apiBaseUrl:
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_URL ||
    "",
};
