package com.app.data.repository

import com.app.data.local.TokenManager
import com.app.data.local.dao.UserDao
import com.app.data.local.entity.UserEntity
import com.app.data.remote.api.AuthApiService
import com.app.data.remote.dto.*
import com.app.domain.model.User
import com.app.domain.repository.AuthRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepositoryImpl @Inject constructor(
    private val authApi: AuthApiService,
    private val tokenManager: TokenManager,
    private val userDao: UserDao,
    private val webSocketManager: com.app.data.remote.websocket.WebSocketManager
) : AuthRepository {

    override val currentUser: Flow<User?> = userDao.getLoggedInUser().map { entity ->
        entity?.toDomain()
    }

    override val isLoggedIn: Boolean
        get() = tokenManager.isLoggedIn

    override suspend fun login(email: String, password: String): Result<Unit> = runCatching {
        val response = authApi.login(LoginRequest(email.trim().lowercase(), password))
        if (!response.isSuccessful) {
            val errorMsg = response.errorBody()?.string() ?: "Login failed"
            throw Exception(parseErrorMessage(errorMsg))
        }

        val body = response.body() ?: throw Exception("Empty response from server")
        if (!body.success || body.data == null) {
            throw Exception(body.message)
        }

        val authData = body.data
        tokenManager.saveAuthData(authData.token, authData.refreshToken, authData.user)
        saveUserLocally(authData.user)
        // Connect WebSocket after successful login
        webSocketManager.connect()
    }

    override suspend fun signUp(name: String, email: String, password: String, currency: String): Result<Unit> = runCatching {
        val response = authApi.register(RegisterRequest(
            name = name.trim(),
            email = email.trim().lowercase(),
            password = password,
            currency = currency
        ))

        if (!response.isSuccessful) {
            val errorMsg = response.errorBody()?.string() ?: "Registration failed"
            throw Exception(parseErrorMessage(errorMsg))
        }

        val body = response.body() ?: throw Exception("Empty response from server")
        if (!body.success || body.data == null) {
            throw Exception(body.message)
        }

        val authData = body.data
        tokenManager.saveAuthData(authData.token, authData.refreshToken, authData.user)
        saveUserLocally(authData.user)
        // Connect WebSocket after successful signup
        webSocketManager.connect()
    }

    override suspend fun logout() {
        // Disconnect WebSocket before clearing tokens
        webSocketManager.disconnect()
        try { authApi.logout() } catch (_: Exception) { /* Best-effort server logout */ }
        tokenManager.clearAll()
        userDao.logoutAll()
    }

    override suspend fun refreshToken(): Result<Unit> = runCatching {
        val refreshToken = tokenManager.refreshToken ?: throw Exception("No refresh token")
        val response = authApi.refresh(RefreshRequest(refreshToken))

        if (!response.isSuccessful) {
            tokenManager.clearAll()
            throw Exception("Session expired — please log in again")
        }

        val body = response.body() ?: throw Exception("Empty response")
        if (!body.success || body.data == null) {
            tokenManager.clearAll()
            throw Exception(body.message)
        }

        val authData = body.data
        tokenManager.saveAuthData(authData.token, authData.refreshToken, authData.user)
        saveUserLocally(authData.user)
        // Reconnect WebSocket with new token
        webSocketManager.disconnect()
        webSocketManager.connect()
    }

    override suspend fun getProfile(): Result<User> = runCatching {
        val response = authApi.getProfile()
        if (!response.isSuccessful) throw Exception("Failed to fetch profile")

        val body = response.body() ?: throw Exception("Empty response")
        val userDto = body.data?.user ?: throw Exception("User data missing")

        tokenManager.cachedUser = userDto
        saveUserLocally(userDto)
        userDto.toDomain()
    }

    override suspend fun updateProfile(name: String?, currency: String?, monthlyIncome: Double?): Result<User> = runCatching {
        val response = authApi.updateProfile(UpdateProfileRequest(
            name = name,
            currency = currency,
            monthlyIncome = monthlyIncome
        ))

        if (!response.isSuccessful) throw Exception("Failed to update profile")

        val body = response.body() ?: throw Exception("Empty response")
        val userDto = body.data?.user ?: throw Exception("User data missing")

        tokenManager.cachedUser = userDto
        saveUserLocally(userDto)
        userDto.toDomain()
    }

    override suspend fun forgotPassword(email: String): Result<Unit> = runCatching {
        val requestBody = mapOf("email" to email)
        val response = authApi.forgotPassword(requestBody)
        if (!response.isSuccessful) {
            val errorMsg = response.errorBody()?.string() ?: "Failed to request password reset"
            throw Exception(parseErrorMessage(errorMsg))
        }
    }

    override suspend fun deleteAccount(): Result<Unit> = runCatching {
        val response = authApi.deleteAccount()
        if (!response.isSuccessful) {
            val errorMsg = response.errorBody()?.string() ?: "Failed to delete account"
            throw Exception(parseErrorMessage(errorMsg))
        }
        logout()
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private suspend fun saveUserLocally(dto: UserDto) {
        userDao.logoutAll()
        userDao.insertUser(UserEntity(
            uid = dto.id,
            name = dto.name,
            fullName = dto.name,
            email = dto.email,
            currency = dto.currency,
            monthlyIncome = dto.monthlyIncome,
            financialGoal = dto.financialGoal,
            plan = dto.plan,
            profileImage = dto.profileImage,
            healthScore = dto.healthScore,
            isEmailVerified = dto.isEmailVerified,
            isLoggedIn = true
        ))
    }

    private fun parseErrorMessage(errorBody: String): String {
        return try {
            val gson = com.google.gson.Gson()
            val error = gson.fromJson(errorBody, ApiResponse::class.java)
            error.message
        } catch (_: Exception) {
            "Something went wrong"
        }
    }

    private fun UserEntity.toDomain() = User(
        id = uid,
        name = name.ifBlank { fullName },
        email = email,
        currency = currency,
        monthlyIncome = monthlyIncome,
        plan = plan,
        profileImage = profileImage,
        healthScore = healthScore,
        isEmailVerified = isEmailVerified
    )

    private fun UserDto.toDomain() = User(
        id = id,
        name = name,
        email = email,
        currency = currency,
        monthlyIncome = monthlyIncome,
        plan = plan,
        profileImage = profileImage,
        healthScore = healthScore,
        isEmailVerified = isEmailVerified
    )
}
