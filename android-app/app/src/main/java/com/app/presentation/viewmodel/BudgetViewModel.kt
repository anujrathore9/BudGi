package com.app.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.app.domain.model.Budget
import com.app.domain.repository.TransactionRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class BudgetUiState(
    val budgets: List<Budget> = emptyList(),
    val totalBudget: Double = 0.0,
    val totalSpent: Double = 0.0,
    val isLoading: Boolean = false
)

@HiltViewModel
class BudgetViewModel @Inject constructor(
    private val repository: TransactionRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(BudgetUiState())
    val uiState: StateFlow<BudgetUiState> = _uiState.asStateFlow()

    init {
        loadBudgets()
    }

    private fun loadBudgets() {
        repository.observeBudgets()
            .onEach { budgets ->
                _uiState.update { it.copy(
                    budgets = budgets,
                    totalBudget = budgets.sumOf { b -> b.limit },
                    totalSpent = budgets.sumOf { b -> b.spentAmount }
                ) }
            }.launchIn(viewModelScope)
    }

    fun addOrUpdateBudget(category: String, limit: Double) {
        viewModelScope.launch {
            repository.saveBudget(
                Budget(
                    category = category,
                    limit = limit,
                    period = "monthly"
                )
            )
        }
    }
    
    fun deleteBudget(id: String) {
        viewModelScope.launch {
            repository.deleteBudget(id)
        }
    }
}
