package com.app.presentation.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import com.app.presentation.viewmodel.DateFilter
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.app.R
import com.app.presentation.ui.theme.*

fun getCategoryIcon(category: String): ImageVector {
    val normalized = category.lowercase()
    return when {
        normalized.contains("food") || normalized.contains("dining") || normalized.contains("restaurant") || normalized.contains("swiggy") || normalized.contains("zomato") -> Icons.Default.Restaurant
        normalized.contains("travel") || normalized.contains("transport") || normalized.contains("cab") || normalized.contains("uber") || normalized.contains("ola") -> Icons.Default.DirectionsCar
        normalized.contains("shopping") || normalized.contains("amazon") || normalized.contains("flipkart") || normalized.contains("myntra") -> Icons.Default.ShoppingBag
        normalized.contains("utilities") || normalized.contains("bill") || normalized.contains("recharge") || normalized.contains("electricity") || normalized.contains("bolt") -> Icons.Default.Bolt
        normalized.contains("health") || normalized.contains("medical") || normalized.contains("hospital") || normalized.contains("pharmacy") -> Icons.Default.MedicalServices
        normalized.contains("entertainment") || normalized.contains("movie") || normalized.contains("netflix") || normalized.contains("hotstar") -> Icons.Default.Movie
        normalized.contains("salary") || normalized.contains("income") || normalized.contains("deposit") -> Icons.Default.Payments
        else -> Icons.Default.Category
    }
}

@Composable
fun BudGiLogo(modifier: Modifier = Modifier) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Image(
            painter = painterResource(id = R.drawable.budgi_logo),
            contentDescription = "BudGi Logo",
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
        )
        Text(
            text = "BudGi",
            style = MaterialTheme.typography.headlineSmall.copy(
                fontWeight = FontWeight.Bold,
                letterSpacing = (-0.5).sp,
                color = MaterialTheme.colorScheme.onBackground
            )
        )
    }
}

@Composable
fun FinanceCard(
    balance: String,
    income: String,
    expense: String,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 180.dp),
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp),
        colors = CardDefaults.cardColors(containerColor = UberCard)
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(Dimens.paddingLarge)
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Text(
                    "Total Balance",
                    color = UberSecondaryText,
                    style = MaterialTheme.typography.labelLarge
                )
                Text(
                    balance,
                    color = UberWhite,
                    style = MaterialTheme.typography.displaySmall.copy(
                        fontWeight = FontWeight.Bold,
                        letterSpacing = (-1).sp
                    ),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(Dimens.spacingExtraLarge))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    FinanceStatItem("Income", income, Icons.Default.ArrowDownward, SuccessGreen)
                    FinanceStatItem("Expense", expense, Icons.Default.ArrowUpward, ErrorRed)
                }
            }
        }
    }
}

@Composable
private fun FinanceStatItem(label: String, value: String, icon: ImageVector, iconColor: Color) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)) {
        Box(
            modifier = Modifier
                .size(Dimens.iconSizeLarge)
                .clip(CircleShape)
                .background(UberWhite.copy(alpha = 0.05f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, contentDescription = null, tint = iconColor, modifier = Modifier.size(14.dp))
        }
        Column {
            Text(label, color = UberSecondaryText, style = MaterialTheme.typography.labelSmall)
            Text(value, color = UberWhite, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
fun TransactionItem(
    merchant: String,
    category: String,
    amount: String,
    date: String,
    type: String,
    splitDetails: List<com.app.domain.model.SplitDetail> = emptyList(),
    categorySource: String = "Default",
    onClick: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val isExpense = type.lowercase() == "debit" || type.lowercase() == "expense"
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        color = UberCard,
        onClick = onClick
    ) {
        Row(
            modifier = Modifier.padding(Dimens.paddingMedium),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(Dimens.spacingLarge)
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(UberDivider),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = getCategoryIcon(category),
                    contentDescription = null,
                    tint = UberWhite,
                    modifier = Modifier.size(Dimens.iconSizeMedium)
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = merchant,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = UberWhite,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(Dimens.spacingSmall)) {
                    Text(
                        text = category,
                        style = MaterialTheme.typography.bodySmall,
                        color = UberSecondaryText,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (categorySource == "UserLearned") {
                        Surface(
                            color = SuccessGreen.copy(alpha = 0.15f),
                            shape = RoundedCornerShape(4.dp)
                        ) {
                            Text(
                                text = "LEARNED",
                                modifier = Modifier.padding(horizontal = 4.dp, vertical = 1.dp),
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 7.sp),
                                color = SuccessGreen
                            )
                        }
                    }
                    if (splitDetails.isNotEmpty()) {
                        Surface(
                            color = MaterialTheme.colorScheme.primaryContainer,
                            shape = RoundedCornerShape(4.dp)
                        ) {
                            Text(
                                text = "SPLIT",
                                modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp),
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 8.sp),
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        }
                    }
                }
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = if (isExpense) "-₹$amount" else "+₹$amount",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = if (isExpense) ErrorRed else SuccessGreen,
                    maxLines = 1
                )
                Text(
                    text = date,
                    style = MaterialTheme.typography.labelSmall,
                    color = UberSecondaryText
                )
            }
        }
    }
}

@Composable
fun SectionHeader(title: String, onSeeAllClick: () -> Unit = {}) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = UberWhite
        )
        TextButton(onClick = onSeeAllClick) {
            Text(
                "See All",
                style = MaterialTheme.typography.labelLarge,
                color = UberSecondaryText,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
fun AISmartInsightCard(
    insight: String,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        colors = CardDefaults.cardColors(
            containerColor = UberCard
        ),
        border = CardDefaults.outlinedCardBorder().copy(brush = SolidColor(UberDivider))
    ) {
        Row(
            modifier = Modifier.padding(Dimens.paddingMedium),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)
        ) {
            Icon(
                imageVector = Icons.Default.AutoAwesome,
                contentDescription = null,
                tint = UberWhite,
                modifier = Modifier.size(Dimens.iconSizeMedium)
            )
            Text(
                text = insight,
                style = MaterialTheme.typography.bodyMedium,
                color = UberWhite,
                lineHeight = 20.sp
            )
        }
    }
}

@Composable
fun EmptyState(message: String, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(Dimens.paddingExtraLarge),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)
        ) {
            Icon(
                imageVector = Icons.Default.Inbox,
                contentDescription = null,
                tint = UberSecondaryText,
                modifier = Modifier.size(64.dp)
            )
            Text(
                text = message,
                style = MaterialTheme.typography.bodyLarge,
                color = UberSecondaryText,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun DateFilterSelector(
    currentFilter: DateFilter,
    onFilterSelected: (DateFilter) -> Unit,
    modifier: Modifier = Modifier
) {
    var expanded by remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .wrapContentSize(Alignment.TopEnd)
    ) {
        Surface(
            onClick = { expanded = true },
            shape = RoundedCornerShape(Dimens.buttonCornerRadius),
            color = UberCard,
            border = CardDefaults.outlinedCardBorder().copy(brush = SolidColor(UberDivider))
        ) {
            Row(
                modifier = Modifier.padding(horizontal = Dimens.paddingMedium, vertical = Dimens.spacingSmall),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(Dimens.spacingSmall)
            ) {
                Text(
                    text = currentFilter.displayName,
                    style = MaterialTheme.typography.labelLarge,
                    color = UberWhite
                )
                Icon(
                    imageVector = Icons.Default.ArrowDropDown,
                    contentDescription = "Select Date Filter",
                    tint = UberWhite
                )
            }
        }

        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
            modifier = Modifier.background(UberCard)
        ) {
            DateFilter.values().forEach { filter ->
                DropdownMenuItem(
                    text = {
                        Text(
                            filter.displayName,
                            color = UberWhite
                        )
                    },
                    onClick = {
                        onFilterSelected(filter)
                        expanded = false
                    }
                )
            }
        }
    }
}

@Composable
fun SubscriptionsWidget(
    subscriptions: List<com.app.domain.model.Transaction>,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        colors = CardDefaults.cardColors(containerColor = UberCard),
        border = CardDefaults.outlinedCardBorder().copy(brush = SolidColor(UberDivider))
    ) {
        Column(modifier = Modifier.padding(Dimens.paddingMedium)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Subscriptions",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = UberWhite
                    )
                    Text(
                        text = "Upcoming recurring bills",
                        style = MaterialTheme.typography.bodySmall,
                        color = UberSecondaryText
                    )
                }
                Icon(
                    imageVector = Icons.Default.Refresh,
                    contentDescription = null,
                    tint = UberSecondaryText,
                    modifier = Modifier.size(20.dp)
                )
            }

            Spacer(modifier = Modifier.height(Dimens.spacingLarge))

            if (subscriptions.isEmpty()) {
                Text(
                    text = "No active subscriptions detected",
                    style = MaterialTheme.typography.bodyMedium,
                    color = UberSecondaryText,
                    modifier = Modifier.padding(vertical = Dimens.spacingMedium)
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)) {
                    subscriptions.forEach { sub ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(8.dp))
                                .background(UberDivider.copy(alpha = 0.3f))
                                .padding(Dimens.paddingSmall),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(Dimens.spacingMedium)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(UberDivider),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("\uD83D\uDD04", fontSize = 14.sp)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = sub.merchant ?: sub.description,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = UberWhite,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = sub.category,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = UberSecondaryText
                                )
                            }
                            Text(
                                text = "%,.0f".format(sub.amount),
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.Bold,
                                color = UberWhite
                            )
                        }
                    }
                }
            }
        }
    }
}
