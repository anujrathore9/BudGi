package com.app.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.app.data.local.dao.GoalDao
import com.app.data.local.entity.GoalEntity
import com.app.data.remote.api.GoalApiService
import com.app.data.remote.dto.GoalDto
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.UUID
import javax.inject.Inject

data class GoalUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val message: String? = null
)

@HiltViewModel
class GoalViewModel @Inject constructor(
    private val goalDao: GoalDao,
    private val goalApi: GoalApiService
) : ViewModel() {

    private val _uiState = MutableStateFlow(GoalUiState())
    val uiState: StateFlow<GoalUiState> = _uiState.asStateFlow()

    val goals = goalDao.observeAll().stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList()
    )

    init {
        refreshFromServer()
    }

    fun refreshFromServer() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            try {
                val response = goalApi.list()
                if (response.isSuccessful && response.body()?.data != null) {
                    val serverGoals = response.body()!!.data!!.goals
                    goalDao.deleteAll()
                    goalDao.insertAll(serverGoals.map { it.toEntity() })
                }
            } catch (_: Exception) {
                // Offline — use cached data
            }
            _uiState.update { it.copy(isLoading = false) }
        }
    }

    fun createGoal(title: String, targetAmount: Double, deadline: String?, category: String) {
        if (title.isBlank() || targetAmount <= 0) {
            _uiState.update { it.copy(error = "Title and target amount are required") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            val clientId = UUID.randomUUID().toString()
            val entity = GoalEntity(
                clientId = clientId,
                title = title.trim(),
                targetAmount = targetAmount,
                deadline = deadline,
                category = category.ifBlank { "savings" },
                syncStatus = "pending_create"
            )
            goalDao.insert(entity)

            try {
                val dto = GoalDto(
                    title = title.trim(),
                    targetAmount = targetAmount,
                    deadline = deadline,
                    category = category.ifBlank { "savings" },
                    clientId = clientId
                )
                val response = goalApi.create(dto)
                if (response.isSuccessful && response.body()?.data?.goal != null) {
                    val serverGoal = response.body()!!.data!!.goal
                    goalDao.deleteByServerId(clientId) // remove by clientId-matching entry
                    goalDao.insert(serverGoal.toEntity())
                    _uiState.update { it.copy(message = "Goal created") }
                }
            } catch (_: Exception) {
                _uiState.update { it.copy(message = "Goal saved offline") }
            }
            _uiState.update { it.copy(isLoading = false) }
        }
    }

    fun addSavings(goal: GoalEntity, amount: Double) {
        if (amount <= 0) return
        viewModelScope.launch {
            val serverId = goal.serverId ?: return@launch
            try {
                val response = goalApi.update(serverId, mapOf("addAmount" to amount))
                if (response.isSuccessful && response.body()?.data?.goal != null) {
                    val updated = response.body()!!.data!!.goal
                    goalDao.insert(updated.toEntity())
                    _uiState.update { it.copy(message = "Savings added!") }
                }
            } catch (_: Exception) {
                // Offline: update locally
                goalDao.insert(goal.copy(currentAmount = goal.currentAmount + amount))
            }
        }
    }

    fun deleteGoal(goal: GoalEntity) {
        viewModelScope.launch {
            val serverId = goal.serverId
            if (serverId != null) {
                try {
                    goalApi.delete(serverId)
                } catch (_: Exception) { /* retry later */ }
                goalDao.deleteByServerId(serverId)
            }
            _uiState.update { it.copy(message = "Goal deleted") }
        }
    }

    fun clearMessage() {
        _uiState.update { it.copy(error = null, message = null) }
    }

    private fun GoalDto.toEntity() = GoalEntity(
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
