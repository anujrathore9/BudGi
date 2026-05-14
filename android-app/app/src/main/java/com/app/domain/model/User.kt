package com.app.domain.model

data class User(
    val id: String = "",
    val name: String = "",
    val email: String = "",
    val currency: String = "INR",
    val monthlyIncome: Double = 0.0,
    val plan: String = "free",
    val profileImage: String? = null,
    val healthScore: Int? = null,
    val isEmailVerified: Boolean = false,
    // Legacy compatibility
    val fullName: String = "",
    val phoneNumber: String = ""
) {
    val displayName: String get() = name.ifBlank { fullName }
    val uid: String get() = id
}
