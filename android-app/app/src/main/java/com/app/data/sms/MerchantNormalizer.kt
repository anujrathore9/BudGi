package com.app.data.sms

import java.util.Locale

/**
 * Smart merchant normalization engine.
 * Cleans merchant names and UPI IDs into a consistent fingerprint
 * for category learning lookups.
 *
 * Examples:
 *   "raj_kirana@ybl"        → "rajkirana"
 *   "RAJ KIRANA 123@paytm"  → "rajkirana"
 *   "paytmqr2810050501@paytm" → "paytmqr"
 *   "SWIGGY"                → "swiggy"
 */
object MerchantNormalizer {

    private val UPI_HANDLES = listOf(
        "@ybl", "@paytm", "@okaxis", "@okhdfcbank", "@okicici", "@oksbi",
        "@apl", "@ibl", "@axl", "@upi", "@kotak", "@icici", "@sbi",
        "@hdfcbank", "@axisbank", "@rbl", "@federal", "@idbi", "@boi",
        "@citi", "@indus", "@unionbank", "@pnb", "@canara", "@bob",
        "@allbank", "@hsbc", "@dbs", "@yes", "@sc", "@bandhan",
        "@jupiteraxis", "@freecharge", "@amazonpay", "@slice", "@niyoicici",
    )

    private val BUSINESS_SUFFIXES = Regex(
        """\b(private|pvt|ltd|limited|inc|corp|llp|llc)\b""",
        RegexOption.IGNORE_CASE
    )

    private val TRAILING_DIGITS = Regex("""\d{4,}$""")
    private val NON_ALPHANUMERIC = Regex("""[^a-z0-9]""")

    /**
     * Normalize a merchant name or UPI ID into a clean fingerprint.
     * Returns empty string if input is null/blank.
     */
    fun normalize(raw: String?): String {
        if (raw.isNullOrBlank()) return ""

        var cleaned = raw.lowercase(Locale.US).trim()

        // Strip UPI handles
        for (handle in UPI_HANDLES) {
            if (cleaned.endsWith(handle)) {
                cleaned = cleaned.substring(0, cleaned.length - handle.length)
                break
            }
        }

        // Remove business suffixes
        cleaned = BUSINESS_SUFFIXES.replace(cleaned, "")

        // Remove underscores, dots, hyphens, spaces
        cleaned = cleaned.replace(Regex("""[_.\-\s]"""), "")

        // Remove trailing long digit sequences (QR codes, ref numbers)
        cleaned = TRAILING_DIGITS.replace(cleaned, "")

        // Keep only alphanumeric
        cleaned = NON_ALPHANUMERIC.replace(cleaned, "")

        return cleaned.trim()
    }

    /**
     * Get the best merchant key to use for learning.
     * Prefers UPI ID over merchant name since it's more specific.
     */
    fun getBestKey(merchant: String?, upiId: String?): String {
        return when {
            !upiId.isNullOrBlank() -> upiId
            !merchant.isNullOrBlank() -> merchant
            else -> ""
        }
    }
}
