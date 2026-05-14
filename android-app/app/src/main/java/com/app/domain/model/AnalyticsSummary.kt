package com.app.domain.model

data class AnalyticsSummary(
    val monthlySpending: Double = 0.0,
    val monthlyIncome: Double = 0.0,
    val categoryBreakdown: Map<String, Double> = emptyMap(),
    val estimatedSavings: Double = 0.0,
    val previousMonthSpending: Double = 0.0,
    val totalBudget: Double = 0.0
) {
    val spendingChangePercentage: Double
        get() = if (previousMonthSpending > 0) {
            ((monthlySpending - previousMonthSpending) / previousMonthSpending) * 100
        } else 0.0

    val budgetProgress: Float
        get() = if (totalBudget > 0) (monthlySpending / totalBudget).toFloat() else 0f

    val savingsRate: Double
        get() = if (monthlyIncome > 0) ((monthlyIncome - monthlySpending) / monthlyIncome) * 100 else 0.0
}
