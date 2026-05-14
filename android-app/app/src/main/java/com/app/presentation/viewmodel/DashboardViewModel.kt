package com.app.presentation.viewmodel

import java.util.UUID

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.app.data.remote.websocket.WebSocketEvent
import com.app.data.remote.websocket.WebSocketManager
import com.app.domain.model.AnalyticsSummary
import com.app.domain.model.Transaction
import com.app.domain.usecase.GetDashboardAnalyticsUseCase
import com.app.domain.usecase.GetTransactionsUseCase
import com.app.domain.usecase.ProcessSmsUseCase
import com.app.domain.usecase.SyncTransactionsUseCase
import com.app.utils.NotificationHelper
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class DateFilter(val displayName: String) {
    THIS_WEEK("This Week"),
    THIS_MONTH("This Month"),
    LAST_MONTH("Last Month"),
    LAST_3_MONTHS("Last 3 Months"),
    LAST_6_MONTHS("Last 6 Months"),
    ALL_TIME("All Time")
}

data class DashboardUiState(
    val loading: Boolean = false,
    val syncing: Boolean = false,
    val dateFilter: DateFilter = DateFilter.THIS_MONTH,
    val analyticsSummary: AnalyticsSummary = AnalyticsSummary(),
    val transactions: List<Transaction> = emptyList(),
    val error: String? = null,
    val syncMessage: String? = null
)

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val getDashboardAnalyticsUseCase: GetDashboardAnalyticsUseCase,
    private val getTransactionsUseCase: GetTransactionsUseCase,
    private val processSmsUseCase: ProcessSmsUseCase,
    private val syncTransactionsUseCase: SyncTransactionsUseCase,
    private val webSocketManager: WebSocketManager,
    private val notificationHelper: NotificationHelper,
    private val transactionRepository: com.app.domain.repository.TransactionRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(DashboardUiState())
    val uiState: StateFlow<DashboardUiState> = _uiState.asStateFlow()

    init {
        observeTransactionsAndAnalytics()
        observeWebSocketEvents()
        // Ensure WebSocket is connected (handles app restart when already logged in)
        webSocketManager.connect()
    }

    private fun observeTransactionsAndAnalytics() {
        viewModelScope.launch {
            getTransactionsUseCase().collect { items ->
                _uiState.update { state ->
                    // Get current budgets (we'll fetch them separately or assume totalBudget is in AnalyticsSummary if needed)
                    // For now, let's just use 0.0 for totalBudget if we don't have budgets observed here.
                    // Actually, let's observe budgets to get total budget
                    val analytics = getDashboardAnalyticsUseCase.invoke(
                        transactions = items,
                        dateFilter = state.dateFilter,
                        totalBudget = state.analyticsSummary.totalBudget
                    )
                    state.copy(transactions = items, analyticsSummary = analytics, error = null)
                }
            }
        }
    }

    fun setDateFilter(filter: DateFilter) {
        _uiState.update { state ->
            val analytics = getDashboardAnalyticsUseCase.invoke(
                transactions = state.transactions,
                dateFilter = filter,
                totalBudget = state.analyticsSummary.totalBudget
            )
            state.copy(dateFilter = filter, analyticsSummary = analytics)
        }
    }

    /**
     * Subscribe to WebSocket events and trigger appropriate actions.
     * This bridges the real-time push from the backend to the UI layer.
     */
    private fun observeWebSocketEvents() {
        viewModelScope.launch {
            webSocketManager.events.collect { event ->
                when (event) {
                    is WebSocketEvent.Connected -> {
                        // Connection established — do a background sync
                        syncWithServer()
                    }
                    is WebSocketEvent.TransactionAdded, is WebSocketEvent.TransactionDeleted -> {
                        // New or deleted transaction from web or another device — refresh from server
                        refreshFromServer()
                    }
                    is WebSocketEvent.ImportDone -> {
                        // CSV import completed on web — pull new data
                        refreshFromServer()
                        _uiState.update { it.copy(syncMessage = "Import synced from web") }
                    }
                    is WebSocketEvent.BudgetsUpdated, is WebSocketEvent.GoalsUpdated -> {
                        // Refresh data when budgets or goals are updated elsewhere
                        refreshFromServer()
                    }
                    is WebSocketEvent.AlertNew -> {
                        // New alert — show notification
                        notificationHelper.showAlert(
                            type = "alert",
                            message = event.message ?: "New alert received"
                        )
                    }
                    is WebSocketEvent.BudgetExceeded -> {
                        // Budget exceeded — show high-priority notification
                        val category = event.category ?: "Unknown"
                        val summary = _uiState.value.analyticsSummary
                        notificationHelper.showBudgetExceeded(
                            category = category,
                            spent = summary.monthlySpending,
                            limit = summary.totalBudget
                        )
                        // Also refresh to get updated budget data
                        refreshFromServer()
                    }
                    is WebSocketEvent.HealthScoreUpdated -> {
                        // Health score changed — refresh to update display
                        refreshFromServer()
                    }
                    is WebSocketEvent.WeeklySummary -> {
                        notificationHelper.showAlert(
                            type = "weekly_summary",
                            message = "Your weekly financial summary is ready!"
                        )
                    }
                }
            }
        }
    }

    fun readAndProcessSms() {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            runCatching {
                processSmsUseCase()
            }.onSuccess {
                syncWithServer() // Automatically push newly parsed SMS to server
            }.onFailure { error ->
                _uiState.update { it.copy(error = error.message ?: "Failed to read SMS") }
            }
            _uiState.update { it.copy(loading = false) }
        }
    }

    fun syncWithServer() {
        viewModelScope.launch {
            _uiState.update { it.copy(syncing = true, syncMessage = null) }
            syncTransactionsUseCase()
                .onSuccess {
                    _uiState.update { it.copy(syncing = false, syncMessage = "Synced successfully") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(syncing = false, error = e.message ?: "Sync failed") }
                }
        }
    }

    /**
     * Light refresh from server — pulls delta changes without pushing pending items.
     * Called in response to WebSocket events.
     */
    private fun refreshFromServer() {
        viewModelScope.launch {
            try {
                syncTransactionsUseCase()
            } catch (_: Exception) { /* Silent refresh failure */ }
        }
    }

    fun clearError() {
        _uiState.update { it.copy(error = null, syncMessage = null) }
    }

    fun clearActivity() {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            transactionRepository.clearAllTransactions()
                .onSuccess {
                    _uiState.update { it.copy(loading = false, syncMessage = "Activity cleared") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(loading = false, error = e.message ?: "Failed to clear activity") }
                }
        }
    }

    fun addTransaction(
        amount: Double,
        type: String,
        category: String,
        merchant: String,
        date: String,
        splitDetails: List<com.app.domain.model.SplitDetail> = emptyList()
    ) {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            val tx = Transaction(
                amount = amount,
                type = type,
                category = category,
                merchant = merchant,
                date = date,
                source = "manual",
                clientId = UUID.randomUUID().toString(),
                splitDetails = splitDetails
            )
            transactionRepository.createTransaction(tx)
                .onSuccess {
                    syncWithServer()
                }
                .onFailure { e ->
                    _uiState.update { it.copy(loading = false, error = e.message ?: "Failed to add transaction") }
                }
            _uiState.update { it.copy(loading = false) }
        }
    }

    /**
     * Apply a category change to a transaction, with optional merchant learning.
     * @param transactionId The ID of the transaction being edited
     * @param newCategory The new category
     * @param applyToPast Bulk-update all past transactions from same merchant
     * @param applyToFuture Save mapping so future SMS transactions auto-categorize
     */
    fun applyCategoryToMerchant(
        transactionId: String,
        newCategory: String,
        applyToPast: Boolean,
        applyToFuture: Boolean
    ) {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            transactionRepository.applyCategoryToMerchant(
                transactionId = transactionId,
                newCategory = newCategory,
                applyToPast = applyToPast,
                applyToFuture = applyToFuture
            ).onSuccess {
                val msg = buildString {
                    append("Category updated")
                    if (applyToPast) append(" + past transactions")
                    if (applyToFuture) append(" + future auto-categorization")
                }
                _uiState.update { it.copy(loading = false, syncMessage = msg) }
            }.onFailure { e ->
                _uiState.update { it.copy(loading = false, error = e.message ?: "Failed to update category") }
            }
        }
    }
}
