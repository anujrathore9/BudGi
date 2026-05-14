package com.app.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.app.domain.model.User
import com.app.domain.repository.AuthRepository
import com.app.domain.repository.TransactionRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ProfileUiState(
    val isSyncing: Boolean = false,
    val message: String? = null,
    val error: String? = null,
    val user: User? = null,
    val isLoaded: Boolean = false,
    val isBiometricEnabled: Boolean = false
)

@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val repository: TransactionRepository,
    private val authRepository: AuthRepository,
    private val tokenManager: com.app.data.local.TokenManager
) : ViewModel() {

    private val _uiState = MutableStateFlow(ProfileUiState())
    val uiState = _uiState.asStateFlow()

    init {
        _uiState.update { it.copy(isBiometricEnabled = tokenManager.isBiometricEnabled) }
        viewModelScope.launch {
            authRepository.currentUser.collect { user ->
                _uiState.update { it.copy(user = user, isLoaded = true) }
            }
        }
        // Fetch fresh profile from server to ensure data is current
        viewModelScope.launch {
            try { authRepository.getProfile() } catch (_: Exception) { /* offline ok */ }
        }
    }

    fun logout() {
        viewModelScope.launch {
            authRepository.logout()
        }
    }

    fun backupData() {
        viewModelScope.launch {
            _uiState.update { it.copy(isSyncing = true, message = null, error = null) }
            repository.syncWithServer()
                .onSuccess {
                    _uiState.update { it.copy(isSyncing = false, message = "Sync successful!") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isSyncing = false, error = "Sync failed: ${e.message}") }
                }
        }
    }

    fun restoreData() {
        viewModelScope.launch {
            _uiState.update { it.copy(isSyncing = true, message = null, error = null) }
            repository.refreshFromServer()
                .onSuccess {
                    _uiState.update { it.copy(isSyncing = false, message = "Restore successful!") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isSyncing = false, error = "Restore failed: ${e.message}") }
                }
        }
    }

    fun clearMessage() {
        _uiState.update { it.copy(message = null, error = null) }
    }

    fun setBiometricEnabled(enabled: Boolean) {
        tokenManager.isBiometricEnabled = enabled
        _uiState.update { it.copy(isBiometricEnabled = enabled) }
    }

    fun forgotPassword() {
        val email = _uiState.value.user?.email ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSyncing = true, message = null, error = null) }
            authRepository.forgotPassword(email)
                .onSuccess {
                    _uiState.update { it.copy(isSyncing = false, message = "Password reset link sent to your email!") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isSyncing = false, error = "Failed to send reset link: ${e.message}") }
                }
        }
    }

    fun deleteAccount() {
        viewModelScope.launch {
            _uiState.update { it.copy(isSyncing = true, message = null, error = null) }
            authRepository.deleteAccount()
                .onSuccess {
                    // Assuming deleteAccount clears token internally or we just call logout
                    logout()
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isSyncing = false, error = "Failed to delete account: ${e.message}") }
                }
        }
    }
}
