package com.app.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.app.data.local.entity.TransactionEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface TransactionDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(items: List<TransactionEntity>): List<Long>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(item: TransactionEntity): Long

    @Query("SELECT * FROM transactions WHERE syncStatus != 'pending_delete' ORDER BY date DESC, id DESC")
    fun observeTransactions(): Flow<List<TransactionEntity>>

    @Query("SELECT * FROM transactions WHERE serverId = :serverId LIMIT 1")
    suspend fun getByServerId(serverId: String): TransactionEntity?

    @Query("SELECT * FROM transactions WHERE clientId = :clientId LIMIT 1")
    suspend fun getByClientId(clientId: String): TransactionEntity?

    @Query("SELECT * FROM transactions WHERE syncStatus != 'synced'")
    suspend fun getPendingSync(): List<TransactionEntity>

    @Query("UPDATE transactions SET syncStatus = :status WHERE id = :id")
    suspend fun updateSyncStatus(id: Long, status: String)

    @Query("UPDATE transactions SET serverId = :serverId, syncStatus = 'synced' WHERE id = :id")
    suspend fun markSynced(id: Long, serverId: String)

    @Query("DELETE FROM transactions WHERE serverId IN (:serverIds)")
    suspend fun deleteByServerIds(serverIds: List<String>)

    @Query("DELETE FROM transactions")
    suspend fun deleteAll()

    // ── SMS dedup: primary check by reference number ────────────────────
    @Query("""
        SELECT COUNT(*) FROM transactions 
        WHERE referenceNumber = :refNumber 
        AND referenceNumber IS NOT NULL 
        AND referenceNumber != ''
        AND syncStatus != 'pending_delete'
    """)
    suspend fun countByReferenceNumber(refNumber: String): Int

    // ── SMS dedup: fallback check by amount + timestamp range + sender ──
    @Query("""
        SELECT COUNT(*) FROM transactions 
        WHERE amount = :amount 
        AND timestamp BETWEEN :minTimestamp AND :maxTimestamp
        AND sender = :sender
        AND syncStatus != 'pending_delete'
    """)
    suspend fun countByAmountTimestampRangeSender(
        amount: Double,
        minTimestamp: Long,
        maxTimestamp: Long,
        sender: String
    ): Int

    // Legacy dedup query (kept for backward compat)
    @Query("""
        SELECT COUNT(*) FROM transactions 
        WHERE amount = :amount AND date = :date AND sender = :sender
        AND syncStatus != 'pending_delete'
    """)
    suspend fun countByAmountDateSender(amount: Double, date: String, sender: String): Int

    // ── Get latest SMS timestamp for incremental scan ───────────────────
    @Query("""
        SELECT MAX(timestamp) FROM transactions 
        WHERE source = 'sms' AND timestamp > 0
    """)
    suspend fun getLatestSmsTimestamp(): Long?

    // ── Analytics queries ───────────────────────────────────────────────
    @Query("""
        SELECT category, SUM(amount) as total 
        FROM transactions 
        WHERE type = 'expense' AND syncStatus != 'pending_delete'
        AND substr(date, 1, 7) = :yearMonth 
        GROUP BY category
    """)
    fun observeCategoryTotalsByMonth(yearMonth: String): Flow<List<CategoryTotal>>

    @Query("""
        SELECT SUM(amount) FROM transactions 
        WHERE type = 'expense' AND syncStatus != 'pending_delete'
        AND substr(date, 1, 7) = :yearMonth
    """)
    fun observeTotalSpendingByMonth(yearMonth: String): Flow<Double?>

    @Query("""
        SELECT SUM(amount) FROM transactions 
        WHERE type = 'income' AND syncStatus != 'pending_delete'
        AND substr(date, 1, 7) = :yearMonth
    """)
    fun observeTotalIncomeByMonth(yearMonth: String): Flow<Double?>

    // ── Merchant Learning queries ───────────────────────────────────────
    @Query("""
        UPDATE transactions 
        SET category = :category, categorySource = 'UserLearned'
        WHERE normalizedMerchant = :normalizedMerchant
        AND syncStatus != 'pending_delete'
    """)
    suspend fun updateCategoryByNormalizedMerchant(normalizedMerchant: String, category: String)

    @Query("SELECT * FROM transactions WHERE id = :id LIMIT 1")
    suspend fun getById(id: Long): TransactionEntity?

    @Query("""
        UPDATE transactions 
        SET category = :category, categorySource = :categorySource
        WHERE id = :id
    """)
    suspend fun updateCategoryById(id: Long, category: String, categorySource: String)
}
data class CategoryTotal(
    val category: String,
    val total: Double
)
