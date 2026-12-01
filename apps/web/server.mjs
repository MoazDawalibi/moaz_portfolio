import express from 'express';
import { createRequestHandler } from '@react-router/express';
const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next(); });
app.use(express.static('build/client'));
app.use(createRequestHandler({ build: () => import('./build/server/index.js') }));
const port = Number(process.env.PORT ?? 5173);
app.listen(port, '127.0.0.1', () => console.log(`Local frontend: http://127.0.0.1:${port}`));
