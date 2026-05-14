// src/jobs/cronJobs.js
/**
 * Cron Jobs — Scheduled background tasks
 *
 * Schedule:
 *  • Every day   06:00 IST  → run alert rules for all users
 *  • Every day   05:30 IST  → auto-create recurring transactions
 *  • Every Mon   08:00 IST  → generate weekly summaries
 *  • Every 1st   07:00 IST  → recompute health scores for all users
 *  • Every 6h              → detect recurring transactions
 */

'use strict';

const cron = require('node-cron');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const alertService   = require('../modules/alerts/services/alertService');
const { computeHealthScore } = require('../modules/ai/services/healthScoreService');
const { detectRecurring }    = require('../modules/analytics/services/predictionService');

let jobsStarted = false;

function startCronJobs() {
  if (jobsStarted) return;
  jobsStarted = true;

  console.log('[Cron] Starting scheduled jobs...');

  // ── Daily recurring transactions — 05:30 IST (00:00 UTC) ────────────────
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cron] Processing recurring transactions...');
    try {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      // Find recurring templates where the next occurrence is today or past
      const templates = await Transaction.find({
        isRecurring: true,
        recurringFrequency: { $ne: null },
        $or: [
          { recurringEndDate: null },
          { recurringEndDate: { $gte: today } },
        ],
      }).lean();

      let created = 0;
      for (const tpl of templates) {
        // Compute next date from last transaction with this recurringId
        const lastTx = await Transaction.findOne({
          recurringId: tpl.recurringId || tpl._id.toString(),
          userId: tpl.userId,
        }).sort({ date: -1 }).lean();

        const lastDate = lastTx ? new Date(lastTx.date) : new Date(tpl.date);
        const nextDate = computeNextDate(lastDate, tpl.recurringFrequency);

        if (nextDate <= today) {
          await Transaction.create({
            userId: tpl.userId,
            amount: tpl.amount,
            category: tpl.category,
            type: tpl.type,
            description: tpl.description,
            merchant: tpl.merchant,
            date: nextDate,
            source: 'manual',
            isRecurring: false,
            recurringId: tpl.recurringId || tpl._id.toString(),
          });
          created++;
        }
      }

      console.log(`[Cron] Recurring: ${created} transactions auto-created from ${templates.length} templates`);
    } catch (err) {
      console.error('[Cron] Recurring transaction error:', err.message);
    }
  }, { timezone: 'UTC' });

  // ── Daily alert rules — 06:00 IST (00:30 UTC) ──────────────────────────
  cron.schedule('30 0 * * *', async () => {
    console.log('[Cron] Running daily alert rules...');
    const users = await User.find({}, '_id').lean();
    const results = await Promise.allSettled(
      users.map(u => alertService.runAlertRules(u._id.toString()))
    );
    const total = results.reduce((s, r) => s + (r.value?.length || 0), 0);
    console.log(`[Cron] Daily alerts: ${total} alerts triggered for ${users.length} users`);
  }, { timezone: 'UTC' });

  // ── Weekly summary — Monday 08:00 IST (02:30 UTC) ──────────────────────
  cron.schedule('30 2 * * 1', async () => {
    console.log('[Cron] Generating weekly summaries...');
    const users = await User.find({}, '_id').lean();
    const results = await Promise.allSettled(
      users.map(u => alertService.generateWeeklySummary(u._id.toString()))
    );
    const sent = results.filter(r => r.status === 'fulfilled' && r.value).length;
    console.log(`[Cron] Weekly summaries: ${sent}/${users.length} generated`);
  }, { timezone: 'UTC' });

  // ── Monthly health scores — 1st of month 07:00 IST (01:30 UTC) ─────────
  cron.schedule('30 1 1 * *', async () => {
    console.log('[Cron] Recomputing health scores...');
    const users = await User.find({}, '_id').lean();
    const results = await Promise.allSettled(
      users.map(u => computeHealthScore(u._id.toString()))
    );
    const ok = results.filter(r => r.status === 'fulfilled').length;
    console.log(`[Cron] Health scores: ${ok}/${users.length} updated`);
  }, { timezone: 'UTC' });

  // ── Recurring detection — every 6 hours ─────────────────────────────────
  cron.schedule('0 */6 * * *', async () => {
    console.log('[Cron] Detecting recurring transactions...');
    const users = await User.find({}, '_id').lean();
    await Promise.allSettled(
      users.map(u => detectRecurring(u._id.toString()))
    );
    console.log(`[Cron] Recurring detection done for ${users.length} users`);
  }, { timezone: 'UTC' });

  // ── Nightly AI Copilot Briefing — 07:00 IST (01:30 UTC) ──────────────────
  cron.schedule('30 1 * * *', async () => {
    console.log('[Cron] Generating Nightly AI Copilot Briefings...');
    const users = await User.find({}, '_id').lean();
    const results = await Promise.allSettled(
      users.map(u => alertService.generateNightlyAIBriefing(u._id.toString()))
    );
    const ok = results.filter(r => r.status === 'fulfilled' && r.value).length;
    console.log(`[Cron] AI Briefings: ${ok}/${users.length} generated`);
  }, { timezone: 'UTC' });

  console.log('[Cron] All jobs scheduled.');
}

function computeNextDate(fromDate, frequency) {
  const d = new Date(fromDate);
  switch (frequency) {
    case 'daily':   d.setDate(d.getDate() + 1); break;
    case 'weekly':  d.setDate(d.getDate() + 7); break;
    case 'monthly': d.setMonth(d.getMonth() + 1); break;
    case 'yearly':  d.setFullYear(d.getFullYear() + 1); break;
  }
  return d;
}

module.exports = { startCronJobs };
