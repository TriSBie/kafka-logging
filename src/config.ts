import 'dotenv/config';
import { z } from 'zod';

/**
 * Application configuration validated with Zod.
 */
export interface AppConfig {
    readonly nodeEnv: 'development' | 'test' | 'production';
    readonly port: number;
    readonly kafkaBrokers: string[];
    readonly kafkaClientId: string;
    readonly kafkaTopicLogs: string;
}

const configSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    KAFKA_BROKERS: z.string().min(1, 'KAFKA_BROKERS is required'),
    KAFKA_CLIENT_ID: z.string().min(1).default('kafka-logging-app'),
    KAFKA_TOPIC_LOGS: z.string().min(1).default('app.logs'),
});

/**
 * Parse and validate environment variables to a typed config object.
 */
export function loadConfig(): AppConfig {
    const normalize = (v: unknown): unknown => {
        if (typeof v !== 'string') return v;
        const trimmed = v.trim();
        if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
            return trimmed.slice(1, -1);
        }
        return trimmed;
    };
    const envNormalized = Object.fromEntries(Object.entries(process.env).map(([k, v]) => [k, normalize(v)]));
    const parsed = configSchema.safeParse(envNormalized);
    console.log("🚀 ~ loadConfig ~ parsed:", parsed)
    if (!parsed.success) {
        const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
        throw new Error(`Invalid configuration: ${issues}`);
    }
    const env = parsed.data;
    return {
        nodeEnv: env.NODE_ENV,
        port: env.PORT,
        kafkaBrokers: env.KAFKA_BROKERS.split(',').map((b) => b.trim()).filter((b) => b.length > 0),
        kafkaClientId: env.KAFKA_CLIENT_ID,
        kafkaTopicLogs: env.KAFKA_TOPIC_LOGS,
    };
}


