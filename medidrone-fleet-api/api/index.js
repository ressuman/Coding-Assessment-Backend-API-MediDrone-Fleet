// api/index.js - This is the Vercel serverless entry point

import { createServer } from "../dist/server.js";

const app = createServer();

export default app;
