package com.app.data.local.db

import androidx.room.Database
import androidx.room.RoomDatabase
import com.app.data.local.dao.*
import com.app.data.local.entity.*

@Database(
    entities = [
        TransactionEntity::class,
        CategoryEntity::class,
        BudgetEntity::class,
        UserEntity::class,
        GoalEntity::class,
        PendingOperationEntity::class,
        ChatMessageEntity::class,
        MerchantCategoryMappingEntity::class,
    ],
    version = 8,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun transactionDao(): TransactionDao
    abstract fun budgetDao(): BudgetDao
    abstract fun userDao(): UserDao
    abstract fun goalDao(): GoalDao
    abstract fun pendingOperationDao(): PendingOperationDao
    abstract fun chatMessageDao(): ChatMessageDao
    abstract fun merchantCategoryMappingDao(): MerchantCategoryMappingDao
}
