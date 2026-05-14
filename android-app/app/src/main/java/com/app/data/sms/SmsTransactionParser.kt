package com.app.data.sms

import com.app.domain.model.Transaction
import java.security.MessageDigest
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import java.util.regex.Pattern
import javax.inject.Inject
import javax.inject.Singleton

/**
 * SMS Classification result
 */
enum class SmsClassification {
    TRANSACTION,
    PROMOTIONAL,
    OTP,
    SERVICE,
    IGNORED
}

/**
 * Rich parsed SMS result with all extracted financial fields.
 */
data class ParsedSmsTransaction(
    val amount: Double,
    val type: String,             // "debit" or "credit"
    val category: String,
    val method: String,
    val merchant: String?,
    val upiId: String?,
    val referenceNumber: String?,
    val accountLast4: String?,
    val availableBalance: Double?,
    val transactionDate: Long,    // epoch millis — best date (body > sms timestamp)
    val smsDate: Long,            // original SMS timestamp from Android
    val sender: String,
    val rawSms: String
)

/**
 * Production-grade SMS transaction parser.
 *
 * Designed for Indian bank SMS formats (HDFC, SBI, ICICI, Axis, Kotak, etc.)
 * Supports: UPI, NEFT, IMPS, RTGS, ATM, Card, Wallet transactions.
 *
 * Key design decisions:
 * - Context-aware type detection: "Dr. from A/C ... and Cr. to merchant" = DEBIT
 * - Reference number is primary dedup key
 * - Date extracted from SMS body when available, falls back to SMS timestamp
 * - UPI ID extraction for merchant identification
 */
@Singleton
class SmsTransactionParser @Inject constructor(
    private val categoryClassifier: TransactionCategoryClassifier
) {
    // ── Amount patterns ─────────────────────────────────────────────────
    private val amountPatterns = listOf(
        // Rs.1,234.56 or Rs 1234 or Rs.57.00
        Pattern.compile("""(?:Rs\.?\s*|INR\s+|₹\s*)(\d{1,3}(?:,?\d{2,3})*(?:\.\d{1,2})?)""", Pattern.CASE_INSENSITIVE),
        // "debited INR 500" or "credited Rs.1234"
        Pattern.compile("""(?:debited|credited|paid|received|sent|transferred)\s*(?:for\s*)?(?:Rs\.?\s*|INR\s+|₹\s*)(\d{1,3}(?:,?\d{2,3})*(?:\.\d{1,2})?)""", Pattern.CASE_INSENSITIVE),
        // "amt: Rs.1234"
        Pattern.compile("""(?:amt|amount|txn\s*amt)[:\s]*(?:Rs\.?\s*|INR\s+|₹\s*)?(\d{1,3}(?:,?\d{2,3})*(?:\.\d{1,2})?)""", Pattern.CASE_INSENSITIVE)
    )

    // ── Reference number ────────────────────────────────────────────────
    private val refPattern = Pattern.compile(
        """(?:Ref[:\s.]*|UPI\s*(?:Ref|ID)?[:\s]*|Txn\s*(?:No\.?\s*)?[:\s]*)(\d{9,20})""",
        Pattern.CASE_INSENSITIVE
    )

    // ── UPI ID ──────────────────────────────────────────────────────────
    private val upiIdPattern = Pattern.compile(
        """(?:Cr\.\s*to\s+|paid\s+to\s+|to\s+VPA\s+|VPA\s+)?([a-zA-Z0-9._-]+@[a-zA-Z]{2,20})""",
        Pattern.CASE_INSENSITIVE
    )

    // ── Account number (last 4-6 digits) ────────────────────────────────
    private val accountPattern = Pattern.compile(
        """(?:A/C|AC|account|acct|card)\s*(?:no\.?\s*)?[*Xx.]*(\d{4,6})""",
        Pattern.CASE_INSENSITIVE
    )

    // ── Available balance ───────────────────────────────────────────────
    private val balancePattern = Pattern.compile(
        """(?:AvlBal|Avl\s*Bal|Available\s*Balance|Bal|balance)[:\s]*(?:Rs\.?\s*|INR\s*|₹\s*)(\d{1,3}(?:,?\d{2,3})*(?:\.\d{1,2})?)""",
        Pattern.CASE_INSENSITIVE
    )

    // ── Date from SMS body ──────────────────────────────────────────────
    // Format: (2026:05:14 01:51:22) or 2026:05:14
    private val bodyDatePatternYMD = Pattern.compile(
        """\(?(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2}):(\d{2})\)?"""
    )
    // Format: dd-MM-yyyy or dd/MM/yyyy
    private val bodyDatePatternDMY = Pattern.compile(
        """(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})"""
    )
    // Format: dd MMM yyyy (28 Apr 2025)
    private val bodyDatePatternNamed = Pattern.compile(
        """(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*'?(\d{2,4})""",
        Pattern.CASE_INSENSITIVE
    )

    // ── Context pattern: "Dr. from A/C ... and Cr. to ..." ──────────────
    // This is a DEBIT pattern — money leaving user's account
    private val drCrContextPattern = Pattern.compile(
        """Dr\.?\s+from\s+A/C.*?(?:and\s+)?Cr\.?\s+to\s+""",
        Pattern.CASE_INSENSITIVE
    )

    // ── "Cr. in A/C" pattern — money entering user's account ────────────
    private val crInAccountPattern = Pattern.compile(
        """Cr\.?\s+in\s+A/C""",
        Pattern.CASE_INSENSITIVE
    )

    // ── Duplicate tracking ──────────────────────────────────────────────
    private val processedHashes = mutableSetOf<String>()

    /**
     * Parse an SMS body into a ParsedSmsTransaction, or null if not a real transaction.
     */
    fun parse(body: String, sender: String, timestamp: Long): ParsedSmsTransaction? {
        val trimmed = body.trim()
        if (trimmed.length < 15) return null

        // 1. Classify
        val classification = classify(trimmed, sender)
        if (classification != SmsClassification.TRANSACTION) return null

        // 2. Extract amount
        val amount = extractAmount(trimmed) ?: return null
        if (amount < 1.0 || amount > 10_000_000.0) return null

        // 3. Extract reference number (primary dedup key)
        val refNumber = extractRefNumber(trimmed)

        // 4. Dedup check using reference number or hash
        val dedupKey = if (!refNumber.isNullOrBlank()) {
            "ref:$refNumber"
        } else {
            computeHash(sender, amount, timestamp)
        }
        if (!processedHashes.add(dedupKey)) return null

        // 5. Determine transaction type (context-aware)
        val type = detectTransactionType(trimmed)
            ?: return null // Can't determine type → skip

        // 6. Extract other fields
        val upiId = extractUpiId(trimmed)
        val accountLast4 = extractAccountNumber(trimmed)
        val balance = extractBalance(trimmed)
        val bodyDate = extractDateFromBody(trimmed)

        // 7. Determine payment method
        val normalized = trimmed.lowercase(Locale.US)
        val method = detectPaymentMethod(normalized)

        // 8. Extract merchant
        val merchant = extractMerchant(trimmed, upiId)

        // 9. Classify category
        val category = categoryClassifier.classify(normalized, upiId, merchant)

        // 10. Best date: prefer SMS body date, fall back to Android timestamp
        val transactionDate = bodyDate ?: timestamp

        return ParsedSmsTransaction(
            amount = amount,
            type = type,
            category = category,
            method = method,
            merchant = merchant,
            upiId = upiId,
            referenceNumber = refNumber,
            accountLast4 = accountLast4,
            availableBalance = balance,
            transactionDate = transactionDate,
            smsDate = timestamp,
            sender = sender,
            rawSms = trimmed.take(500)
        )
    }

    /**
     * Classify an SMS message.
     */
    fun classify(body: String, sender: String): SmsClassification {
        val text = body.lowercase(Locale.US)

        // OTP — highest priority rejection
        if (OTP_KEYWORDS.any { text.contains(it) }) return SmsClassification.OTP

        // Promotional — but only if no strong transaction signal
        if (hasStrongPromoSignal(text) && !hasStrongTransactionSignal(text)) {
            return SmsClassification.PROMOTIONAL
        }

        // Service messages without amounts
        if (SERVICE_KEYWORDS.any { text.contains(it) } && !hasTransactionAmount(body)) {
            return SmsClassification.SERVICE
        }

        // Must have BOTH amount AND transaction action
        if (hasTransactionAmount(body) && hasStrongTransactionSignal(text)) {
            return SmsClassification.TRANSACTION
        }

        return SmsClassification.IGNORED
    }

    // ── Private helpers ─────────────────────────────────────────────────

    private fun extractAmount(body: String): Double? {
        for (pattern in amountPatterns) {
            val matcher = pattern.matcher(body)
            if (matcher.find()) {
                val raw = matcher.group(1)?.replace(",", "")?.toDoubleOrNull()
                if (raw != null && raw > 0) return raw
            }
        }
        return null
    }

    private fun extractRefNumber(body: String): String? {
        val matcher = refPattern.matcher(body)
        return if (matcher.find()) matcher.group(1) else null
    }

    private fun extractUpiId(body: String): String? {
        val matcher = upiIdPattern.matcher(body)
        if (matcher.find()) {
            val id = matcher.group(1)
            // Validate it looks like a real UPI ID (not an email)
            if (id != null && !id.contains("gmail") && !id.contains("yahoo")
                && !id.contains("hotmail") && !id.contains("outlook")
                && id.length >= 5 && id.length <= 50
            ) {
                return id.lowercase(Locale.US)
            }
        }
        return null
    }

    private fun extractAccountNumber(body: String): String? {
        val matcher = accountPattern.matcher(body)
        return if (matcher.find()) matcher.group(1) else null
    }

    private fun extractBalance(body: String): Double? {
        val matcher = balancePattern.matcher(body)
        if (matcher.find()) {
            return matcher.group(1)?.replace(",", "")?.toDoubleOrNull()
        }
        return null
    }

    private fun extractDateFromBody(body: String): Long? {
        // Try YYYY:MM:DD HH:mm:ss format first (most specific, found in HDFC SMS)
        val ymdMatcher = bodyDatePatternYMD.matcher(body)
        if (ymdMatcher.find()) {
            try {
                val sdf = SimpleDateFormat("yyyy:MM:dd HH:mm:ss", Locale.US)
                sdf.timeZone = TimeZone.getTimeZone("Asia/Kolkata")
                val dateStr = "${ymdMatcher.group(1)}:${ymdMatcher.group(2)}:${ymdMatcher.group(3)} " +
                        "${ymdMatcher.group(4)}:${ymdMatcher.group(5)}:${ymdMatcher.group(6)}"
                val date = sdf.parse(dateStr)
                if (date != null && isReasonableDate(date)) return date.time
            } catch (_: Exception) { }
        }

        // Try dd/MM/yyyy or dd-MM-yyyy
        val dmyMatcher = bodyDatePatternDMY.matcher(body)
        if (dmyMatcher.find()) {
            try {
                val day = dmyMatcher.group(1)!!.toInt()
                val month = dmyMatcher.group(2)!!.toInt()
                val year = dmyMatcher.group(3)!!.toInt()
                if (day in 1..31 && month in 1..12 && year in 2020..2030) {
                    val sdf = SimpleDateFormat("dd-MM-yyyy", Locale.US)
                    sdf.timeZone = TimeZone.getTimeZone("Asia/Kolkata")
                    val date = sdf.parse("$day-$month-$year")
                    if (date != null && isReasonableDate(date)) return date.time
                }
            } catch (_: Exception) { }
        }

        // Try dd MMM yyyy
        val namedMatcher = bodyDatePatternNamed.matcher(body)
        if (namedMatcher.find()) {
            try {
                val dateStr = "${namedMatcher.group(1)} ${namedMatcher.group(2)} ${namedMatcher.group(3)}"
                val sdf = SimpleDateFormat("d MMM yyyy", Locale.US)
                sdf.timeZone = TimeZone.getTimeZone("Asia/Kolkata")
                val date = sdf.parse(dateStr)
                if (date != null && isReasonableDate(date)) return date.time
            } catch (_: Exception) { }
        }

        return null
    }

    private fun isReasonableDate(date: Date): Boolean {
        val now = System.currentTimeMillis()
        val sixMonthsAgo = now - (180L * 24 * 60 * 60 * 1000)
        val oneDayAhead = now + (24L * 60 * 60 * 1000)
        return date.time in sixMonthsAgo..oneDayAhead
    }

    /**
     * Context-aware transaction type detection.
     *
     * KEY INSIGHT: In Indian bank SMS:
     * - "Rs.57.00 Dr. from A/C ... and Cr. to merchant" = DEBIT (money left user's account)
     * - "Rs.25000 Cr. in A/C ... from EMPLOYER" = CREDIT (money entered user's account)
     *
     * We must check the CONTEXT, not just isolated keywords.
     */
    private fun detectTransactionType(body: String): String? {
        // Check contextual patterns FIRST (highest accuracy)
        if (drCrContextPattern.matcher(body).find()) return "debit"
        if (crInAccountPattern.matcher(body).find()) return "credit"

        val lower = body.lowercase(Locale.US)

        // Check debit keywords FIRST (more common, prevents false positives)
        if (DEBIT_KEYWORDS.any { lower.contains(it) }) return "debit"
        if (CREDIT_KEYWORDS.any { lower.contains(it) }) return "credit"

        return null
    }

    private fun detectPaymentMethod(normalized: String): String {
        return when {
            normalized.contains("upi") || normalized.contains("@") -> "UPI"
            normalized.contains("neft") -> "NEFT"
            normalized.contains("rtgs") -> "RTGS"
            normalized.contains("imps") -> "IMPS"
            normalized.contains("atm") -> "ATM"
            normalized.contains("card") || normalized.contains("pos") -> "Card"
            normalized.contains("wallet") || normalized.contains("paytm") || normalized.contains("phonepe") -> "Wallet"
            else -> "Bank Transfer"
        }
    }

    /**
     * Extract merchant name. Tries UPI ID first, then text patterns.
     */
    private fun extractMerchant(body: String, upiId: String?): String? {
        // Extract from UPI ID: "zepto.payu@hdfcbank" → "Zepto"
        if (!upiId.isNullOrBlank()) {
            val upiMerchant = extractMerchantFromUpiId(upiId)
            if (upiMerchant != null) return upiMerchant
        }

        val lower = body.lowercase(Locale.US)

        // Try: "Cr. to MERCHANT" or "to MERCHANT"
        val toPatterns = listOf(
            Pattern.compile("""(?:Cr\.?\s+to|paid\s+to|sent\s+to|transferred\s+to|to)\s+([A-Za-z0-9@._\-]+(?:\s+[A-Za-z0-9@._\-]+)?)""", Pattern.CASE_INSENSITIVE),
            Pattern.compile("""(?:from)\s+([A-Z][A-Za-z0-9\s&'.\-]{2,30}?)(?:\s*\.|\s*$)""", Pattern.CASE_INSENSITIVE),
            Pattern.compile("""(?:via\s+NEFT\s+from|from)\s+([A-Z][A-Za-z0-9\s&'.\-]{2,40}?)(?:\s*\.)""", Pattern.CASE_INSENSITIVE)
        )

        for (pattern in toPatterns) {
            val matcher = pattern.matcher(body)
            if (matcher.find()) {
                val merchant = matcher.group(1)?.trim()
                if (merchant != null && merchant.length > 1
                    && !NOISE_WORDS.contains(merchant.lowercase(Locale.US))
                    && !merchant.matches(Regex("""^\d+$"""))
                ) {
                    return merchant.replaceFirstChar { it.uppercase() }
                }
            }
        }
        return null
    }

    /**
     * Extract a human-readable merchant name from a UPI ID.
     * Examples:
     *   zepto.payu@hdfcbank → Zepto
     *   ekart@axl → Ekart
     *   q268644370@ybl → null (not a recognizable merchant)
     */
    private fun extractMerchantFromUpiId(upiId: String): String? {
        val localPart = upiId.substringBefore("@")
        // Skip if it's just numbers (personal UPI IDs like phone numbers)
        if (localPart.matches(Regex("""^\d+$"""))) return null
        if (localPart.length < 2) return null

        // Remove common suffixes like ".payu", ".razorpay"
        val cleaned = localPart
            .replace(Regex("""\.(payu|razorpay|payments?|pay|merchant|upi)$""", RegexOption.IGNORE_CASE), "")
            .replace(".", " ")
            .replace("-", " ")
            .replace("_", " ")
            .trim()

        if (cleaned.isBlank() || cleaned.length < 2) return null
        return cleaned.replaceFirstChar { it.uppercase() }
    }

    private fun hasTransactionAmount(body: String): Boolean {
        return amountPatterns.any { it.matcher(body).find() }
    }

    /**
     * Check for strong transaction signals — keywords that almost certainly
     * indicate a real financial transaction.
     */
    private fun hasStrongTransactionSignal(text: String): Boolean {
        return TRANSACTION_ACTION_KEYWORDS.any { text.contains(it) }
    }

    private fun hasStrongPromoSignal(text: String): Boolean {
        return PROMO_KEYWORDS.any { text.contains(it) }
    }

    private fun computeHash(sender: String, amount: Double, timestamp: Long): String {
        // Round timestamp to nearest 2 minutes for near-duplicate detection
        val rounded = (timestamp / 120000) * 120000
        val input = "$sender|${"%.2f".format(amount)}|$rounded"
        val md = MessageDigest.getInstance("SHA-256")
        return md.digest(input.toByteArray()).joinToString("") { "%02x".format(it) }.take(20)
    }

    fun clearProcessedHashes() {
        processedHashes.clear()
    }

    companion object {
        // ── Transaction action keywords (ANY of these → likely transaction) ──
        private val TRANSACTION_ACTION_KEYWORDS = listOf(
            // Dr/Cr notation (Indian banks)
            "dr.", "dr ", "cr.", "cr ",
            "dr. from", "cr. to", "cr. in",
            // Standard keywords
            "debited", "credited", "withdrawn", "transferred",
            "paid", "received", "purchase", "payment",
            "debit", "credit", "withdrawal", "txn",
            "transaction", "spent", "deposited", "refund",
            // Account references
            "a/c", "avlbal", "avl bal", "available balance"
        )

        private val DEBIT_KEYWORDS = listOf(
            // Dr notation — MUST be checked before "cr" keywords
            "dr.", "dr ", "debited", "debit", "withdrawn", "spent",
            "paid", "purchase", "payment", "sent to",
            "transferred to", "withdrawal"
        )

        private val CREDIT_KEYWORDS = listOf(
            // Cr in account context
            "cr. in", "credited", "received", "deposited",
            "refund", "reversed", "salary",
            "transferred from", "neft from", "imps from"
        )

        private val OTP_KEYWORDS = listOf(
            "otp", "one time password", "verification code",
            "do not share", "don't share", "valid for",
            "expires in", "one-time", "verify your",
            "security code", "2fa", "two factor",
            "login code", "authenticate"
        )

        private val PROMO_KEYWORDS = listOf(
            "pre-approved", "preapproved", "loan offer", "apply now",
            "instant loan", "personal loan", "home loan", "credit limit increase",
            "credit limit", "pre-qualified", "loan amount",
            "get loan", "loan up to", "loan upto",
            "emi offer", "0% emi", "no-cost emi", "easy emi",
            "cashback offer", "reward points", "bonus",
            "win ", "winner", "lucky", "contest", "prize",
            "limited time", "limited period", "special offer", "exclusive offer",
            "hurry", "last chance", "don't miss", "grab now",
            "offer valid", "offer ends", "use code", "coupon",
            "promo code", "discount", "% off", "flat off",
            "subscribe", "upgrade now", "activate now", "unlock",
            "click here", "click now", "tap here",
            "bit.ly", "tinyurl", "goo.gl", "download app",
            "selected for", "congratulations", "congrats",
            "complimentary", "gift card",
            "invest now", "insurance plan", "start sip", "tax saving"
        )

        private val SERVICE_KEYWORDS = listOf(
            "mandate", "standing instruction", "auto-debit registered",
            "deregistered", "registered for", "linked", "de-linked",
            "blocked", "unblocked", "activated", "deactivated",
            "card blocked", "new card", "card dispatched",
            "statement ready", "statement generated", "bill generated",
            "minimum due", "bill due", "due date",
            "kyc", "pan update", "aadhaar", "aadhar",
            "nominee", "update your", "complete your",
            "dear customer", "dear user", "important notice"
        )

        private val NOISE_WORDS = setOf(
            "a", "an", "the", "to", "from", "for", "of", "in", "on",
            "your", "bank", "account", "card", "upi", "neft", "imps",
            "and", "is", "was", "has", "been", "ref", "avlbal"
        )
    }
}
