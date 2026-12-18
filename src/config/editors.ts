export const DEFAULT_EDITORS: readonly string[] = [
  'glazingfootball@gmail.com',
  '3x3discord@gmail.com',
];

export const APP_SETTINGS = {
  editors: DEFAULT_EDITORS,
} as const;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isEditorEmail(
  email: string,
  editorsList: readonly string[] = APP_SETTINGS.editors
): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  return editorsList.some((editor) => normalizeEmail(editor) === normalized);
}

export function getPermissionRole(
  email: string,
  editorsList: readonly string[] = APP_SETTINGS.editors
): 'Editor' | 'Viewer' {
  return isEditorEmail(email, editorsList) ? 'Editor' : 'Viewer';
}
