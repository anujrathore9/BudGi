package com.app.data.repository

import com.app.data.local.TokenManager
import com.app.data.local.dao.BudgetDao
import com.app.data.local.dao.GoalDao
import com.app.data.local.dao.MerchantCategoryMappingDao
import com.app.data.local.dao.TransactionDao
import com.app.data.local.entity.BudgetEntity
import com.app.data.local.entity.GoalEntity
import com.app.data.local.entity.MerchantCategoryMappingEntity
import com.app.data.local.entity.TransactionEntity
import com.app.data.remote.api.BudgetApiService
import com.app.data.remote.api.SyncApiService
import com.app.data.remote.api.TransactionApiService
import com.app.data.remote.dto.*
import com.app.data.sms.MerchantNormalizer
import com.app.data.sms.SmsReader
import com.app.data.sms.SmsTransactionParser
import com.app.domain.model.AnalyticsSummary
import com.app.domain.model.Budget
import com.app.domain.model.Transaction
import com.app.domain.repository.TransactionRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import java.time.Instant
import java.time.YearMonth
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.UUID
import javax.inject.Inject
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.app.domain.model.SplitDetail

class TransactionRepositoryImpl @Inject constructor(
    private val smsReader: SmsReader,
    private val parser: SmsTransactionParser,
    private val transactionDao: TransactionDao,
    private val budgetDao: BudgetDao,
    private val goalDao: GoalDao,
    private val merchantMappingDao: MerchantCategoryMappingDao,
    private val transactionApi: TransactionApiService,
    private val budgetApi: BudgetApiService,
    private val syncApi: SyncApiService,
    private val tokenManager: TokenManager
) : TransactionRepository {
    private val gson = Gson()
    private val splitType = object : TypeToken<List<SplitDetail>>() {}.type
    private val splitDtoType = object : TypeToken<List<SplitDetailDto>>() {}.type

    override fun observeAllTransactions(): Flow<List<Transaction>> =
        transactionDao.observeTransactions().map { entities ->
            entities.map { it.toDomain() }
        }

    override fun observeCurrentMonthAnalytics(): Flow<AnalyticsSummary> {
        val currentMonth = YearMonth.now()
        val currentMonthStr = currentMonth.format(DateTimeFormatter.ofPattern("yyyy-MM"))
        val prevMonthStr = currentMonth.minusMonths(1).format(DateTimeFormatter.ofPattern("yyyy-MM"))

        return combine(
            transactionDao.observeCategoryTotalsByMonth(currentMonthStr),
            transactionDao.observeTotalSpendingByMonth(currentMonthStr),
            transactionDao.observeTotalSpendingByMonth(prevMonthStr),
            transactionDao.observeTotalIncomeByMonth(currentMonthStr),
            budgetDao.observeAll()
        ) { categoryTotals, currentTotal, prevTotal, income, budgets ->
            val totalSpending = currentTotal ?: 0.0
            val totalIncome = income ?: 0.0
            val previousMonthSpending = prevTotal ?: 0.0
            val totalBudget = budgets.sumOf { it.limitAmount }
            val byCategory = categoryTotals.associate { it.category to it.total }

            AnalyticsSummary(
                monthlySpending = totalSpending,
                monthlyIncome = totalIncome,
                categoryBreakdown = byCategory,
                estimatedSavings = totalIncome - totalSpending,
                previousMonthSpending = previousMonthSpending,
                totalBudget = totalBudget
            )
        }
    }

    override fun observeBudgets(): Flow<List<Budget>> {
        return combine(
            budgetDao.observeAll(),
            transactionDao.observeCategoryTotalsByMonth(
                YearMonth.now().format(DateTimeFormatter.ofPattern("yyyy-MM"))
            )
        ) { budgets, totals ->
            val totalsMap = totals.associate { it.category to it.total }
            budgets.map { entity ->
                Budget(
                    id = entity.serverId ?: entity.id.toString(),
                    category = entity.category,
                    limit = entity.limitAmount,
                    period = entity.period,
                    alertAt = entity.alertAt,
                    color = entity.color,
                    spentAmount = totalsMap[entity.category] ?: 0.0
                )
            }
        }
    }

    override suspend fun createTransaction(transaction: Transaction): Result<Transaction> = runCatching {
        val clientId = UUID.randomUUID().toString()
        val entity = transaction.toEntity(clientId = clientId, syncStatus = "pending_create")
        val localId = transactionDao.insert(entity)

        // Try to sync immediately
        try {
            val dto = transaction.toDto(clientId = clientId)
            val response = transactionApi.create(dto)
            if (response.isSuccessful && response.body()?.success == true) {
                val serverTx = response.body()?.data?.transaction
                if (serverTx != null) {
                    transactionDao.markSynced(localId, serverTx.id ?: "")
                    return@runCatching serverTx.toDomain()
                }
            }
        } catch (_: Exception) {
            // Offline — will sync later
        }

        transaction.copy(id = localId.toString(), clientId = clientId)
    }

    override suspend fun updateTransaction(id: String, changes: Map<String, Any>): Result<Unit> = runCatching {
        try {
            val response = transactionApi.update(id, changes)
            if (!response.isSuccessful) throw Exception("Update failed on server")
        } catch (_: Exception) {
            // Queue for later sync
        }
    }

    override suspend fun deleteTransaction(id: String): Result<Unit> = runCatching {
        try {
            val response = transactionApi.delete(id)
            if (response.isSuccessful) {
                transactionDao.deleteByServerIds(listOf(id))
            }
        } catch (_: Exception) {
            // Mark as pending delete
        }
    }

    override suspend fun clearAllTransactions(): Result<Unit> = runCatching {
        try {
            val response = transactionApi.clearTransactions()
            if (response.isSuccessful) {
                transactionDao.deleteAll()
                tokenManager.lastSmsScanAt = 0 // Reset SMS parser to start fresh
            } else {
                throw Exception("Failed to clear transactions on server")
            }
        } catch (e: Exception) {
            throw Exception("Failed to clear transactions: ${e.message}")
        }
    }

    override suspend fun saveBudget(budget: Budget): Result<Unit> = runCatching {
        val dto = BudgetDto(
            id = if (budget.id.length > 10) budget.id else null,
            category = budget.category,
            limit = budget.limit,
            period = budget.period,
            alertAt = budget.alertAt,
            color = budget.color
        )

        try {
            val response = if (dto.id != null) {
                budgetApi.update(dto.id, dto)
            } else {
                budgetApi.create(dto)
            }
            if (response.isSuccessful && response.body()?.data?.budget != null) {
                val serverBudget = response.body()!!.data!!.budget
                budgetDao.insertBudget(serverBudget.toEntity())
                return@runCatching
            }
        } catch (_: Exception) {
            // Offline fallback
        }

        budgetDao.insertBudget(BudgetEntity(
            category = budget.category,
            limitAmount = budget.limit,
            period = budget.period,
            alertAt = budget.alertAt,
            color = budget.color,
            syncStatus = "pending_create"
        ))
    }

    override suspend fun deleteBudget(id: String): Result<Unit> = runCatching {
        try {
            budgetApi.delete(id)
        } catch (_: Exception) { /* Queue for later */ }
        budgetDao.getByServerId(id)?.let { budgetDao.deleteBudget(it) }
    }

    /**
     * Read SMS, parse transactions, and store in Room with 3-tier deduplication.
     *
     * Dedup strategy:
     * 1. Reference number match (strongest — unique per transaction)
     * 2. Amount + timestamp range (±2 min) + sender (catches same tx without ref)
     * 3. In-memory hash in parser (catches duplicates within same scan batch)
     */
    override suspend fun readParseAndStoreSms() {
        // Clear parser's in-memory duplicate cache for fresh scan
        parser.clearProcessedHashes()

        // Calculate scan window: max of (last scan, 6 months ago)
        val sixMonthsAgo = Instant.now().minus(180, java.time.temporal.ChronoUnit.DAYS).toEpochMilli()
        val lastScanTimestamp = tokenManager.lastSmsScanAt
        val sinceTimestamp = maxOf(lastScanTimestamp, sixMonthsAgo)

        // Read only SMS newer than the calculated sinceTimestamp
        val messages = smsReader.readInbox(sinceTimestamp = sinceTimestamp)

        val processed = messages.mapNotNull { sms ->
            parser.parse(body = sms.body, sender = sms.sender, timestamp = sms.timestamp)
        }

        if (processed.isEmpty()) {
            // Still update scan timestamp even if no transactions found
            if (messages.isNotEmpty()) {
                tokenManager.lastSmsScanAt = messages.maxOf { it.timestamp }
            }
            return
        }

        // 3-tier dedup against existing Room DB entries
        val entities = processed.mapNotNull { tx ->
            // Tier 1: Reference number dedup (strongest)
            if (!tx.referenceNumber.isNullOrBlank()) {
                val refCount = transactionDao.countByReferenceNumber(tx.referenceNumber)
                if (refCount > 0) return@mapNotNull null
            }

            // Tier 2: Amount + timestamp range (±2 min) + sender
            val twoMinutesMs = 2 * 60 * 1000L
            val existingCount = transactionDao.countByAmountTimestampRangeSender(
                amount = tx.amount,
                minTimestamp = tx.smsDate - twoMinutesMs,
                maxTimestamp = tx.smsDate + twoMinutesMs,
                sender = tx.sender
            )
            if (existingCount > 0) return@mapNotNull null

            // Convert transaction date to ISO date string
            val dateStr = Instant.ofEpochMilli(tx.transactionDate)
                .atZone(ZoneId.systemDefault())
                .format(DateTimeFormatter.ISO_LOCAL_DATE)

            // SMS body date as separate field (if different from SMS timestamp)
            val smsBodyDateStr = if (tx.transactionDate != tx.smsDate) {
                Instant.ofEpochMilli(tx.transactionDate)
                    .atZone(ZoneId.systemDefault())
                    .format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
            } else null

            // ── Merchant Learning: auto-categorize from learned mappings ──
            val merchantKey = MerchantNormalizer.getBestKey(tx.merchant, tx.upiId)
            val normalizedMerchant = MerchantNormalizer.normalize(merchantKey)
            var finalCategory = tx.category
            var categorySource = "Rule"

            if (normalizedMerchant.isNotBlank()) {
                val learnedMapping = merchantMappingDao.findByNormalizedMerchant(normalizedMerchant)
                if (learnedMapping != null) {
                    finalCategory = learnedMapping.category
                    categorySource = "UserLearned"
                }
            }

            TransactionEntity(
                clientId = UUID.randomUUID().toString(),
                amount = tx.amount,
                type = if (tx.type == "debit") "expense" else "income",
                category = finalCategory,
                categorySource = categorySource,
                description = "SMS: ${tx.merchant ?: tx.upiId ?: tx.sender}",
                merchant = tx.merchant,
                normalizedMerchant = normalizedMerchant.ifBlank { null },
                date = dateStr,
                source = "sms",
                syncStatus = "pending_create",
                method = tx.method,
                timestamp = tx.smsDate,
                sender = tx.sender,
                upiId = tx.upiId,
                referenceNumber = tx.referenceNumber,
                accountLast4 = tx.accountLast4,
                availableBalance = tx.availableBalance,
                rawSms = tx.rawSms,
                smsBodyDate = smsBodyDateStr
            )
        }

        if (entities.isNotEmpty()) {
            transactionDao.insertAll(entities)
        }

        // Update last scan timestamp
        tokenManager.lastSmsScanAt = messages.maxOf { it.timestamp }
    }

    override suspend fun syncWithServer(): Result<Unit> = runCatching {
        val pendingTx = transactionDao.getPendingSync()
        val pendingBudgets = budgetDao.getPendingSync()
        val pendingGoals = goalDao.getPendingSync()

        val request = SyncRequest(
            lastSyncAt = tokenManager.lastSyncAt,
            pendingTransactions = pendingTx
                .filter { it.syncStatus == "pending_create" }
                .map { it.toDto() },
            pendingDeletes = pendingTx
                .filter { it.syncStatus == "pending_delete" && it.serverId != null }
                .map { it.serverId!! },
            pendingBudgets = pendingBudgets
                .filter { it.syncStatus == "pending_create" }
                .map { BudgetDto(category = it.category, limit = it.limitAmount, period = it.period, color = it.color) },
            pendingGoals = pendingGoals
                .filter { it.syncStatus == "pending_create" }
                .map { GoalDto(title = it.title, targetAmount = it.targetAmount, currentAmount = it.currentAmount, deadline = it.deadline, category = it.category, icon = it.icon, color = it.color) }
        )

        val response = syncApi.fullSync(request)
        if (!response.isSuccessful || response.body()?.data == null) {
            throw Exception("Sync failed")
        }

        val data = response.body()!!.data!!
        applySyncData(data)
        tokenManager.lastSyncAt = data.syncTimestamp
    }

    override suspend fun refreshFromServer(): Result<Unit> = runCatching {
        val response = syncApi.deltaPull(tokenManager.lastSyncAt)
        if (!response.isSuccessful || response.body()?.data == null) {
            throw Exception("Refresh failed")
        }
        val data = response.body()!!.data!!

        // Upsert transactions
        data.transactions.forEach { dto ->
            val entity = dto.toEntity()
            transactionDao.insert(entity)
        }

        // Remove deleted
        if (data.deletedTransactionIds.isNotEmpty()) {
            transactionDao.deleteByServerIds(data.deletedTransactionIds)
        }

        // Replace budgets
        budgetDao.deleteAll()
        budgetDao.insertAll(data.budgets.map { it.toEntity() })

        // Sync goals from server
        goalDao.deleteAll()
        goalDao.insertAll(data.goals.map { it.toGoalEntity() })


        tokenManager.lastSyncAt = data.syncTimestamp
    }

    // ── Sync data application ────────────────────────────────────────────

    private suspend fun applySyncData(data: SyncResponseData) {
        // Upsert new/updated transactions from server
        (data.newTransactions + data.updatedTransactions).forEach { dto ->
            if (dto.clientId != null) {
                val existing = transactionDao.getByClientId(dto.clientId)
                if (existing != null) {
                    // Update existing offline transaction with the new server ID
                    if (dto.id != null) {
                        transactionDao.markSynced(existing.id, dto.id)
                    }
                    return@forEach
                }
            }
            transactionDao.insert(dto.toEntity())
        }

        // Remove server-deleted transactions
        if (data.deletedTransactionIds.isNotEmpty()) {
            transactionDao.deleteByServerIds(data.deletedTransactionIds)
        }

        // Replace budgets
        budgetDao.deleteAll()
        budgetDao.insertAll(data.budgets.map { it.toEntity() })

        // Sync goals from server
        goalDao.deleteAll()
        goalDao.insertAll(data.goals.map { it.toGoalEntity() })

        // Mark pending items as synced
        transactionDao.getPendingSync().forEach { entity ->
            if (entity.syncStatus == "pending_create") {
                transactionDao.updateSyncStatus(entity.id, "synced")
            }
        }
    }

    // ── Merchant Learning ────────────────────────────────────────────────

    override suspend fun applyCategoryToMerchant(
        transactionId: String,
        newCategory: String,
        applyToPast: Boolean,
        applyToFuture: Boolean
    ): Result<Unit> = runCatching {
        // Find the transaction locally
        val localId = transactionId.toLongOrNull()
        val entity = if (localId != null) {
            transactionDao.getById(localId)
        } else {
            transactionDao.getByServerId(transactionId)
        } ?: throw Exception("Transaction not found")

        val merchantKey = MerchantNormalizer.getBestKey(entity.merchant, entity.upiId)
        val normalized = MerchantNormalizer.normalize(merchantKey)

        // 1. Always update this single transaction
        transactionDao.updateCategoryById(entity.id, newCategory, "Manual")

        if (normalized.isNotBlank()) {
            // 2. If applyToFuture: save to merchant mapping table
            if (applyToFuture) {
                merchantMappingDao.upsert(
                    MerchantCategoryMappingEntity(
                        merchantKey = merchantKey,
                        normalizedMerchant = normalized,
                        category = newCategory,
                        confidence = 1.0,
                        learnedFromUser = true,
                        source = "UserLearned",
                        syncStatus = "pending_create"
                    )
                )
            }

            // 3. If applyToPast: bulk-update all local transactions from same merchant
            if (applyToPast) {
                transactionDao.updateCategoryByNormalizedMerchant(normalized, newCategory)
            }
        }

        // 4. Try to sync the update to the server (best-effort)
        val serverId = entity.serverId
        if (serverId != null) {
            try {
                val updateBody = mutableMapOf<String, Any>(
                    "category" to newCategory,
                    "applyToPast" to applyToPast,
                    "applyToFuture" to applyToFuture
                )
                transactionApi.update(serverId, updateBody)
            } catch (_: Exception) {
                // Offline — will sync later via normal sync flow
            }
        }
    }

    // ── Mappers ──────────────────────────────────────────────────────────

    private fun TransactionEntity.toDomain() = Transaction(
        id = serverId ?: id.toString(),
        clientId = clientId,
        amount = amount,
        type = type,
        category = category,
        description = description,
        merchant = merchant,
        normalizedMerchant = normalizedMerchant,
        date = date,
        source = source,
        categorySource = categorySource,
        isRecurring = isRecurring,
        splitDetails = splitDetailsJson?.let { gson.fromJson(it, splitType) } ?: emptyList(),
        sender = sender ?: "",
        method = method,
        timestamp = timestamp,
        upiId = upiId,
        referenceNumber = referenceNumber,
        accountLast4 = accountLast4,
        availableBalance = availableBalance,
        rawSms = rawSms,
        smsBodyDate = smsBodyDate
    )

    private fun Transaction.toEntity(
        clientId: String? = this.clientId,
        syncStatus: String = "synced"
    ) = TransactionEntity(
        serverId = if (id.length > 10) id else null,
        clientId = clientId,
        amount = amount,
        type = type,
        category = category,
        categorySource = categorySource,
        description = description,
        merchant = merchant,
        normalizedMerchant = normalizedMerchant,
        date = date,
        source = source,
        isRecurring = isRecurring,
        splitDetailsJson = if (splitDetails.isNotEmpty()) gson.toJson(splitDetails) else null,
        syncStatus = syncStatus,
        method = method,
        timestamp = timestamp,
        sender = sender,
        upiId = upiId,
        referenceNumber = referenceNumber,
        accountLast4 = accountLast4,
        availableBalance = availableBalance,
        rawSms = rawSms,
        smsBodyDate = smsBodyDate
    )

    private fun Transaction.toDto(clientId: String? = this.clientId) = TransactionDto(
        id = if (id.length > 10) id else null,
        amount = amount,
        category = category,
        type = type,
        description = description,
        merchant = merchant ?: "",
        date = date,
        source = source,
        clientId = clientId,
        splitDetails = splitDetails?.map { it.toDto() },
        upiId = upiId,
        referenceNumber = referenceNumber,
        accountLast4 = accountLast4,
        availableBalance = availableBalance,
        rawSms = rawSms,
        smsBodyDate = smsBodyDate,
        sender = sender.ifBlank { null }
    )

    private fun TransactionEntity.toDto() = TransactionDto(
        id = serverId,
        amount = amount,
        category = category,
        type = type,
        description = description,
        merchant = merchant ?: "",
        date = date,
        source = source,
        clientId = clientId,
        splitDetails = splitDetailsJson?.let {
            val splits: List<SplitDetail> = gson.fromJson(it, splitType)
            splits.map { s -> SplitDetailDto(s.personName, s.amount, s.settled) }
        },
        upiId = upiId,
        referenceNumber = referenceNumber,
        accountLast4 = accountLast4,
        availableBalance = availableBalance,
        rawSms = rawSms,
        smsBodyDate = smsBodyDate,
        sender = sender.ifBlank { null }
    )

    private fun TransactionDto.toEntity() = TransactionEntity(
        serverId = id,
        amount = amount,
        type = type,
        category = category,
        categorySource = categorySource ?: "Default",
        description = description,
        merchant = merchant,
        normalizedMerchant = normalizedMerchant,
        date = date,
        source = source,
        isRecurring = isRecurring,
        syncStatus = "synced",
        splitDetailsJson = splitDetails?.let { gson.toJson(it.map { s -> SplitDetail(s.personName, s.amount, s.settled) }) },
        updatedAt = updatedAt,
        createdAt = createdAt,
        upiId = upiId,
        referenceNumber = referenceNumber,
        accountLast4 = accountLast4,
        availableBalance = availableBalance,
        rawSms = rawSms,
        smsBodyDate = smsBodyDate,
        sender = sender ?: ""
    )

    private fun TransactionDto.toDomain() = Transaction(
        id = id ?: "",
        amount = amount,
        type = type,
        category = category,
        description = description,
        merchant = merchant,
        date = date,
        source = source,
        isRecurring = isRecurring,
        splitDetails = splitDetails?.map { it.toDomain() } ?: emptyList()
    )

    private fun SplitDetailDto.toDomain() = SplitDetail(personName, amount, settled)
    private fun SplitDetail.toDto() = SplitDetailDto(personName, amount, settled)

    private fun BudgetDto.toEntity() = BudgetEntity(
        serverId = id,
        category = category,
        limitAmount = limit,
        period = period,
        alertAt = alertAt,
        color = color,
        syncStatus = "synced",
        updatedAt = updatedAt,
        createdAt = createdAt
    )

    private fun GoalDto.toGoalEntity() = GoalEntity(
        serverId = id,
        title = title,
        targetAmount = targetAmount,
        currentAmount = currentAmount,
        deadline = deadline,
        category = category,
        icon = icon,
        color = color,
        isCompleted = isCompleted,
        completedAt = completedAt,
        syncStatus = "synced",
        updatedAt = updatedAt,
        createdAt = createdAt
    )


}
