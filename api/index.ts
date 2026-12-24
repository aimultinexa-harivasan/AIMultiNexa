import { createApiApp, registerErrorHandler } from '../server/app.ts';

const app = createApiApp({ enableCsp: false });
registerErrorHandler(app);

export default app;
