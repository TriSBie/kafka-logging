import { createLogger } from '../logger';
import { loadConfig } from '../config';
import { createKafka } from '../kafka/kafka-client';

async function run(): Promise<void> {
    const logger = createLogger('log-consumer');
    const config = loadConfig();
    const kafka = createKafka(config);
    // Create a consumer instance
    const consumer = kafka.consumer({ groupId: `${config.kafkaClientId}-consumer` });
    await consumer.connect();
    // Subscribe to the topic
    await consumer.subscribe({ topic: config.kafkaTopicLogs, fromBeginning: true });
    // Run the consumer - this will start consuming messages from the topic
    await consumer.run({
        eachMessage: async ({ message, partition }) => {
            console.log("🚀 ~ eachMessage: ~ message:", message)

            const value = message.value?.toString('utf8') ?? '{}';
            logger.info({ partition, key: message.key?.toString('utf8') }, value);
        },
        eachBatch: async ({ batch }) => {
            console.log("🚀 ~ eachBatch: ~ batch:", batch)
            for (const message of batch.messages) {
                const value = message.value?.toString('utf8') ?? '{}';
                logger.info({ key: message.key?.toString('utf8') }, value);
            }
        },
        autoCommit: true, // auto commit the messages to the topic
    });
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
run();


