package com.app.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.app.data.local.entity.MerchantCategoryMappingEntity

@Dao
interface MerchantCategoryMappingDao {

    /**
     * Look up a learned category by normalized merchant fingerprint.
     */
    @Query("SELECT * FROM merchant_category_mappings WHERE normalizedMerchant = :normalizedMerchant LIMIT 1")
    suspend fun findByNormalizedMerchant(normalizedMerchant: String): MerchantCategoryMappingEntity?

    /**
     * Upsert a merchant→category mapping.
     * REPLACE strategy ensures we always keep the latest user preference.
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(mapping: MerchantCategoryMappingEntity): Long

    /**
     * Get all mappings (for sync to server).
     */
    @Query("SELECT * FROM merchant_category_mappings")
    suspend fun getAll(): List<MerchantCategoryMappingEntity>

    /**
     * Replace all mappings (used when syncing from server).
     */
    @Query("DELETE FROM merchant_category_mappings")
    suspend fun deleteAll()

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(mappings: List<MerchantCategoryMappingEntity>)
}
