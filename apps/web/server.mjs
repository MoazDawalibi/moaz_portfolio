import express from 'express';
import { createRequestHandler } from '@react-router/express';
const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next(); });
app.use(express.static('build/client'));
app.use(createRequestHandler({ build: () => import('./build/server/index.js') }));
app.listen(5173, '127.0.0.1', () => console.log('Local prototype: http://127.0.0.1:5173'));
