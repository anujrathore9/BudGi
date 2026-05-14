package com.app.presentation.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ReceiptLong
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.WindowSizeClass
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.app.domain.model.Transaction
import com.app.presentation.ui.theme.*
import java.text.SimpleDateFormat
import java.util.*
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import java.time.LocalDate

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TransactionsScreen(
    windowSizeClass: WindowSizeClass,
    transactions: List<Transaction>,
    onClearActivity: () -> Unit,
    onAddTransaction: (Double, String, String, String, String, List<com.app.domain.model.SplitDetail>) -> Unit,
    onEditCategory: (transactionId: String, newCategory: String, applyToPast: Boolean, applyToFuture: Boolean) -> Unit = { _, _, _, _ -> }
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }
    var showAddDialog by remember { mutableStateOf(false) }
    var dateFilter by remember { mutableStateOf(com.app.presentation.viewmodel.DateFilter.ALL_TIME) }
    var editingTransaction by remember { mutableStateOf<Transaction?>(null) }
    
    val context = androidx.compose.ui.platform.LocalContext.current
    val exportLauncher = androidx.activity.compose.rememberLauncherForActivityResult(
        contract = androidx.activity.result.contract.ActivityResultContracts.CreateDocument("text/csv")
    ) { uri ->
        uri?.let {
            exportTransactionsToCsv(context, it, transactions)
        }
    }
    
    val isExpanded = windowSizeClass.widthSizeClass == WindowWidthSizeClass.Expanded
    val categories = remember(transactions) { listOf("All") + transactions.map { it.category }.distinct() }
    
    val filteredTransactions = remember(transactions, searchQuery, selectedCategory, dateFilter) {
        val now = java.time.LocalDate.now()
        val (startDate, endDate) = when (dateFilter) {
            com.app.presentation.viewmodel.DateFilter.THIS_WEEK -> {
                val start = now.minusDays(now.dayOfWeek.value.toLong() % 7)
                start to start.plusDays(6)
            }
            com.app.presentation.viewmodel.DateFilter.THIS_MONTH -> now.withDayOfMonth(1) to now.withDayOfMonth(now.lengthOfMonth())
            com.app.presentation.viewmodel.DateFilter.LAST_MONTH -> {
                val lastMonth = now.minusMonths(1)
                lastMonth.withDayOfMonth(1) to lastMonth.withDayOfMonth(lastMonth.lengthOfMonth())
            }
            com.app.presentation.viewmodel.DateFilter.LAST_3_MONTHS -> now.minusMonths(3).withDayOfMonth(1) to now.withDayOfMonth(now.lengthOfMonth())
            com.app.presentation.viewmodel.DateFilter.LAST_6_MONTHS -> now.minusMonths(6).withDayOfMonth(1) to now.withDayOfMonth(now.lengthOfMonth())
            com.app.presentation.viewmodel.DateFilter.ALL_TIME -> java.time.LocalDate.MIN to java.time.LocalDate.MAX
        }

        transactions.filter { tx ->
            val matchCategory = selectedCategory == "All" || tx.category == selectedCategory
            val matchSearch = tx.merchant?.contains(searchQuery, ignoreCase = true) == true || 
                              tx.sender.contains(searchQuery, ignoreCase = true) ||
                              tx.category.contains(searchQuery, ignoreCase = true)
            
            val txDate = try {
                java.time.LocalDate.parse(tx.date, java.time.format.DateTimeFormatter.ISO_LOCAL_DATE)
            } catch (e: Exception) {
                java.time.Instant.ofEpochMilli(tx.timestamp).atZone(java.time.ZoneId.systemDefault()).toLocalDate()
            }
            
            val matchDate = !txDate.isBefore(startDate) && !txDate.isAfter(endDate)
            
            matchCategory && matchSearch && matchDate
        }
    }

    val groupedTransactions = remember(filteredTransactions) {
        filteredTransactions.groupBy {
            val date = Date(it.timestamp)
            val format = SimpleDateFormat("EEEE, dd MMMM", Locale.US)
            format.format(date)
        }
    }

    Scaffold(
        modifier = Modifier
            .statusBarsPadding()
            .navigationBarsPadding(),
        topBar = {
            Column(modifier = Modifier.background(MaterialTheme.colorScheme.background)) {
                CenterAlignedTopAppBar(
                    title = { Text("Activity", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold) },
                    actions = {
                        IconButton(onClick = onClearActivity) {
                            Icon(Icons.Outlined.DeleteOutline, contentDescription = "Clear Activity", tint = MaterialTheme.colorScheme.error)
                        }
                        IconButton(onClick = { exportLauncher.launch("budgi_transactions.csv") }) {
                            Icon(Icons.Outlined.FileDownload, contentDescription = "Export")
                        }
                    },
                    colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                        containerColor = MaterialTheme.colorScheme.background
                    )
                )
                
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = if (isExpanded) Dimens.paddingExtraLarge else Dimens.paddingMedium, vertical = Dimens.spacingSmall)
                ) {
                    Column(
                        modifier = Modifier
                            .widthIn(max = 800.dp)
                            .align(Alignment.Center)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Filter by Date:",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.secondary
                            )
                            DateFilterSelector(
                                currentFilter = dateFilter,
                                onFilterSelected = { dateFilter = it }
                            )
                        }
                        
                        Spacer(modifier = Modifier.height(Dimens.spacingMedium))

                        // Search Bar
                        OutlinedTextField(
                            value = searchQuery,
                            onValueChange = { searchQuery = it },
                            modifier = Modifier.fillMaxWidth(),
                            placeholder = { Text("Search transactions...") },
                            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                            shape = RoundedCornerShape(Dimens.buttonCornerRadius),
                            colors = OutlinedTextFieldDefaults.colors(
                                unfocusedBorderColor = MaterialTheme.colorScheme.outline,
                                focusedBorderColor = MaterialTheme.colorScheme.primary,
                                unfocusedTextColor = UberWhite,
                                focusedTextColor = UberWhite
                            ),
                            singleLine = true
                        )

                        // Category Filter Chips
                        ScrollableTabRow(
                            selectedTabIndex = categories.indexOf(selectedCategory),
                            edgePadding = 0.dp,
                            containerColor = Color.Transparent,
                            divider = {},
                            indicator = {}
                        ) {
                            categories.forEach { category ->
                                val selected = selectedCategory == category
                                FilterChip(
                                    selected = selected,
                                    onClick = { selectedCategory = category },
                                    label = { Text(category) },
                                    modifier = Modifier.padding(end = Dimens.spacingSmall, top = Dimens.spacingSmall, bottom = Dimens.spacingSmall),
                                    shape = RoundedCornerShape(Dimens.buttonCornerRadius),
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = MaterialTheme.colorScheme.primary,
                                        selectedLabelColor = MaterialTheme.colorScheme.onPrimary,
                                        containerColor = MaterialTheme.colorScheme.surfaceVariant,
                                        labelColor = MaterialTheme.colorScheme.onSurfaceVariant
                                    ),
                                    border = null
                                )
                            }
                        }
                    }
                }
            }
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showAddDialog = true },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary
            ) {
                Icon(Icons.Filled.Add, contentDescription = "Add Transaction")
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

            if (filteredTransactions.isEmpty()) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    EmptyState(message = if (searchQuery.isEmpty()) "No transactions found." else "No matches for \"$searchQuery\"")
                }
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .widthIn(max = 1000.dp)
                        .align(Alignment.TopCenter),
                    contentPadding = PaddingValues(horizontal = contentPadding, vertical = Dimens.paddingMedium),
                    verticalArrangement = Arrangement.spacedBy(Dimens.spacingLarge)
                ) {
                    groupedTransactions.forEach { (date, items) ->
                        item {
                            Text(
                                text = date.uppercase(),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.secondary,
                                modifier = Modifier.padding(top = Dimens.spacingLarge, bottom = Dimens.spacingSmall)
                            )
                        }
                        items(items) { transaction ->
                            TransactionItem(
                                merchant = transaction.merchant ?: transaction.sender,
                                category = transaction.category,
                                amount = "%,.0f".format(transaction.amount),
                                date = SimpleDateFormat("hh:mm a", Locale.US).format(Date(transaction.timestamp)),
                                type = transaction.type,
                                splitDetails = transaction.splitDetails,
                                categorySource = transaction.categorySource,
                                onClick = { editingTransaction = transaction }
                            )
                        }
                    }
                    item { Spacer(modifier = Modifier.height(Dimens.paddingExtraLarge * 2)) }
                }
            }
        }

        if (showAddDialog) {
            AddTransactionDialog(
                onDismiss = { showAddDialog = false },
                onConfirm = { amount, type, category, merchant, date, splitDetails ->
                    onAddTransaction(amount, type, category, merchant, date, splitDetails)
                    showAddDialog = false
                }
            )
        }

        // Smart Category Edit Dialog
        editingTransaction?.let { tx ->
            CategoryEditDialog(
                transaction = tx,
                onDismiss = { editingTransaction = null },
                onConfirm = { newCategory, applyToPast, applyToFuture ->
                    onEditCategory(tx.id, newCategory, applyToPast, applyToFuture)
                    editingTransaction = null
                }
            )
        }
    }
}

@Composable
fun AddTransactionDialog(
    onDismiss: () -> Unit,
    onConfirm: (Double, String, String, String, String, List<com.app.domain.model.SplitDetail>) -> Unit
) {
    var amount by remember { mutableStateOf("") }
    var type by remember { mutableStateOf("expense") }
    var category by remember { mutableStateOf("Food") }
    var merchant by remember { mutableStateOf("") }
    var splitDetails by remember { mutableStateOf(listOf<com.app.domain.model.SplitDetail>()) }

    val categories = listOf("Food", "Transport", "Shopping", "Entertainment", "Health", "Education", "Utilities", "Subscriptions", "Fitness", "Savings", "Travel", "Other")

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Add Transaction") },
        text = {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = amount,
                    onValueChange = { amount = it },
                    label = { Text("Amount") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = merchant,
                    onValueChange = { merchant = it },
                    label = { Text("Merchant / Description") },
                    modifier = Modifier.fillMaxWidth()
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Type:")
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        RadioButton(selected = type == "expense", onClick = { type = "expense" })
                        Text("Expense")
                        Spacer(modifier = Modifier.width(8.dp))
                        RadioButton(selected = type == "income", onClick = { type = "income" })
                        Text("Income")
                    }
                }
                // Category dropdown simplified using exposed dropdown menu
                // For simplicity in this dialog, using a basic selection or just letting it be text
                // Since ExposedDropdownMenuBox is complex, let's use a simpler text field or default it.
                // Wait, ExposedDropdownMenuBox is easy.
                var expanded by remember { mutableStateOf(false) }
                Box {
                    OutlinedTextField(
                        value = category,
                        onValueChange = { },
                        readOnly = true,
                        label = { Text("Category") },
                        trailingIcon = {
                            IconButton(onClick = { expanded = true }) {
                                Icon(Icons.Default.ArrowDropDown, "Select Category")
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                    DropdownMenu(
                        expanded = expanded,
                        onDismissRequest = { expanded = false }
                    ) {
                        categories.forEach { cat ->
                            DropdownMenuItem(
                                text = { Text(cat) },
                                onClick = {
                                    category = cat
                                    expanded = false
                                }
                            )
                        }
                    }
                }

                // Split Details UI
                Spacer(modifier = Modifier.height(8.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Split with friends", fontWeight = FontWeight.Bold)
                    IconButton(onClick = { splitDetails = splitDetails + com.app.domain.model.SplitDetail("", 0.0) }) {
                        Icon(Icons.Default.GroupAdd, contentDescription = "Add Person")
                    }
                }
                
                splitDetails.forEachIndexed { index, split ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = split.personName,
                            onValueChange = { name -> 
                                splitDetails = splitDetails.toMutableList().also { it[index] = it[index].copy(personName = name) }
                            },
                            label = { Text("Name") },
                            modifier = Modifier.weight(1.5f),
                            singleLine = true
                        )
                        OutlinedTextField(
                            value = if (split.amount == 0.0) "" else split.amount.toString(),
                            onValueChange = { amt -> 
                                splitDetails = splitDetails.toMutableList().also { it[index] = it[index].copy(amount = amt.toDoubleOrNull() ?: 0.0) }
                            },
                            label = { Text("Amt") },
                            modifier = Modifier.weight(1f),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true
                        )
                        IconButton(onClick = { splitDetails = splitDetails.toMutableList().also { it.removeAt(index) } }) {
                            Icon(Icons.Default.RemoveCircleOutline, contentDescription = "Remove", tint = MaterialTheme.colorScheme.error)
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val amountVal = amount.toDoubleOrNull() ?: 0.0
                    if (amountVal > 0 && merchant.isNotBlank()) {
                        val currentDate = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                        onConfirm(amountVal, type, category, merchant, currentDate, splitDetails.filter { it.personName.isNotBlank() && it.amount > 0 })
                    }
                }
            ) {
                Text("Add")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

private fun exportTransactionsToCsv(context: android.content.Context, uri: android.net.Uri, transactions: List<Transaction>) {
    try {
        context.contentResolver.openOutputStream(uri)?.use { outputStream ->
            val writer = java.io.OutputStreamWriter(outputStream)
            writer.append("Date,Merchant,Category,Amount,Type,Reference\n")
            transactions.forEach { tx ->
                val dateStr = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(Date(tx.timestamp))
                val merchant = (tx.merchant ?: tx.sender).replace(",", " ")
                val category = tx.category.replace(",", " ")
                writer.append("$dateStr,$merchant,$category,${tx.amount},${tx.type},${tx.referenceNumber ?: ""}\n")
            }
            writer.flush()
        }
    } catch (e: Exception) {
        e.printStackTrace()
    }
}
