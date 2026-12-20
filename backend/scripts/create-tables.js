/**
 * Creates the DynamoDB tables used by ThandAlert.
 * Usage: npm run tables (from the repository root)
 * Requires AWS credentials with permission to create DynamoDB tables.
 */
import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
  waitUntilTableExists,
} from '@aws-sdk/client-dynamodb';
import { config } from '../config/index.js';

const client = new DynamoDBClient({ region: config.aws.region });

const tables = [
  { name: config.aws.tables.requests, pk: 'id' },
  { name: config.aws.tables.donations, pk: 'id' },
  { name: config.aws.tables.subscriptions, pk: 'phone' },
  { name: config.aws.tables.activities, pk: 'id' },
];

async function ensureTable({ name, pk }) {
  try {
    await client.send(new DescribeTableCommand({ TableName: name }));
    console.log(`- ${name} already exists`);
    return;
  } catch (err) {
    if (err.name !== 'ResourceNotFoundException') throw err;
  }
  await client.send(
    new CreateTableCommand({
      TableName: name,
      BillingMode: 'PAY_PER_REQUEST',
      AttributeDefinitions: [{ AttributeName: pk, AttributeType: 'S' }],
      KeySchema: [{ AttributeName: pk, KeyType: 'HASH' }],
    })
  );
  await waitUntilTableExists({ client, maxWaitTime: 120 }, { TableName: name });
  console.log(`- Created ${name} (partition key: ${pk})`);
}

async function main() {
  console.log(`Ensuring DynamoDB tables in ${config.aws.region}...`);
  for (const table of tables) {
    // eslint-disable-next-line no-await-in-loop
    await ensureTable(table);
  }
  console.log('Done.');
}

main().catch((err) => {
  console.error('Failed to create tables:', err.message);
  process.exit(1);
});
