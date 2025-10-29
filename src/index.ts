import { loadConfig } from './config';
import { createApp } from './app';
import type { Server } from 'http';

async function main(): Promise<void> {
    const config = loadConfig();
    const { app, kafkaLogProducer } = await createApp(config);
    const server: Server = app.listen(config.port, () => {
        // eslint-disable-next-line no-console
        console.log(`HTTP server listening on port ${config.port}`);
    });

    const shutdown = (signal: string) => async () => {
        // eslint-disable-next-line no-console
        console.log(`${signal} received. Shutting down...`);
        try {
            await kafkaLogProducer.disconnect();
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('Error disconnecting Kafka producer', err);
        }
        server.close(() => {
            // eslint-disable-next-line no-console
            console.log('HTTP server closed. Bye.');
            process.exit(0);
        });
        // Fallback: force-exit if not closed in time
        setTimeout(() => process.exit(1), 5000).unref();
    };

    process.on('SIGINT', shutdown('SIGINT'));
    process.on('SIGTERM', shutdown('SIGTERM'));
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
main();


