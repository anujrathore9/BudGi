package com.app.domain.usecase

import com.app.domain.model.AnalyticsSummary
import com.app.domain.model.Transaction
import com.app.presentation.viewmodel.DateFilter
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import javax.inject.Inject

class GetDashboardAnalyticsUseCase @Inject constructor() {
    fun invoke(
        transactions: List<Transaction>,
        dateFilter: DateFilter,
        totalBudget: Double
    ): AnalyticsSummary {
        val now = LocalDate.now()
        val (startDate, endDate) = when (dateFilter) {
            DateFilter.THIS_WEEK -> {
                val start = now.minusDays(now.dayOfWeek.value.toLong() % 7)
                start to start.plusDays(6)
            }
            DateFilter.THIS_MONTH -> {
                now.withDayOfMonth(1) to now.withDayOfMonth(now.lengthOfMonth())
            }
            DateFilter.LAST_MONTH -> {
                val lastMonth = now.minusMonths(1)
                lastMonth.withDayOfMonth(1) to lastMonth.withDayOfMonth(lastMonth.lengthOfMonth())
            }
            DateFilter.LAST_3_MONTHS -> {
                now.minusMonths(3).withDayOfMonth(1) to now.withDayOfMonth(now.lengthOfMonth())
            }
            DateFilter.LAST_6_MONTHS -> {
                now.minusMonths(6).withDayOfMonth(1) to now.withDayOfMonth(now.lengthOfMonth())
            }
            DateFilter.ALL_TIME -> LocalDate.MIN to LocalDate.MAX
        }

        val filteredTx = transactions.filter { tx ->
            val txDate = try {
                LocalDate.parse(tx.date, DateTimeFormatter.ISO_LOCAL_DATE)
            } catch (e: Exception) {
                // Fallback if date is not ISO_LOCAL_DATE
                Instant.ofEpochMilli(tx.timestamp).atZone(ZoneId.systemDefault()).toLocalDate()
            }
            !txDate.isBefore(startDate) && !txDate.isAfter(endDate)
        }

        val totalIncome = filteredTx.filter { it.type == "income" }.sumOf { it.amount }
        val totalSpending = filteredTx.filter { it.type == "expense" }.sumOf { it.amount }
        val categoryBreakdown = filteredTx
            .filter { it.type == "expense" }
            .groupBy { it.category }
            .mapValues { entry -> entry.value.sumOf { it.amount } }

        return AnalyticsSummary(
            monthlySpending = totalSpending,
            monthlyIncome = totalIncome,
            categoryBreakdown = categoryBreakdown,
            estimatedSavings = totalIncome - totalSpending,
            previousMonthSpending = 0.0, // Can be computed similarly if needed
            totalBudget = totalBudget
        )
    }
}
