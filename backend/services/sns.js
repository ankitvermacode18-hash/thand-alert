import { config } from '../config/index.js';

const DEMO_HINDI_MESSAGE =
  'ठंड अलर्ट (डेमो): शीतलहर से बचने के लिए गर्म कपड़े पहनें और रात में खुले स्थानों पर सोने से बचें। बुज़ुर्गों का ध्यान रखें। आपातकाल में 112 पर कॉल करें। — ThandAlert';

const DEMO_ENGLISH_MESSAGE =
  'Cold alert (demo): Wear warm layers and avoid sleeping in the open tonight. Check on elderly neighbours. In an emergency call 112. — ThandAlert';

let clientPromise = null;
async function getClient() {
  if (!clientPromise) {
    clientPromise = (async () => {
      const { SNSClient } = await import('@aws-sdk/client-sns');
      return new SNSClient({ region: config.aws.region });
    })();
  }
  return clientPromise;
}

function demoResult(reason, extra = {}) {
  return {
    source: 'demo',
    simulated: true,
    subscriptionArn: null,
    reason,
    ...extra,
  };
}

export function isSnsConfigured() {
  return config.aws.mode !== 'demo' && Boolean(config.aws.snsTopicArn);
}

export function demoMessageFor(language = 'hi') {
  return language === 'hi' ? DEMO_HINDI_MESSAGE : DEMO_ENGLISH_MESSAGE;
}

/**
 * Subscribe a phone number to cold-wave SMS alerts.
 * Live: AWS SNS topic subscription (SMS). Demo: simulated, clearly labelled.
 */
export async function subscribePhone(phone) {
  if (!isSnsConfigured()) {
    const reason =
      config.aws.mode === 'demo'
        ? 'AWS_MODE=demo — SMS delivery is simulated. No real SMS is sent.'
        : 'SNS_TOPIC_ARN is not configured — SMS delivery is simulated. No real SMS is sent.';
    return demoResult(reason);
  }
  try {
    const { SubscribeCommand } = await import('@aws-sdk/client-sns');
    const client = await getClient();
    const res = await client.send(
      new SubscribeCommand({
        TopicArn: config.aws.snsTopicArn,
        Protocol: 'sms',
        Endpoint: phone,
        ReturnSubscriptionArn: true,
      }),
      { abortSignal: AbortSignal.timeout(12000) }
    );
    const arn = res.SubscriptionArn || 'pending confirmation';
    const pending = arn === 'pending confirmation' || arn === 'PendingConfirmation';
    return {
      source: 'aws-sns',
      simulated: false,
      subscriptionArn: pending ? null : arn,
      pending,
      reason: pending
        ? 'AWS SNS has registered the subscription as pending confirmation. If SNS sends a confirmation message to your phone, follow its instructions.'
        : 'Subscription confirmed by AWS SNS.',
    };
  } catch (err) {
    console.warn(`[sns] Subscribe failed, using demo fallback: ${err.name === 'TimeoutError' ? 'request timed out' : err.message}`);
    return demoResult('Amazon SNS is unavailable right now — the subscription was stored in demo mode and no real SMS will be sent.');
  }
}

export async function unsubscribeArn(subscriptionArn) {
  if (!subscriptionArn || !subscriptionArn.startsWith('arn:')) {
    return { source: 'demo', simulated: true, unsubscribed: true };
  }
  try {
    const { UnsubscribeCommand } = await import('@aws-sdk/client-sns');
    const client = await getClient();
    await client.send(new UnsubscribeCommand({ SubscriptionArn: subscriptionArn }), {
      abortSignal: AbortSignal.timeout(12000),
    });
    return { source: 'aws-sns', simulated: false, unsubscribed: true };
  } catch (err) {
    console.warn(`[sns] Unsubscribe failed: ${err.message}`);
    return { source: 'aws-sns', simulated: false, unsubscribed: false, reason: 'Amazon SNS could not process the unsubscribe request right now.' };
  }
}

export function isPendingArn(subscriptionArn) {
  return subscriptionArn === 'PendingConfirmation' || subscriptionArn === 'pending confirmation';
}
