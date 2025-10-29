import { Kafka, logLevel, type KafkaConfig } from 'kafkajs';
import type { AppConfig } from '../config';

/**
 * Factory to create a configured Kafka instance.
 */
export function createKafka(config: AppConfig): Kafka {
  // create a kafka config with the given config
  const kafkaConfig: KafkaConfig = {
    clientId: config.kafkaClientId, // the client id is used to identify the client to the kafka cluster
    brokers: config.kafkaBrokers, // the brokers are the kafka brokers to connect to
    logLevel: process.env.NODE_ENV === 'production' ? logLevel.INFO : logLevel.ERROR,
    retry: {
      retries: 8,
      initialRetryTime: 300,
      maxRetryTime: 30_000,
    },
  };
  return new Kafka(kafkaConfig);
}


