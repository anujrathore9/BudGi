package com.app.presentation.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.app.presentation.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SecurityScreen(
    onBack: () -> Unit,
    viewModel: com.app.presentation.viewmodel.ProfileViewModel = androidx.hilt.navigation.compose.hiltViewModel()
) {
    val state by viewModel.uiState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(state.message, state.error) {
        state.message?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.clearMessage()
        }
        state.error?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.clearMessage()
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Security") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { padding ->
        Column(modifier = Modifier.padding(padding).padding(16.dp)) {
            SecurityOption(
                title = "Biometric Authentication", 
                subtitle = "Use fingerprint or face ID to unlock BudGi", 
                checked = state.isBiometricEnabled,
                onCheckedChange = { viewModel.setBiometricEnabled(it) }
            )
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Button(
                onClick = { viewModel.forgotPassword() },
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = UberCard)
            ) {
                Text("Change Password", color = UberWhite)
            }
        }
    }
}

@Composable
private fun SecurityOption(title: String, subtitle: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleMedium, color = UberWhite)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = UberSecondaryText)
        }
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HelpCenterScreen(onBack: () -> Unit) {
    val context = androidx.compose.ui.platform.LocalContext.current

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Help Center") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(modifier = Modifier.padding(padding).padding(16.dp)) {
            item {
                Text("FAQ", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = UberWhite)
                Spacer(modifier = Modifier.height(16.dp))
                FAQItem("How to add a transaction?", "Go to Home and click on the FAB button.")
                FAQItem("How to set a budget?", "Navigate to Planner tab and click Add Budget.")
                Spacer(modifier = Modifier.height(24.dp))
                Text("Contact Support", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = UberWhite)
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {
                        val intent = android.content.Intent(android.content.Intent.ACTION_SENDTO).apply {
                            data = android.net.Uri.parse("mailto:support@budgi.app")
                            putExtra(android.content.Intent.EXTRA_SUBJECT, "BudGi Support Request")
                        }
                        context.startActivity(android.content.Intent.createChooser(intent, "Send Email"))
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.Email, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Email Support (support@budgi.app)")
                }
            }
        }
    }
}

@Composable
fun FAQItem(question: String, answer: String) {
    Column(modifier = Modifier.padding(vertical = 8.dp)) {
        Text(question, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)
        Text(answer, style = MaterialTheme.typography.bodyMedium, color = UberSecondaryText)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AboutScreen(onBack: () -> Unit) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("About BudGi") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier.fillMaxSize().padding(padding).padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            BudGiLogo()
            Spacer(modifier = Modifier.height(24.dp))
            Text("BudGi", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = UberWhite)
            Text("Version 1.1.0", style = MaterialTheme.typography.bodyMedium, color = UberSecondaryText)
            Spacer(modifier = Modifier.height(24.dp))
            Text(
                "BudGi helps users track expenses, budgets, and financial goals easily.",
                style = MaterialTheme.typography.bodyLarge,
                color = UberWhite,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
        }
    }
}
