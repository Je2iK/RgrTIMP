const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { PrismaClient } = require('@prisma/client');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const prisma = new PrismaClient();
const app = express();
const PORT = 8080;
const JWT_SECRET = 'your_super_secret_key_12345';


const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'СМБ — Система мониторинга безопасности',
            version: '1.0.0',
            description: 'REST API для управления инцидентами, пользователями и журналом аудита',
        },
        servers: [{ url: `http://localhost:${PORT}`, description: 'Local' }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
                cookieAuth:  { type: 'apiKey', in: 'cookie', name: 'token' },
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id:        { type: 'string' },
                        login:     { type: 'string' },
                        role:      { type: 'string', enum: ['admin', 'employee', 'user'] },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                Incident: {
                    type: 'object',
                    properties: {
                        id:          { type: 'string' },
                        type:        { type: 'string' },
                        description: { type: 'string' },
                        location:    { type: 'string' },
                        injured:     { type: 'integer', nullable: true },
                        dead:        { type: 'integer', nullable: true },
                        createdAt:   { type: 'string', format: 'date-time' },
                    },
                },
                IncidentBody: {
                    type: 'object',
                    required: ['type', 'description', 'location'],
                    properties: {
                        type:        { type: 'string', example: 'Пожар' },
                        description: { type: 'string', example: 'Возгорание на складе' },
                        location:    { type: 'string', example: 'ул. Ленина, 42' },
                        injured:     { type: 'integer', example: 3 },
                        dead:        { type: 'integer', example: 0 },
                    },
                },
                AuditLog: {
                    type: 'object',
                    properties: {
                        id:        { type: 'string' },
                        userId:    { type: 'string', nullable: true },
                        userLogin: { type: 'string', nullable: true },
                        action:    { type: 'string' },
                        target:    { type: 'string', nullable: true },
                        targetId:  { type: 'string', nullable: true },
                        ip:        { type: 'string', nullable: true },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                Error: {
                    type: 'object',
                    properties: { error: { type: 'string' } },
                },
            },
        },
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
    },
    apis: [], // JSDoc-комментарии ниже обрабатываются через paths напрямую
};

swaggerOptions.definition.paths = {
    '/api/login': {
        post: {
            tags: ['Auth'],
            summary: 'Авторизация',
            security: [],
            requestBody: {
                required: true,
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            required: ['login', 'passwd'],
                            properties: {
                                login:  { type: 'string', example: 'admin' },
                                passwd: { type: 'string', example: 'secret123' },
                            },
                        },
                    },
                },
            },
            responses: {
                200: {
                    description: 'Успешная авторизация',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    success: { type: 'boolean' },
                                    token:   { type: 'string' },
                                    user:    { $ref: '#/components/schemas/User' },
                                },
                            },
                        },
                    },
                },
                400: { description: 'Не заполнены поля', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                401: { description: 'Неверный логин или пароль', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                429: { description: 'Слишком много попыток', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            },
        },
    },
    '/api/logout': {
        post: {
            tags: ['Auth'],
            summary: 'Выход из системы',
            responses: {
                200: { description: 'Успешный выход', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' } } } } } },
            },
        },
    },
    '/api/register': {
        post: {
            tags: ['Auth'],
            summary: 'Регистрация нового пользователя',
            security: [],
            requestBody: {
                required: true,
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            required: ['login', 'passwd'],
                            properties: {
                                login:  { type: 'string', example: 'newuser' },
                                passwd: { type: 'string', example: 'password123', minLength: 6 },
                            },
                        },
                    },
                },
            },
            responses: {
                201: { description: 'Пользователь создан' },
                400: { description: 'Ошибка валидации', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                409: { description: 'Пользователь уже существует', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            },
        },
    },
    '/api/profile': {
        get: {
            tags: ['Auth'],
            summary: 'Получить профиль текущего пользователя',
            responses: {
                200: { description: 'Данные профиля', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
                401: { description: 'Токен отсутствует' },
                403: { description: 'Невалидный токен' },
            },
        },
    },

    '/api/incidents': {
        get: {
            tags: ['Incidents'],
            summary: 'Получить все инциденты',
            responses: {
                200: { description: 'Список инцидентов', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Incident' } } } } },
                401: { description: 'Не авторизован' },
                403: { description: 'Нет прав' },
            },
        },
        post: {
            tags: ['Incidents'],
            summary: 'Создать инцидент',
            requestBody: {
                required: true,
                content: { 'application/json': { schema: { $ref: '#/components/schemas/IncidentBody' } } },
            },
            responses: {
                201: { description: 'Инцидент создан', content: { 'application/json': { schema: { $ref: '#/components/schemas/Incident' } } } },
                400: { description: 'Ошибка валидации', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                403: { description: 'Нет прав' },
            },
        },
    },
    '/api/incidents/{id}': {
        get: {
            tags: ['Incidents'],
            summary: 'Получить инцидент по ID',
            parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
            responses: {
                200: { description: 'Инцидент', content: { 'application/json': { schema: { $ref: '#/components/schemas/Incident' } } } },
                404: { description: 'Не найден', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            },
        },
        put: {
            tags: ['Incidents'],
            summary: 'Обновить инцидент',
            parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
            requestBody: {
                required: true,
                content: { 'application/json': { schema: { $ref: '#/components/schemas/IncidentBody' } } },
            },
            responses: {
                200: { description: 'Обновлённый инцидент', content: { 'application/json': { schema: { $ref: '#/components/schemas/Incident' } } } },
                400: { description: 'Ошибка валидации' },
                404: { description: 'Не найден' },
            },
        },
        delete: {
            tags: ['Incidents'],
            summary: 'Удалить инцидент',
            parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
            responses: {
                200: { description: 'Успешно удалён' },
                403: { description: 'Нет прав (только admin)' },
                404: { description: 'Не найден' },
            },
        },
    },
    '/api/incidents/{id}/history': {
        get: {
            tags: ['Incidents'],
            summary: 'История изменений инцидента',
            parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
            responses: {
                200: { description: 'Логи', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/AuditLog' } } } } },
            },
        },
    },

    '/api/users': {
        get: {
            tags: ['Users'],
            summary: 'Список пользователей (только admin)',
            responses: {
                200: { description: 'Список пользователей', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/User' } } } } },
                403: { description: 'Нет прав' },
            },
        },
    },
    '/api/users/{id}/role': {
        put: {
            tags: ['Users'],
            summary: 'Изменить роль пользователя (только admin)',
            parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
            requestBody: {
                required: true,
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            required: ['role'],
                            properties: { role: { type: 'string', enum: ['admin', 'employee', 'user'] } },
                        },
                    },
                },
            },
            responses: {
                200: { description: 'Роль обновлена', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
                400: { description: 'Недопустимая роль' },
                403: { description: 'Нет прав' },
                404: { description: 'Пользователь не найден' },
            },
        },
    },

    '/api/audit-logs': {
        get: {
            tags: ['Audit'],
            summary: 'Журнал аудита (только admin)',
            responses: {
                200: { description: 'Логи', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/AuditLog' } } } } },
                403: { description: 'Нет прав' },
            },
        },
    },
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api/docs', checkPermission('view'), swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'СМБ API Docs',
    swaggerOptions: { persistAuthorization: true },
}));


const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: 'Слишком много попыток. Попробуйте через 15 минут.' },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
});

const audit = (action, req, targetId = null, target = null) => {
    const user = req.user || null;
    prisma.auditLog.create({
        data: {
            userId:    user?.id || null,
            userLogin: user?.login || null,
            action,
            target,
            targetId,
            ip: req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || null,
        }
    }).catch(() => {});
};

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const getTokenFromRequest = (req) => {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) return authHeader.split(' ')[1];
    return req.cookies?.token;
};

const ROLES = { ADMIN: 'admin', EMPLOYEE: 'employee', USER: 'user' };
const PERMISSIONS = {
    [ROLES.ADMIN]:    { view: true, create: true, edit: true, delete: true },
    [ROLES.EMPLOYEE]: { view: true, create: true, edit: true, delete: false },
    [ROLES.USER]:     { view: true, create: false, edit: false, delete: false },
};

const checkPermission = (action) => (req, res, next) => {
    const token = getTokenFromRequest(req);
    if (!token) return res.status(401).json({ error: 'Доступ запрещен: отсутствует токен' });

    jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
        if (err) return res.status(403).json({ error: 'Невалидный или просроченный токен' });
        req.user = decodedUser;
        const userPermissions = PERMISSIONS[req.user.role || ROLES.USER];
        if (!userPermissions || !userPermissions[action]) {
            return res.status(403).json({ error: 'Доступ запрещен: недостаточно прав' });
        }
        next();
    });
};


app.post('/api/login', authLimiter, async (req, res) => {
    const { login, passwd } = req.body;
    if (!login || !passwd) return res.status(400).json({ error: 'Заполните все поля' });

    try {
        const user = await prisma.user.findUnique({ where: { login } });
        if (!user || !bcrypt.compareSync(passwd, user.passwd)) {
            req.user = { login };
            audit('LOGIN_FAIL', req);
            return res.status(401).json({ error: 'Неверный логин или пароль' });
        }

        const token = jwt.sign(
            { id: user.id, login: user.login, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        res.cookie('token', token, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 });

        req.user = { id: user.id, login: user.login };
        audit('LOGIN', req);
        res.json({
            success: true,
            token,
            user: { id: user.id, login: user.login, role: user.role, permissions: PERMISSIONS[user.role] || PERMISSIONS[ROLES.USER] },
        });
    } catch (e) {
        console.error('POST /api/login error:', e?.stack ?? e);
        res.status(500).json({ error: 'Ошибка сервера при авторизации' });
    }
});

app.post('/api/logout', (req, res) => {
    const token = getTokenFromRequest(req);
    if (token) {
        jwt.verify(token, JWT_SECRET, (err, decoded) => {
            if (!err) { req.user = decoded; audit('LOGOUT', req); }
        });
    }
    res.clearCookie('token', { httpOnly: true, secure: false, sameSite: 'lax' });
    res.json({ success: true });
});

app.post('/api/register', authLimiter, async (req, res) => {
    const { login, passwd } = req.body;
    if (!login || !passwd) return res.status(400).json({ error: 'Заполните все поля' });
    if (passwd.length < 6) return res.status(400).json({ error: 'Пароль должен быть не менее 6 символов' });

    try {
        const existing = await prisma.user.findUnique({ where: { login } });
        if (existing) return res.status(409).json({ error: 'Пользователь уже существует' });

        const hashedPassword = bcrypt.hashSync(passwd, 10);
        const newUser = await prisma.user.create({
            data: { login, passwd: hashedPassword, role: ROLES.USER },
        });

        req.user = { id: newUser.id, login: newUser.login };
        audit('REGISTER', req);
        const token = jwt.sign({ id: newUser.id, login: newUser.login, role: newUser.role }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({ success: true, token, user: { id: newUser.id, login: newUser.login, role: newUser.role } });
    } catch (e) {
        console.error('POST /api/register error:', e?.stack ?? e);
        res.status(500).json({ error: 'Ошибка сервера при регистрации' });
    }
});

app.get('/api/profile', (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) return res.status(401).json({ error: 'Токен отсутствует' });

    jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
        if (err) return res.status(403).json({ error: 'Невалидный токен' });
        res.json({
            id:          decodedUser.id,
            login:       decodedUser.login,
            role:        decodedUser.role,
            permissions: PERMISSIONS[decodedUser.role] || PERMISSIONS[ROLES.USER],
        });
    });
});


const MAX_PERSONS = 100000;

const validateIncidentBody = (data) => {
    if (!data.type?.trim())        return 'Укажите тип инцидента';
    if (!data.description?.trim()) return 'Укажите описание';
    if (!data.location?.trim())    return 'Укажите место';
    if (data.injured != null && (isNaN(data.injured) || data.injured < 0 || data.injured > MAX_PERSONS))
        return `Пострадавших: число от 0 до ${MAX_PERSONS}`;
    if (data.dead != null && (isNaN(data.dead) || data.dead < 0 || data.dead > MAX_PERSONS))
        return `Погибших: число от 0 до ${MAX_PERSONS}`;
    return null;
};

app.get('/api/incidents', checkPermission('view'), async (req, res) => {
    try {
        const incidents = await prisma.incident.findMany({ orderBy: { createdAt: 'desc' } });
        res.json(incidents);
    } catch (e) {
        console.error('GET /api/incidents error:', e?.stack ?? e);
        res.status(500).json({ error: 'Ошибка связи с базой данных' });
    }
});

app.get('/api/incidents/:id', checkPermission('view'), async (req, res) => {
    try {
        const incident = await prisma.incident.findUnique({ where: { id: req.params.id } });
        if (!incident) return res.status(404).json({ error: 'Инцидент не найден' });
        res.json(incident);
    } catch (e) {
        console.error('GET /api/incidents/:id error:', e?.stack ?? e);
        res.status(500).json({ error: 'Ошибка связи с базой данных' });
    }
});

app.post('/api/incidents', checkPermission('create'), async (req, res) => {
    const err = validateIncidentBody(req.body);
    if (err) return res.status(400).json({ error: err });
    try {
        const newIncident = await prisma.incident.create({ data: req.body });
        audit('INCIDENT_CREATE', req, newIncident.id, 'incident');
        res.status(201).json(newIncident);
    } catch (e) {
        console.error('POST /api/incidents error:', e?.stack ?? e);
        res.status(500).json({ error: 'Ошибка записи в базу данных' });
    }
});

app.put('/api/incidents/:id', checkPermission('edit'), async (req, res) => {
    const err = validateIncidentBody(req.body);
    if (err) return res.status(400).json({ error: err });
    try {
        const incident = await prisma.incident.update({ where: { id: req.params.id }, data: req.body });
        audit('INCIDENT_UPDATE', req, req.params.id, 'incident');
        res.json(incident);
    } catch (e) {
        console.error('PUT /api/incidents/:id error:', e?.stack ?? e);
        if (e.code === 'P2025') return res.status(404).json({ error: 'Инцидент не найден' });
        res.status(500).json({ error: 'Ошибка обновления базы данных' });
    }
});

app.delete('/api/incidents/:id', checkPermission('delete'), async (req, res) => {
    try {
        await prisma.incident.delete({ where: { id: req.params.id } });
        audit('INCIDENT_DELETE', req, req.params.id, 'incident');
        res.json({ success: true });
    } catch (e) {
        console.error('DELETE /api/incidents/:id error:', e?.stack ?? e);
        if (e.code === 'P2025') return res.status(404).json({ error: 'Инцидент не найден' });
        res.status(500).json({ error: 'Ошибка удаления из базы данных' });
    }
});

app.get('/api/users', checkPermission('view'), async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только для администратора' });
    try {
        const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
        res.json(users);
    } catch (e) {
        res.status(500).json({ error: 'Ошибка базы данных' });
    }
});

app.put('/api/users/:id/role', checkPermission('view'), async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только для администратора' });
    const { role } = req.body;
    if (!['admin', 'employee', 'user'].includes(role)) return res.status(400).json({ error: 'Недопустимая роль' });
    try {
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { role },
            select: { id: true, login: true, role: true },
        });
        audit('USER_ROLE_CHANGE', req, req.params.id, 'user');
        res.json(user);
    } catch (e) {
        if (e.code === 'P2025') return res.status(404).json({ error: 'Пользователь не найден' });
        res.status(500).json({ error: 'Ошибка базы данных' });
    }
});


app.get('/api/incidents/:id/history', checkPermission('view'), async (req, res) => {
    try {
        const logs = await prisma.auditLog.findMany({
            where: { targetId: req.params.id },
            orderBy: { createdAt: 'desc' },
        });
        res.json(logs);
    } catch (e) {
        res.status(500).json({ error: 'Ошибка базы данных' });
    }
});


app.get('/api/audit-logs', checkPermission('view'), async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только для администратора' });
    try {
        const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
        res.json(logs);
    } catch (e) {
        res.status(500).json({ error: 'Ошибка базы данных' });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger docs:  http://localhost:${PORT}/api/docs`);
});