import { createApp } from './app.js';
import { loadEnv } from './common/config/env.js';

const env = loadEnv();
const app = createApp({ env });

app.listen(env.PORT, () => {
  process.stdout.write(
    `${env.APP_NAME} API listening on http://localhost:${env.PORT} (Swagger UI: http://localhost:${env.PORT}/api)\n`,
  );
});
