import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { seedIfEmpty } from './seed.js';
import authRoutes from './routes/auth.js';
import newsRoutes from './routes/news.js';
import publicRoutes from './routes/public.js';
import walletRoutes from './routes/wallet.js';
import shopRoutes from './routes/shop.js';
import adminWalletRoutes from './routes/adminWallet.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4000);
const isProd = process.env.NODE_ENV === 'production';

await seedIfEmpty();

const app = express();

app.use(
    cors({
        origin(origin, callback) {
            if (!origin) return callback(null, true);
            if (isProd) {
                const allowed = process.env.CLIENT_ORIGIN;
                return callback(null, !!allowed && origin === allowed);
            }
            const local =
                /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
                /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
            callback(null, local);
        },
        credentials: true,
    })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/admin/wallet', adminWalletRoutes);
app.use('/api/admin/news', newsRoutes);

if (isProd) {
    const clientDist = path.join(__dirname, '..', 'client', 'dist');
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) return next();
        res.sendFile(path.join(clientDist, 'index.html'));
    });
}

const server = app.listen(PORT, () => {
    console.log(`[server] http://localhost:${PORT}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(
            `[server] Port ${PORT} is already in use. Run "npm run dev:clean" or stop the other process.`
        );
        process.exit(1);
    }
    throw err;
});
