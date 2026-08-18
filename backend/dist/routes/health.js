"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'ClipCatch Backend Resolver',
        version: '1.0.0',
        phase: 'Phase 1: Proof of Concept',
        timestamp: new Date().toISOString(),
    });
});
exports.default = router;
