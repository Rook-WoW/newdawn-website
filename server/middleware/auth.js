import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export const signToken = (user) =>
    jwt.sign(
        { sub: user.id, role: user.role, username: user.username },
        JWT_SECRET,
        { expiresIn: '7d' }
    );

export const requireAuth = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        return res.status(401).json({ ok: false, error: 'Authentication required' });
    }
    try {
        const payload = jwt.verify(header.slice(7), JWT_SECRET);
        req.user = payload;
        next();
    } catch {
        return res.status(401).json({ ok: false, error: 'Invalid or expired token' });
    }
};

export const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ ok: false, error: 'Admin access required' });
    }
    next();
};
