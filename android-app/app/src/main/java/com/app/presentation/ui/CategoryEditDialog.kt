package com.app.presentation.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.app.domain.model.Transaction
import com.app.presentation.ui.theme.*

private data class CategoryOption(
    val name: String,
    val icon: ImageVector
)

private val CATEGORIES = listOf(
    CategoryOption("Food & Dining", Icons.Default.Restaurant),
    CategoryOption("Shopping", Icons.Default.ShoppingBag),
    CategoryOption("Transport", Icons.Default.DirectionsCar),
    CategoryOption("Groceries", Icons.Default.LocalGroceryStore),
    CategoryOption("Health & Wellness", Icons.Default.MedicalServices),
    CategoryOption("Entertainment", Icons.Default.Movie),
    CategoryOption("Utilities & Bills", Icons.Default.Bolt),
    CategoryOption("Education", Icons.Default.School),
    CategoryOption("Investment", Icons.Default.TrendingUp),
    CategoryOption("Recharge", Icons.Default.PhoneAndroid),
    CategoryOption("Transfer", Icons.Default.SwapHoriz),
    CategoryOption("Income", Icons.Default.Payments),
    CategoryOption("Others", Icons.Default.Category),
)

/**
 * Smart Category Edit Dialog with merchant learning options.
 * When the user taps a transaction, this dialog lets them:
 * 1. Pick a new category
 * 2. Choose whether to apply to past transactions from the same merchant
 * 3. Choose whether to auto-categorize future transactions from the same merchant
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CategoryEditDialog(
    transaction: Transaction,
    onDismiss: () -> Unit,
    onConfirm: (newCategory: String, applyToPast: Boolean, applyToFuture: Boolean) -> Unit
) {
    var selectedCategory by remember { mutableStateOf(transaction.category) }
    var applyToPast by remember { mutableStateOf(true) }
    var applyToFuture by remember { mutableStateOf(true) }

    val merchantDisplay = transaction.merchant
        ?: transaction.upiId
        ?: transaction.description.removePrefix("SMS: ")

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = UberCard,
            tonalElevation = 8.dp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            "Edit Category",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            color = UberWhite
                        )
                        Text(
                            merchantDisplay,
                            style = MaterialTheme.typography.bodySmall,
                            color = UberSecondaryText,
                            maxLines = 1
                        )
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = UberSecondaryText)
                    }
                }

                Divider(color = UberDivider, thickness = 0.5.dp)

                // Current category indicator
                Text(
                    "Current: ${transaction.category}",
                    style = MaterialTheme.typography.labelMedium,
                    color = UberSecondaryText
                )

                // Category Grid
                LazyVerticalGrid(
                    columns = GridCells.Fixed(3),
                    modifier = Modifier.heightIn(max = 280.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(CATEGORIES) { cat ->
                        val isSelected = selectedCategory == cat.name
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .clickable { selectedCategory = cat.name },
                            shape = RoundedCornerShape(12.dp),
                            color = if (isSelected) SuccessGreen.copy(alpha = 0.15f) else UberDivider.copy(alpha = 0.4f),
                            border = if (isSelected) {
                                androidx.compose.foundation.BorderStroke(1.5.dp, SuccessGreen)
                            } else null
                        ) {
                            Column(
                                modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(
                                    imageVector = cat.icon,
                                    contentDescription = null,
                                    tint = if (isSelected) SuccessGreen else UberSecondaryText,
                                    modifier = Modifier.size(20.dp)
                                )
                                Text(
                                    text = cat.name,
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                                    color = if (isSelected) UberWhite else UberSecondaryText,
                                    textAlign = TextAlign.Center,
                                    maxLines = 2,
                                    lineHeight = 11.sp
                                )
                            }
                        }
                    }
                }

                Divider(color = UberDivider, thickness = 0.5.dp)

                // Smart Learning Options
                Text(
                    "Smart Learning",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = UberWhite
                )

                // Apply to past
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(UberDivider.copy(alpha = 0.3f))
                        .clickable { applyToPast = !applyToPast }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        Icons.Default.History,
                        contentDescription = null,
                        tint = if (applyToPast) SuccessGreen else UberSecondaryText,
                        modifier = Modifier.size(20.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "Update past transactions",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = UberWhite
                        )
                        Text(
                            "Re-categorize all previous transactions from this merchant",
                            style = MaterialTheme.typography.labelSmall,
                            color = UberSecondaryText,
                            lineHeight = 14.sp
                        )
                    }
                    Switch(
                        checked = applyToPast,
                        onCheckedChange = { applyToPast = it },
                        colors = SwitchDefaults.colors(
                            checkedTrackColor = SuccessGreen,
                            checkedThumbColor = UberWhite
                        )
                    )
                }

                // Apply to future
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(UberDivider.copy(alpha = 0.3f))
                        .clickable { applyToFuture = !applyToFuture }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        Icons.Default.AutoAwesome,
                        contentDescription = null,
                        tint = if (applyToFuture) SuccessGreen else UberSecondaryText,
                        modifier = Modifier.size(20.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "Auto-categorize future",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = UberWhite
                        )
                        Text(
                            "Automatically categorize new transactions from this merchant",
                            style = MaterialTheme.typography.labelSmall,
                            color = UberSecondaryText,
                            lineHeight = 14.sp
                        )
                    }
                    Switch(
                        checked = applyToFuture,
                        onCheckedChange = { applyToFuture = it },
                        colors = SwitchDefaults.colors(
                            checkedTrackColor = SuccessGreen,
                            checkedThumbColor = UberWhite
                        )
                    )
                }

                // Confirm button
                Button(
                    onClick = { onConfirm(selectedCategory, applyToPast, applyToFuture) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = SuccessGreen),
                    enabled = selectedCategory != transaction.category
                ) {
                    Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        "Apply Changes",
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}
