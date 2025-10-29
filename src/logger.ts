import pino, { Logger } from 'pino';

/**
 * Create a Pino logger with sensible defaults.
 */
export function createLogger(serviceName: string): Logger {
    const isDev: boolean = process.env.NODE_ENV !== 'production';
    return pino({
        name: serviceName,
        level: process.env.LOG_LEVEL ?? (isDev ? 'debug' : 'info'),
        // redact the authorization and cookie headers
        redact: {
            paths: ['req.headers.authorization', 'req.headers.cookie'],
            remove: true,
        },
        messageKey: 'message',
        timestamp: pino.stdTimeFunctions.isoTime,
        // use the pino-pretty plugin for pretty logging
        transport: isDev ? {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'HH:MM:ss.l',
            },
        } : undefined,
    });
}


