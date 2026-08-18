"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const health_1 = __importDefault(require("./routes/health"));
const resolve_1 = __importDefault(require("./routes/resolve"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Enable CORS for browser extension and localhost testing
app.use((0, cors_1.default)({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express_1.default.json());
// Routes
app.use('/health', health_1.default);
app.use('/resolve', resolve_1.default);
// Root greeting
app.get('/', (_req, res) => {
    res.json({
        name: 'ClipCatch API',
        status: 'online',
        phase: 'Phase 1: Proof of Concept',
        endpoints: {
            health: 'GET /health',
            resolve: 'POST /resolve',
        },
    });
});
app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`🚀 ClipCatch Backend running on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/health`);
    console.log(`🔍 Resolver:     http://localhost:${PORT}/resolve`);
    console.log(`========================================`);
});
