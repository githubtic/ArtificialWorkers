export const environment = {
  production: false,
  backendApiUrl: (window as any).env?.BACKEND_API_URL || 'http://localhost:3000',
  adminApiKey: (window as any).env?.ADMIN_API_KEY || ''
};
