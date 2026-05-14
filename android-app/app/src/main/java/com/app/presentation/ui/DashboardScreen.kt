package com.app.presentation.ui

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.HistoryEdu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.QrCodeScanner
import androidx.compose.material.icons.filled.Sync
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.windowsizeclass.WindowSizeClass
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import com.app.R
import com.app.presentation.ui.theme.*
import com.app.presentation.viewmodel.DashboardUiState
import com.app.presentation.viewmodel.DateFilter
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.ReceiptLong
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    windowSizeClass: WindowSizeClass,
    state: DashboardUiState,
    smsPermissionGranted: Boolean,
    onRequestPermission: () -> Unit,
    onReadSmsClicked: () -> Unit,
    onSeeAllTransactions: () -> Unit,
    onNavigateToAIChat: () -> Unit = {},
    onNavigateToNotifications: () -> Unit = {},
    onDateFilterChanged: (DateFilter) -> Unit
) {
    val isExpanded = windowSizeClass.widthSizeClass == WindowWidthSizeClass.Expanded
    
    Scaffold(
        modifier = Modifier
            .background(MaterialTheme.colorScheme.background)
            .navigationBarsPadding(),
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                BudGiLogo()
                IconButton(onClick = onNavigateToNotifications) {
                    Icon(
                        imageVector = Icons.Outlined.Notifications,
                        contentDescription = "Notifications",
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }
            }
        },
        floatingActionButton = {
            Column(
                horizontalAlignment = Alignment.End,
                verticalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)
            ) {
                // Secondary FAB for SMS Sync
                SmallFloatingActionButton(
                    onClick = {
                        if (smsPermissionGranted) onReadSmsClicked() else onRequestPermission()
                    },
                    containerColor = MaterialTheme.colorScheme.secondaryContainer,
                    contentColor = MaterialTheme.colorScheme.onSecondaryContainer,
                    shape = CircleShape
                ) {
                    val infiniteTransition = rememberInfiniteTransition(label = "sync_spin")
                    val rotation by infiniteTransition.animateFloat(
                        initialValue = 0f,
                        targetValue = if (state.syncing) 360f else 0f,
                        animationSpec = infiniteRepeatable(
                            animation = tween(1000, easing = LinearEasing),
                            repeatMode = RepeatMode.Restart
                        ),
                        label = "spin"
                    )

                    Icon(
                        imageVector = Icons.Default.Sync,
                        contentDescription = "Sync SMS",
                        modifier = Modifier
                            .size(20.dp)
                            .then(if (state.syncing) Modifier.rotate(rotation) else Modifier)
                    )
                }
                
                // Primary FAB for AI Chat
                FloatingActionButton(
                    onClick = onNavigateToAIChat,
                    containerColor = MaterialTheme.colorScheme.primary,
                    contentColor = MaterialTheme.colorScheme.onPrimary,
                    shape = CircleShape,
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.budgi_logo),
                        contentDescription = "BudGi AI Chat",
                        modifier = Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                    )
                }
            }
        }
    ) { padding ->
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            val maxWidth = maxWidth
            val contentPadding = if (maxWidth > 600.dp) Dimens.paddingExtraLarge else Dimens.paddingMedium

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(contentPadding),
                verticalArrangement = Arrangement.spacedBy(Dimens.spacingExtraLarge)
            ) {
                DateFilterSelector(
                    currentFilter = state.dateFilter,
                    onFilterSelected = onDateFilterChanged
                )
                
                if (isExpanded) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(Dimens.spacingExtraLarge)
                    ) {
                        Column(modifier = Modifier.weight(1.2f), verticalArrangement = Arrangement.spacedBy(Dimens.spacingExtraLarge)) {
                            FinanceCard(
                                balance = "₹${"%,.2f".format(state.analyticsSummary.estimatedSavings)}",
                                income = "₹${"%,.2f".format(state.analyticsSummary.monthlyIncome)}",
                                expense = "₹${"%,.2f".format(state.analyticsSummary.monthlySpending)}"
                            )
                            AISmartInsightCard(insight = getInsightMessage(state.analyticsSummary))
                            
                            val upcomingSubs = remember(state.transactions) {
                                state.transactions.filter { it.isRecurring && it.type.lowercase() == "expense" }.take(4)
                            }
                            SubscriptionsWidget(subscriptions = upcomingSubs)
                        }
                        
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(Dimens.spacingExtraLarge)) {
                            if (state.analyticsSummary.totalBudget > 0) {
                                BudgetSection(state.analyticsSummary.monthlySpending, state.analyticsSummary.totalBudget)
                            }
                            RecentActivitySection(state, onSeeAllTransactions)
                        }
                    }
                } else {
                    FinanceCard(
                        balance = "₹${"%,.2f".format(state.analyticsSummary.estimatedSavings)}",
                        income = "₹${"%,.2f".format(state.analyticsSummary.monthlyIncome)}",
                        expense = "₹${"%,.2f".format(state.analyticsSummary.monthlySpending)}"
                    )

                    AISmartInsightCard(insight = getInsightMessage(state.analyticsSummary))

                    val upcomingSubs = remember(state.transactions) {
                        state.transactions.filter { it.isRecurring && it.type.lowercase() == "expense" }.take(4)
                    }
                    SubscriptionsWidget(subscriptions = upcomingSubs)

                    // Monthly Progress
                    if (state.analyticsSummary.totalBudget > 0) {
                        BudgetSection(state.analyticsSummary.monthlySpending, state.analyticsSummary.totalBudget)
                    }

                    // Recent Transactions
                    RecentActivitySection(state, onSeeAllTransactions)
                }

                if (state.loading) {
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                    }
                }

                state.error?.let { error ->
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                        shape = RoundedCornerShape(Dimens.cardCornerRadius)
                    ) {
                        Text(
                            text = error,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            modifier = Modifier.padding(Dimens.paddingMedium),
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
                
                Spacer(modifier = Modifier.height(80.dp))
            }
        }
    }
}

private fun getInsightMessage(summary: com.app.domain.model.AnalyticsSummary): String {
    return when {
        summary.monthlySpending == 0.0 -> "Welcome to BudGi! Sync your SMS to see your spending insights."
        summary.totalBudget > 0 && summary.monthlySpending > summary.totalBudget -> 
            "Alert: You've exceeded your monthly budget by ₹${"%,.0f".format(summary.monthlySpending - summary.totalBudget)}."
        summary.spendingChangePercentage > 10 -> 
            "You've spent ${"%.1f".format(summary.spendingChangePercentage)}% more than last month. Consider reviewing your 'Shopping' category."
        summary.spendingChangePercentage < -5 -> 
            "Great job! You've spent ${"%.1f".format(-summary.spendingChangePercentage)}% less than last month. You're on track to save more!"
        else -> "Your spending is stable compared to last month. Keep it up!"
    }
}

@Composable
private fun BudgetSection(spent: Double, total: Double) {
    Column(verticalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)) {
        Text(
            "Monthly Budget",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
        BudgetProgressCard(
            spent = spent,
            total = total
        )
    }
}

@Composable
private fun RecentActivitySection(state: DashboardUiState, onSeeAllTransactions: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)) {
        SectionHeader(title = "Recent Activity", onSeeAllClick = onSeeAllTransactions)
        
        if (state.transactions.isEmpty()) {
            EmptyState(message = "No transactions found yet. Sync your SMS to see magic!")
        } else {
            state.transactions.take(5).forEach { transaction ->
                TransactionItem(
                    merchant = transaction.merchant ?: transaction.sender,
                    category = transaction.category,
                    amount = "%,.0f".format(transaction.amount),
                    date = transaction.date.takeIf { it.isNotBlank() } ?: "—",
                    type = transaction.type,
                    splitDetails = transaction.splitDetails
                )
            }
        }
    }
}

@Composable
fun BudgetProgressCard(spent: Double, total: Double) {
    val progress = (spent / total).toFloat().coerceIn(0f, 1f)
    val color = when {
        progress >= 0.9f -> ErrorRed
        progress >= 0.7f -> WarningAmber
        else -> SuccessGreen
    }
    
    Card(
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = CardDefaults.outlinedCardBorder()
    ) {
        Column(modifier = Modifier.padding(Dimens.paddingMedium), verticalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("Spent ₹${"%,.0f".format(spent)}", style = MaterialTheme.typography.bodyMedium)
                Text("Limit ₹${"%,.0f".format(total)}", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.secondary)
            }
            LinearProgressIndicator(
                progress = { progress },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(CircleShape),
                color = color,
                trackColor = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.3f)
            )
        }
    }
}
