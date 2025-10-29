import express, { type Express, type Request, type Response } from 'express';
import { createLogger } from './logger';
import { attachCorrelationId } from './middleware/correlation-id';
import { createRequestLogger, logOnFinish } from './middleware/request-logger';
import { createHealthRouter } from './routes/health';
import type { AppConfig } from './config';
import { createKafka } from './kafka/kafka-client';
import { KafkaLogProducer, type KafkaLogMessage } from './kafka/log-producer';

export interface AppContext {
    readonly app: Express;
    readonly kafkaLogProducer: KafkaLogProducer;
}

/**
 * Build the Express server and wire middlewares.
 */
export async function createApp(config: AppConfig): Promise<AppContext> {
    const app: Express = express();
    // Create a logger for the application
    const logger = createLogger('kafka-logging');
    // Create a Kafka client
    const kafka = createKafka(config);
    // Create a log producer

    // Create a log producer instance 
    const logProducer = new KafkaLogProducer({ kafka, topic: config.kafkaTopicLogs, logger });
    await logProducer.connect();

    // Wire up the middlewares
    app.use(express.json({ limit: '1mb' }));
    // Propagate the correlation id to the request object
    app.use(attachCorrelationId);
    // Create a request logger middleware
    app.use(createRequestLogger(logger));
    // Log the request on finish
    app.use(logOnFinish);

    app.use(createHealthRouter());

    app.post('/log', async (req: Request, res: Response) => {
        const correlationId: string | undefined = (req as Request & { correlationId?: string }).correlationId;
        const body: unknown = req.body;
        const entry: KafkaLogMessage = {
            timestamp: new Date().toISOString(),
            level: 'info',
            message: 'ingest',
            service: 'kafka-logging-demo',
            correlationId,
            context: { body },
        };
        // Send the log to Kafka
        await logProducer.sendLog(entry);
        res.status(202).json({ status: 'queued', correlationId });
    });

    return { app, kafkaLogProducer: logProducer };
}


