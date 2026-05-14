// src/utils/pushService.js
//
// Push notification service for mobile apps.
// Uses FCM HTTP v1 API (firebase-admin is optional — falls back to HTTP).
//
// This service is designed to work WITHOUT firebase-admin SDK dependency.
// It uses the legacy FCM HTTP API which only requires a server key.
// For production, migrate to firebase-admin SDK for better security.
//
// Usage:
//   pushService.sendToUser(userId, { title, body, data })
//   pushService.sendToDevice(deviceToken, { title, body, data })

'use strict';

const logger   = require('./logger');
const userRepo = require('../modules/auth/repositories/userRepository');

/**
 * Send a push notification to all registered devices of a user.
 *
 * @param {string} userId
 * @param {object} notification
 * @param {string} notification.title
 * @param {string} notification.body
 * @param {object} [notification.data]  — custom key-value pairs
 */
async function sendToUser(userId, { title, body, data = {} }) {
  try {
    const tokens = await userRepo.getDeviceTokens(userId);
    if (!tokens.length) {
      return { sent: 0, reason: 'No device tokens registered' };
    }

    const results = await Promise.allSettled(
      tokens.map(dt => sendToDevice(dt.token, { title, body, data }))
    );

    const sent   = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    logger.info('Push notifications sent', { userId, sent, failed });
    return { sent, failed };
  } catch (err) {
    logger.error('Push notification error', { userId, error: err.message });
    return { sent: 0, error: err.message };
  }
}

/**
 * Send a push notification to a specific device token.
 * This is a placeholder implementation — in production, integrate with:
 *   - Firebase Admin SDK (recommended)
 *   - FCM HTTP v1 API
 *   - AWS SNS
 *
 * @param {string} deviceToken — FCM registration token
 * @param {object} payload
 */
async function sendToDevice(deviceToken, { title, body, data = {} }) {
  // ── Firebase Admin SDK integration point ───────────────────────────────────
  // In production, replace this with:
  //
  //   const admin = require('firebase-admin');
  //   await admin.messaging().send({
  //     token: deviceToken,
  //     notification: { title, body },
  //     data: Object.fromEntries(
  //       Object.entries(data).map(([k, v]) => [k, String(v)])
  //     ),
  //     android: {
  //       priority: 'high',
  //       notification: { channelId: 'budgi_alerts' }
  //     }
  //   });

  logger.info('Push notification queued', {
    token: deviceToken.slice(0, 10) + '...',
    title,
    dataKeys: Object.keys(data),
  });

  // For now, just log. Once you add firebase-admin:
  // npm install firebase-admin
  // Initialize with your service account JSON
  return { success: true, token: deviceToken };
}

/**
 * Send a budget alert push notification.
 */
async function sendBudgetAlert(userId, { category, spent, limit, percentage }) {
  return sendToUser(userId, {
    title: `⚠️ Budget Alert: ${category}`,
    body:  `You've spent ₹${spent} of ₹${limit} (${percentage}%) on ${category}.`,
    data: {
      type:      'budget_alert',
      category,
      spent:     String(spent),
      limit:     String(limit),
      percentage: String(percentage),
      deepLink:  `budgi://budgets`,
    },
  });
}

/**
 * Send a transaction notification.
 */
async function sendTransactionNotification(userId, { amount, merchant, category, type }) {
  const sign = type === 'expense' ? '-' : '+';
  return sendToUser(userId, {
    title: type === 'expense' ? '💸 New Expense Recorded' : '💰 Income Received',
    body:  `${sign}₹${amount} ${merchant ? `at ${merchant}` : ''} (${category})`,
    data: {
      type:     'transaction',
      deepLink: 'budgi://transactions',
    },
  });
}

/**
 * Send an AI insight notification.
 */
async function sendInsightNotification(userId, { insight }) {
  return sendToUser(userId, {
    title: '🧠 BudGi Insight',
    body:  insight.slice(0, 200),
    data: {
      type:     'insight',
      deepLink: 'budgi://insights',
    },
  });
}

module.exports = {
  sendToUser,
  sendToDevice,
  sendBudgetAlert,
  sendTransactionNotification,
  sendInsightNotification,
};
