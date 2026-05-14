package com.app

import android.os.Bundle
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.fragment.app.FragmentActivity
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import java.util.concurrent.Executor
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import android.content.pm.PackageManager
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.ui.unit.dp
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import com.app.domain.repository.AuthRepository
import com.app.presentation.ui.FinanceAppRoot
import com.app.presentation.ui.theme.AppTheme
import com.app.data.local.TokenManager
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : FragmentActivity() {

    @Inject
    lateinit var authRepository: AuthRepository

    @Inject
    lateinit var tokenManager: TokenManager

    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val windowSizeClass = calculateWindowSizeClass(this)
            var isAuthenticated by remember { mutableStateOf(!tokenManager.isBiometricEnabled) }
            var showPrompt by remember { mutableStateOf(tokenManager.isBiometricEnabled) }
            
            // Lifecycle observer to lock the app when it goes to the background
            val lifecycleOwner = androidx.lifecycle.compose.LocalLifecycleOwner.current
            LaunchedEffect(lifecycleOwner) {
                val observer = androidx.lifecycle.LifecycleEventObserver { _, event ->
                    if (event == androidx.lifecycle.Lifecycle.Event.ON_STOP) {
                        // App is backgrounded, require auth again if biometric is enabled
                        if (tokenManager.isBiometricEnabled) {
                            isAuthenticated = false
                            showPrompt = true
                        }
                    }
                }
                lifecycleOwner.lifecycle.addObserver(observer)
                // Cleanup
                kotlinx.coroutines.suspendCancellableCoroutine<Unit> { continuation ->
                    continuation.invokeOnCancellation {
                        lifecycleOwner.lifecycle.removeObserver(observer)
                    }
                }
            }

            if (showPrompt) {
                androidx.compose.foundation.layout.Box(
                    modifier = androidx.compose.ui.Modifier
                        .fillMaxSize()
                        .background(com.app.presentation.ui.theme.UberBlack),
                    contentAlignment = androidx.compose.ui.Alignment.Center
                ) {
                    androidx.compose.material3.Icon(
                        imageVector = androidx.compose.material.icons.Icons.Default.Lock,
                        contentDescription = "Locked",
                        tint = com.app.presentation.ui.theme.UberWhite,
                        modifier = androidx.compose.ui.Modifier.size(48.dp)
                    )
                }

                LaunchedEffect(Unit) {
                    showBiometricPrompt(
                        onSuccess = {
                            isAuthenticated = true
                            showPrompt = false
                        },
                        onError = {
                            finish()
                        }
                    )
                }
            }

            if (isAuthenticated) {
                AppTheme {
                    var smsPermissionGranted by remember { mutableStateOf(false) }
                    val permissionLauncher = rememberLauncherForActivityResult(
                        contract = ActivityResultContracts.RequestMultiplePermissions()
                    ) { result ->
                        smsPermissionGranted = result[android.Manifest.permission.READ_SMS] == true &&
                                               result[android.Manifest.permission.RECEIVE_SMS] == true
                    }
                    LaunchedEffect(Unit) {
                        val readGranted = ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            android.Manifest.permission.READ_SMS
                        ) == PackageManager.PERMISSION_GRANTED
                        val receiveGranted = ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            android.Manifest.permission.RECEIVE_SMS
                        ) == PackageManager.PERMISSION_GRANTED
                        smsPermissionGranted = readGranted && receiveGranted
                    }
                    FinanceAppRoot(
                        windowSizeClass = windowSizeClass,
                        smsPermissionGranted = smsPermissionGranted,
                        onRequestPermission = {
                            val permissionsToRequest = mutableListOf(
                                android.Manifest.permission.READ_SMS,
                                android.Manifest.permission.RECEIVE_SMS
                            )
                            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
                                permissionsToRequest.add(android.Manifest.permission.POST_NOTIFICATIONS)
                            }
                            permissionLauncher.launch(permissionsToRequest.toTypedArray())
                        },
                        authRepository = authRepository
                    )
                }
            }
        }
    }

    private fun showBiometricPrompt(onSuccess: () -> Unit, onError: () -> Unit) {
        val executor = ContextCompat.getMainExecutor(this)
        val biometricPrompt = BiometricPrompt(this, executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    super.onAuthenticationError(errorCode, errString)
                    onError()
                }

                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    super.onAuthenticationSucceeded(result)
                    onSuccess()
                }

                override fun onAuthenticationFailed() {
                    super.onAuthenticationFailed()
                    // Allow retry
                }
            })

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle("BudGi Security")
            .setSubtitle("Unlock BudGi using your biometric credential")
            .setAllowedAuthenticators(androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_STRONG or androidx.biometric.BiometricManager.Authenticators.DEVICE_CREDENTIAL)
            .build()

        biometricPrompt.authenticate(promptInfo)
    }
}
