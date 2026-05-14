package com.app.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.app.data.local.dao.ChatMessageDao
import com.app.data.local.entity.ChatMessageEntity
import com.app.data.remote.api.AIChatApiService
import com.app.data.remote.dto.AIChatRequest
import com.app.data.remote.dto.ChatMessageDto
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AIChatMessage(
    val role: String,    // "user" or "assistant"
    val content: String,
    val isLoading: Boolean = false
)

data class AIChatUiState(
    val messages: List<AIChatMessage> = emptyList(),
    val isLoading: Boolean = false,
    val error: String? = null,
    val healthScore: Int? = null,
    val healthLabel: String? = null
)

@HiltViewModel
class AIChatViewModel @Inject constructor(
    private val aiChatApi: AIChatApiService,
    private val chatMessageDao: ChatMessageDao
) : ViewModel() {

    private val _uiState = MutableStateFlow(AIChatUiState())
    val uiState: StateFlow<AIChatUiState> = _uiState.asStateFlow()

    init {
        loadLocalCache()
        loadHistory()
        loadHealthScore()
    }

    /**
     * Load cached messages from Room DB first (instant, offline-capable)
     */
    private fun loadLocalCache() {
        viewModelScope.launch {
            try {
                val cached = chatMessageDao.getAll()
                if (cached.isNotEmpty()) {
                    _uiState.update { state ->
                        state.copy(messages = cached.map { AIChatMessage(it.role, it.content) })
                    }
                }
            } catch (_: Exception) { /* Room not ready */ }
        }
    }

    /**
     * Load history from server and update local cache
     */
    private fun loadHistory() {
        viewModelScope.launch {
            try {
                val response = aiChatApi.getHistory()
                if (response.isSuccessful && response.body()?.data != null) {
                    val history = response.body()!!.data!!.messages
                    val messages = history.map { AIChatMessage(it.role, it.content) }
                    _uiState.update { state -> state.copy(messages = messages) }

                    // Update local cache
                    chatMessageDao.deleteAll()
                    chatMessageDao.insertAll(history.map {
                        ChatMessageEntity(role = it.role, content = it.content)
                    })
                }
            } catch (_: Exception) { /* Offline — using local cache */ }
        }
    }

    private fun loadHealthScore() {
        viewModelScope.launch {
            try {
                val response = aiChatApi.getHealthScore()
                if (response.isSuccessful && response.body()?.data != null) {
                    val data = response.body()!!.data!!
                    _uiState.update { it.copy(healthScore = data.score, healthLabel = data.label) }
                }
            } catch (_: Exception) { /* Offline */ }
        }
    }

    fun sendMessage(userMessage: String) {
        if (userMessage.isBlank()) return

        val userMsg = AIChatMessage(role = "user", content = userMessage.trim())
        val loadingMsg = AIChatMessage(role = "assistant", content = "", isLoading = true)

        _uiState.update { state ->
            state.copy(
                messages = state.messages + userMsg + loadingMsg,
                isLoading = true,
                error = null
            )
        }

        // Cache user message locally
        viewModelScope.launch {
            chatMessageDao.insert(ChatMessageEntity(role = "user", content = userMessage.trim()))
        }

        viewModelScope.launch {
            try {
                val chatMessages = _uiState.value.messages
                    .filter { !it.isLoading }
                    .map { ChatMessageDto(it.role, it.content) }

                val response = aiChatApi.chat(AIChatRequest(chatMessages))
                if (response.isSuccessful && response.body()?.data != null) {
                    val reply = response.body()!!.data!!.reply
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.dropLast(1) + AIChatMessage("assistant", reply),
                            isLoading = false
                        )
                    }
                    // Cache assistant reply locally
                    chatMessageDao.insert(ChatMessageEntity(role = "assistant", content = reply))
                } else {
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.dropLast(1),
                            isLoading = false,
                            error = "Failed to get response"
                        )
                    }
                }
            } catch (e: Exception) {
                _uiState.update { state ->
                    state.copy(
                        messages = state.messages.dropLast(1),
                        isLoading = false,
                        error = e.message ?: "Network error"
                    )
                }
            }
        }
    }

    /**
     * Send a suggestion chip message (auto-fills and sends)
     */
    fun sendSuggestion(suggestion: String) {
        // Strip emoji prefix if present (e.g., "📊 How am I spending?" → "How am I spending?")
        val cleanText = suggestion.replace(Regex("^[\\p{So}\\p{Cn}]+\\s*"), "").trim()
        if (cleanText.isNotBlank()) {
            sendMessage(cleanText)
        }
    }

    fun clearHistory() {
        viewModelScope.launch {
            try {
                aiChatApi.clearHistory()
                chatMessageDao.deleteAll()
                _uiState.update { it.copy(messages = emptyList()) }
            } catch (_: Exception) {
                _uiState.update { it.copy(error = "Failed to clear history") }
            }
        }
    }

    fun clearError() {
        _uiState.update { it.copy(error = null) }
    }
}
