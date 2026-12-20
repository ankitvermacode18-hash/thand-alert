import { ApiError, asyncHandler, ok } from '../utils/http.js';
import { newToken } from '../utils/ids.js';
import { cleanText, maskPhone, normalizePhone, validateSubscribePayload } from '../utils/validators.js';
import { store } from '../services/store.js';
import { demoMessageFor, subscribePhone, unsubscribeArn } from '../services/sns.js';

function publicSub(sub) {
  return {
    phone: maskPhone(sub.phone),
    name: sub.name || '',
    language: sub.language,
    status: sub.status,
    demo: Boolean(sub.demo),
    source: sub.source || (sub.demo ? 'demo' : 'aws-sns'),
    createdAt: sub.createdAt,
    confirmedAt: sub.confirmedAt || null,
    lastDemoMessage: sub.lastDemoMessage || null,
  };
}

function pendingResponse(sub, reason) {
  if (sub.demo) {
    return {
      status: 'pending',
      subscription: publicSub(sub),
      confirmation: {
        required: true,
        mode: 'demo',
        token: sub.confirmToken,
        message:
          'Demo double opt-in: confirm below to simulate the SMS subscription. No real SMS has been sent or will be sent.',
      },
    };
  }
  return {
    status: 'pending',
    subscription: publicSub(sub),
    confirmation: {
      required: true,
      mode: 'aws-sns',
      message:
        reason ||
        'AWS SNS has registered your subscription as pending confirmation. If SNS sends a confirmation message to your phone, follow its instructions.',
    },
  };
}

export const getSampleMessage = (req, res) => {
  const language = req.query.language === 'en' ? 'en' : 'hi';
  ok(res, {
    language,
    message: demoMessageFor(language),
    disclaimer: 'Demo notification preview. This is not a real emergency alert and is never sent via SMS in demo mode.',
  });
};

export const subscribe = asyncHandler(async (req, res) => {
  const { valid, errors, value } = validateSubscribePayload(req.body);
  if (!valid) throw new ApiError(400, 'Please fix the highlighted fields and try again.', errors);

  const existing = await store.getSubscription(value.phone);
  if (existing && existing.status === 'active') {
    return ok(res, {
      status: 'active',
      alreadySubscribed: true,
      subscription: publicSub(existing),
      message: existing.demo
        ? 'This number is already subscribed in demo mode.'
        : 'This number is already subscribed to cold-wave SMS alerts.',
    });
  }
  if (existing && existing.status === 'pending' && existing.demo && existing.confirmToken) {
    return ok(res, pendingResponse(existing));
  }

  const sns = await subscribePhone(value.phone);
  const now = new Date().toISOString();
  const isDemo = sns.source === 'demo';
  const base = {
    phone: value.phone,
    name: value.name,
    language: value.language,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    confirmToken: undefined,
    subscriptionArn: undefined,
    awsPending: false,
  };

  let subscription;
  if (isDemo) {
    subscription = {
      ...base,
      status: 'pending',
      demo: true,
      source: 'demo',
      simulated: true,
      confirmToken: newToken(),
    };
  } else if (sns.pending) {
    subscription = {
      ...base,
      status: 'pending',
      demo: false,
      source: 'aws-sns',
      simulated: false,
      awsPending: true,
    };
  } else {
    subscription = {
      ...base,
      status: 'active',
      demo: false,
      source: 'aws-sns',
      simulated: false,
      subscriptionArn: sns.subscriptionArn,
      confirmedAt: now,
    };
  }

  await store.saveSubscription(subscription);

  if (subscription.status === 'active') {
    return ok(
      res,
      {
        status: 'active',
        alreadySubscribed: false,
        subscription: publicSub(subscription),
        message: 'Subscription confirmed.',
      },
      201
    );
  }
  return ok(res, pendingResponse(subscription, sns.reason), 201);
});

export const confirmSubscription = asyncHandler(async (req, res) => {
  const token = cleanText(req.params.token, 80);
  if (!token) throw new ApiError(400, 'A confirmation token is required.');
  const subs = await store.listSubscriptions();
  const sub = subs.find((s) => s.confirmToken && s.confirmToken === token);
  if (!sub) {
    throw new ApiError(404, 'This confirmation link is invalid or has already been used.');
  }
  if (sub.status === 'unsubscribed') {
    throw new ApiError(400, 'This subscription was unsubscribed. Please subscribe again.');
  }
  if (sub.status === 'active') {
    return ok(res, { status: 'active', subscription: publicSub(sub), message: 'Subscription is already active.' });
  }
  if (!sub.demo) {
    return ok(res, {
      status: sub.status,
      subscription: publicSub(sub),
      message: 'This subscription is awaiting confirmation from AWS SNS. Follow the instructions in the SNS message if you received one.',
    });
  }

  const now = new Date().toISOString();
  const updated = {
    ...sub,
    status: 'active',
    confirmedAt: now,
    updatedAt: now,
    lastDemoMessage: demoMessageFor(sub.language),
    confirmToken: undefined,
  };
  await store.saveSubscription(updated);

  ok(res, {
    status: 'active',
    subscription: publicSub(updated),
    sampleMessage: updated.lastDemoMessage,
    demo: true,
    message: 'Demo subscription confirmed. No real SMS has been sent.',
  });
});

export const unsubscribe = asyncHandler(async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  if (!phone) {
    throw new ApiError(400, 'Enter a valid 10-digit mobile number.', {
      phone: 'Enter a valid 10-digit Indian mobile number starting with 6–9.',
    });
  }
  const sub = await store.getSubscription(phone);
  if (!sub) throw new ApiError(404, 'No alert subscription was found for this number.');
  if (sub.status === 'unsubscribed') {
    return ok(res, {
      unsubscribed: true,
      alreadyUnsubscribed: true,
      simulated: Boolean(sub.demo),
      message: 'This number is already unsubscribed.',
    });
  }

  let snsResult = { source: 'demo', simulated: true, unsubscribed: true };
  if (!sub.demo && sub.subscriptionArn) {
    snsResult = await unsubscribeArn(sub.subscriptionArn);
  }
  if (!snsResult.unsubscribed) {
    throw new ApiError(502, snsResult.reason || 'Could not unsubscribe right now. Please try again.');
  }

  const now = new Date().toISOString();
  const updated = {
    ...sub,
    status: 'unsubscribed',
    unsubscribedAt: now,
    updatedAt: now,
    confirmToken: undefined,
  };
  await store.saveSubscription(updated);

  ok(res, {
    unsubscribed: true,
    simulated: Boolean(snsResult.simulated),
    message: snsResult.simulated
      ? 'Unsubscribed in demo mode. No further simulated alerts will be sent.'
      : 'Unsubscribed from the Amazon SNS alert topic.',
  });
});
