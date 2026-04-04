/**
 * Config to enable/disable auth modal options as they are finished.
 * Toggle each to true when the flow is ready.
 */
export const authModalConfig = {
  showCloseButton: true,
  googleLoginEnabled: true,
  appleLoginEnabled: false,
  microsoftLoginEnabled: false,
  phoneLoginEnabled: false,
  emailLoginEnabled: false,
} as const;

export type AuthModalConfig = typeof authModalConfig;
