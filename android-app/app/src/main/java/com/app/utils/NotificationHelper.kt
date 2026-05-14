package com.app.utils

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.app.R
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Helper for creating and showing local notifications.
 * Handles notification channels, permission checks, and event-based notifications.
 */
@Singleton
class NotificationHelper @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val notificationManager = NotificationManagerCompat.from(context)

    init {
        createChannels()
    }

    /**
     * Create all notification channels (required for Android 8.0+).
     */
    private fun createChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channels = listOf(
                NotificationChannel(
                    CHANNEL_BUDGET_ALERTS,
                    "Budget Alerts",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Notifications when you exceed or approach budget limits"
                },
                NotificationChannel(
                    CHANNEL_GOALS,
                    "Savings Goals",
                    NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "Goal progress updates and completion notifications"
                },
                NotificationChannel(
                    CHANNEL_AI_INSIGHTS,
                    "AI Insights",
                    NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "Smart financial insights and weekly summaries from BudGi AI"
                },
                NotificationChannel(
                    CHANNEL_GENERAL,
                    "General",
                    NotificationManager.IMPORTANCE_LOW
                ).apply {
                    description = "Sync status, app updates, and general notifications"
                }
            )
            val manager = context.getSystemService(NotificationManager::class.java)
            channels.forEach { manager.createNotificationChannel(it) }
        }
    }

    /**
     * Check if notification permission is granted (for Android 13+).
     */
    fun hasNotificationPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else true
    }

    /**
     * Show a budget exceeded notification.
     */
    fun showBudgetExceeded(category: String, spent: Double, limit: Double) {
        if (!hasNotificationPermission()) return

        val notification = NotificationCompat.Builder(context, CHANNEL_BUDGET_ALERTS)
            .setSmallIcon(R.drawable.budgi_logo)
            .setContentTitle("⚠️ Budget Exceeded: $category")
            .setContentText("You've spent ₹${"%,.0f".format(spent)} of your ₹${"%,.0f".format(limit)} $category budget")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .build()

        try {
            notificationManager.notify(NOTIFY_ID_BUDGET + category.hashCode(), notification)
        } catch (_: SecurityException) { /* Permission revoked */ }
    }

    /**
     * Show a general alert notification.
     */
    fun showAlert(type: String, message: String) {
        if (!hasNotificationPermission()) return

        val (title, channel) = when (type) {
            "budget_warning" -> "Budget Warning" to CHANNEL_BUDGET_ALERTS
            "budget_exceeded" -> "Budget Exceeded" to CHANNEL_BUDGET_ALERTS
            "goal_completed" -> "🎉 Goal Completed!" to CHANNEL_GOALS
            "goal_reminder" -> "Goal Reminder" to CHANNEL_GOALS
            "ai_insight" -> "💡 AI Insight" to CHANNEL_AI_INSIGHTS
            "weekly_summary" -> "📊 Weekly Summary" to CHANNEL_AI_INSIGHTS
            else -> "BudGi" to CHANNEL_GENERAL
        }

        val notification = NotificationCompat.Builder(context, channel)
            .setSmallIcon(R.drawable.budgi_logo)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .build()

        try {
            notificationManager.notify(NOTIFY_ID_ALERT + type.hashCode() + message.hashCode(), notification)
        } catch (_: SecurityException) { /* Permission revoked */ }
    }

    /**
     * Show a transaction added notification (for background SMS processing).
     */
    fun showTransactionAdded(merchant: String, amount: Double, type: String) {
        if (!hasNotificationPermission()) return

        val isExpense = type == "expense" || type == "debit"
        val emoji = if (isExpense) "💸" else "💰"
        val action = if (isExpense) "spent at" else "received from"

        val notification = NotificationCompat.Builder(context, CHANNEL_GENERAL)
            .setSmallIcon(R.drawable.budgi_logo)
            .setContentTitle("$emoji Transaction Detected")
            .setContentText("₹${"%,.0f".format(amount)} $action $merchant")
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setAutoCancel(true)
            .build()

        try {
            notificationManager.notify(
                NOTIFY_ID_TRANSACTION + (merchant.hashCode() + amount.toInt()),
                notification
            )
        } catch (_: SecurityException) { /* Permission revoked */ }
    }

    /**
     * Show sync status notification.
     */
    fun showSyncComplete(transactionCount: Int) {
        if (!hasNotificationPermission() || transactionCount == 0) return

        val notification = NotificationCompat.Builder(context, CHANNEL_GENERAL)
            .setSmallIcon(R.drawable.budgi_logo)
            .setContentTitle("✅ Sync Complete")
            .setContentText("$transactionCount new transactions synced")
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setAutoCancel(true)
            .build()

        try {
            notificationManager.notify(NOTIFY_ID_SYNC, notification)
        } catch (_: SecurityException) { /* Permission revoked */ }
    }

    companion object {
        const val CHANNEL_BUDGET_ALERTS = "budgi_budget_alerts"
        const val CHANNEL_GOALS = "budgi_goals"
        const val CHANNEL_AI_INSIGHTS = "budgi_insights"
        const val CHANNEL_GENERAL = "budgi_general"

        private const val NOTIFY_ID_BUDGET = 1000
        private const val NOTIFY_ID_ALERT = 2000
        private const val NOTIFY_ID_TRANSACTION = 3000
        private const val NOTIFY_ID_SYNC = 4000
    }
}
