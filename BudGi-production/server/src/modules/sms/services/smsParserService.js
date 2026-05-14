// modules/sms/services/smsParserService.js
//
// Production-grade SMS parser for Indian bank/UPI transaction messages.
// Handles: HDFC, SBI, ICICI, Axis, Kotak, Paytm, PhonePe, GPay, etc.
//
// Key formats supported:
// - "Rs.57.00 Dr. from A/C XXXXXX1052 and Cr. to merchant@bank"
// - "Rs.25000.00 Cr. in A/C XXXXX1052 via NEFT from EMPLOYER"
// - Standard debited/credited messages from all Indian banks
//
// Exports:
//   parseSMS(smsText, senderAddress?, timestamp?)  → { parsed, transaction } | { parsed, reason }
//   parseSMSBatch(messages)                        → { transactions, failed, total }

'use strict';

const { categorizeTransaction } = require('../../ai/services/aiService');

// ─────────────────────────────────────────────────────────────────────────────
// Amount extraction patterns
// ─────────────────────────────────────────────────────────────────────────────

const AMOUNT_PATTERNS = [
  // Rs.1,234.56 or Rs 1234 or INR 1,234.00 or ₹500
  /(?:Rs\.?\s*|INR\s+|₹\s*)([\d,]+(?:\.\d{1,2})?)/i,
  // debited/credited with Rs.1234
  /(?:debited|credited|paid|received|sent|transferred)\s*(?:for\s*)?(?:Rs\.?\s*|INR\s+|₹\s*)([\d,]+(?:\.\d{1,2})?)/i,
  // 1234.00 debited/credited
  /([\d,]+(?:\.\d{1,2})?)\s*(?:debited|credited|paid|received)/i,
  // amt: Rs.1234
  /(?:amt|amount|txn\s*amt)[:\s]*(?:Rs\.?\s*|INR\s+|₹\s*)?([\d,]+(?:\.\d{1,2})?)/i,
];

// ─────────────────────────────────────────────────────────────────────────────
// Transaction type detection — context-aware
// ─────────────────────────────────────────────────────────────────────────────

// Context pattern: "Dr. from A/C ... and Cr. to merchant" = DEBIT
const DR_CR_CONTEXT_REGEX = /Dr\.?\s+from\s+A\/C.*?(?:and\s+)?Cr\.?\s+to\s+/i;
// Context pattern: "Cr. in A/C ... from EMPLOYER" = CREDIT
const CR_IN_ACCOUNT_REGEX = /Cr\.?\s+in\s+A\/C/i;

const DEBIT_KEYWORDS  = ['debited', 'debit', 'spent', 'paid', 'payment', 'purchase', 'sent', 'withdrawn', 'withdrawal', 'transferred to', 'txn at', 'dr.', 'dr '];
const CREDIT_KEYWORDS = ['credited', 'cr. in', 'received', 'refund', 'cashback received', 'salary', 'transferred from', 'deposited', 'neft from', 'imps from'];

function detectType(text) {
  // Check context patterns FIRST (highest accuracy for Indian bank SMS)
  if (DR_CR_CONTEXT_REGEX.test(text)) return 'expense';
  if (CR_IN_ACCOUNT_REGEX.test(text)) return 'income';

  const lower = text.toLowerCase();
  // Check debit keywords FIRST (more common)
  for (const kw of DEBIT_KEYWORDS) {
    if (lower.includes(kw)) return 'expense';
  }
  for (const kw of CREDIT_KEYWORDS) {
    if (lower.includes(kw)) return 'income';
  }
  return 'expense'; // default to expense
}

// ─────────────────────────────────────────────────────────────────────────────
// Merchant / payee extraction
// ─────────────────────────────────────────────────────────────────────────────

const MERCHANT_PATTERNS = [
  // "Cr. to merchant@bank" (UPI ID as merchant)
  /Cr\.?\s+to\s+([a-zA-Z0-9._-]+@[a-zA-Z]{2,20})/i,
  // "at MERCHANT" or "to MERCHANT" or "from MERCHANT"
  /(?:at|to|from|@)\s+([A-Z][A-Za-z0-9\s&'.\-]{2,30}?)(?:\s+(?:on|ref|upi|via|txn|ac|a\/c|\d))/i,
  // UPI: "paid to MERCHANT via"
  /paid\s+to\s+([A-Za-z0-9\s&'.\-]{3,30}?)(?:\s+(?:via|upi|on|ref))/i,
  // "VPA merchant@bank" → extract merchant
  /VPA\s+([a-zA-Z0-9._]+)@/i,
  // "Info: MERCHANT"
  /info[:\s]+([A-Za-z0-9\s&'.\-]{3,40}?)(?:\.|$)/i,
  // "transferred to MERCHANT"
  /transferred?\s+to\s+([A-Za-z0-9\s&'.\-]{3,30})/i,
  // "via NEFT from EMPLOYER NAME."
  /via\s+NEFT\s+from\s+([A-Za-z0-9\s&'.\-]{3,50}?)(?:\s*\.)/i,
];

function extractMerchant(text) {
  for (const pattern of MERCHANT_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      let merchant = match[1].trim();
      // Clean up trailing noise
      merchant = merchant.replace(/\s*(on|ref|upi|via|txn|Ref).*$/i, '').trim();
      if (merchant.length >= 2 && merchant.length <= 50) return merchant;
    }
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// UPI ID extraction
// ─────────────────────────────────────────────────────────────────────────────

function extractUpiId(text) {
  const match = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z]{2,20})/i);
  if (match) {
    const id = match[1].toLowerCase();
    // Skip email addresses
    if (/gmail|yahoo|hotmail|outlook|rediffmail/.test(id)) return null;
    if (id.length >= 5 && id.length <= 50) return id;
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Reference number extraction
// ─────────────────────────────────────────────────────────────────────────────

function extractRefNumber(text) {
  const match = text.match(/(?:Ref[:\s.]*|UPI\s*(?:Ref|ID)?[:\s]*|Txn\s*(?:No\.?\s*)?[:\s]*)(\d{9,20})/i);
  return match ? match[1] : null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Available balance extraction
// ─────────────────────────────────────────────────────────────────────────────

function extractBalance(text) {
  const match = text.match(/(?:AvlBal|Avl\s*Bal|Available\s*Balance|Bal|balance)[:\s]*(?:Rs\.?\s*|INR\s*|₹\s*)([\d,]+(?:\.\d{1,2})?)/i);
  if (match) {
    return parseFloat(match[1].replace(/,/g, ''));
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Date extraction — fixed to avoid matching reference numbers
// ─────────────────────────────────────────────────────────────────────────────

const DATE_PATTERNS = [
  // YYYY:MM:DD HH:mm:ss (found in HDFC SMS inside parentheses)
  /\((\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2}):(\d{2})\)/,
  // dd MMM yyyy (e.g., 28 Apr 2025)
  /(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*'?(\d{2,4})/i,
  // dd-MM-yyyy or dd/MM/yyyy — ONLY match if preceded by whitespace/start or 'on'
  /(?:^|on\s+|dated?\s+)(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/i,
];

const MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function extractDate(text) {
  // Try YYYY:MM:DD HH:mm:ss first (most specific, HDFC format)
  const ymdMatch = text.match(DATE_PATTERNS[0]);
  if (ymdMatch) {
    const year  = parseInt(ymdMatch[1]);
    const month = parseInt(ymdMatch[2]) - 1;
    const day   = parseInt(ymdMatch[3]);
    const hour  = parseInt(ymdMatch[4]);
    const min   = parseInt(ymdMatch[5]);
    const sec   = parseInt(ymdMatch[6]);
    if (year >= 2020 && year <= 2030 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      // Create date in IST (UTC+5:30)
      const d = new Date(Date.UTC(year, month, day, hour - 5, min - 30, sec));
      return d;
    }
  }

  // Try "dd MMM yyyy"
  const namedMatch = text.match(DATE_PATTERNS[1]);
  if (namedMatch) {
    const day   = parseInt(namedMatch[1]);
    const month = MONTH_MAP[namedMatch[2].toLowerCase().slice(0, 3)];
    let year    = parseInt(namedMatch[3]);
    if (year < 100) year += 2000;
    if (month !== undefined && day >= 1 && day <= 31) {
      return new Date(Date.UTC(year, month, day));
    }
  }

  // Try numeric dd/mm/yyyy — with context check to avoid matching ref numbers
  const numMatch = text.match(DATE_PATTERNS[2]);
  if (numMatch) {
    const day   = parseInt(numMatch[1]);
    const month = parseInt(numMatch[2]) - 1;
    let year    = parseInt(numMatch[3]);
    if (year < 100) year += 2000;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31 && year >= 2020 && year <= 2030) {
      return new Date(Date.UTC(year, month, day));
    }
  }

  // Fallback to today
  return new Date();
}

// ─────────────────────────────────────────────────────────────────────────────
// Account number extraction (last 4-6 digits)
// ─────────────────────────────────────────────────────────────────────────────

function extractAccount(text) {
  const match = text.match(/(?:A\/C|AC|account|acct|card)\s*(?:no\.?\s*)?[*Xx.]*(\d{4,6})/i);
  return match ? match[1] : null;
}

// ─────────────────────────────────────────────────────────────────────────────
// OTP / Promotional / Transaction detection
// ─────────────────────────────────────────────────────────────────────────────

const OTP_REGEX = /\bOTP\b|\bverification\b|\bverify\b|\bone.?time\s+password\b|\bsecurity code\b|\b2fa\b/i;
const PROMO_REGEX = /\b(?:pre-?approved|loan offer|apply now|instant loan|personal loan|credit limit|emi offer|cashback offer|reward points|limited time|special offer|exclusive offer|hurry|last chance|don't miss|click here|download app|congratulations|winner|gift card|subscribe|upgrade|invest now|insurance plan|start sip)\b/i;
const TRANSACTION_SIGNAL_REGEX = /\b(?:Dr\.|Cr\.|debited|credited|withdrawn|transferred|paid|received|purchase|payment|debit|credit|withdrawal|txn|transaction|spent|deposited|refund|A\/C|AvlBal|Avl Bal|available balance)\b/i;

// ─────────────────────────────────────────────────────────────────────────────
// Main parser
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Parse a single SMS message into a transaction object.
 */
async function parseSMS(smsText, sender = '', timestamp = null) {
  if (!smsText || typeof smsText !== 'string' || smsText.length < 15) {
    return { parsed: false, reason: 'SMS text too short or missing' };
  }

  const text = smsText.trim();

  // Skip OTP messages
  if (OTP_REGEX.test(text)) {
    return { parsed: false, reason: 'OTP/verification message — skipped' };
  }

  // Skip promotional if no transaction signal
  if (PROMO_REGEX.test(text) && !TRANSACTION_SIGNAL_REGEX.test(text)) {
    return { parsed: false, reason: 'Promotional message — skipped' };
  }

  // Must have a transaction signal
  if (!TRANSACTION_SIGNAL_REGEX.test(text)) {
    return { parsed: false, reason: 'No transaction signal found' };
  }

  // Extract amount
  let amount = null;
  for (const pattern of AMOUNT_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      amount = parseFloat(match[1].replace(/,/g, ''));
      if (amount > 0) break;
    }
  }

  if (!amount || amount <= 0) {
    return { parsed: false, reason: 'No valid amount found in SMS' };
  }

  // Extract all fields
  const type        = detectType(text);
  const merchant    = extractMerchant(text);
  const upiId       = extractUpiId(text);
  const refNumber   = extractRefNumber(text);
  const balance     = extractBalance(text);
  const account     = extractAccount(text);
  const date        = timestamp ? new Date(timestamp) : extractDate(text);
  const smsBodyDate = extractDate(text);

  const description = merchant
    ? `${type === 'income' ? 'Received from' : 'Payment to'} ${merchant}`
    : text.slice(0, 120);

  // AI categorization
  let category = null;
  try {
    const result = await categorizeTransaction(merchant || upiId || description);
    category = result.category;
  } catch {
    category = 'Other';
  }

  return {
    parsed: true,
    transaction: {
      amount,
      type,
      category:        category || 'Other',
      description:     description.slice(0, 300),
      merchant:        (merchant || '').slice(0, 120),
      date:            date.toISOString(),
      source:          'sms',
      upiId:           upiId || null,
      referenceNumber: refNumber || null,
      accountLast4:    account || null,
      availableBalance: balance || null,
      smsBodyDate:     smsBodyDate ? smsBodyDate.toISOString() : null,
      sender:          sender || null,
      rawSms:          text.slice(0, 500),
    },
  };
}

/**
 * Parse a batch of SMS messages.
 */
async function parseSMSBatch(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { transactions: [], failed: [], total: 0 };
  }

  const cap = Math.min(messages.length, 200); // max 200 SMS per batch (up from 100)
  const transactions = [];
  const failed = [];

  for (let i = 0; i < cap; i++) {
    const msg = messages[i];
    try {
      const result = await parseSMS(msg.text || msg.body, msg.sender || msg.address, msg.timestamp || msg.date);
      if (result.parsed) {
        transactions.push(result.transaction);
      } else {
        failed.push({ index: i, reason: result.reason, preview: (msg.text || msg.body || '').slice(0, 80) });
      }
    } catch (err) {
      failed.push({ index: i, reason: err.message, preview: (msg.text || msg.body || '').slice(0, 80) });
    }
  }

  return { transactions, failed, total: messages.length };
}

module.exports = { parseSMS, parseSMSBatch };
