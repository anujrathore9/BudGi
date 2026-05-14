package com.app.presentation.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.WindowSizeClass
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.app.presentation.ui.theme.*
import com.app.presentation.viewmodel.ProfileViewModel
import com.app.presentation.viewmodel.ProfileUiState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(
    windowSizeClass: WindowSizeClass,
    onNavigate: (String) -> Unit,
    onLogout: () -> Unit,
    viewModel: ProfileViewModel = hiltViewModel()
) {
    val state by viewModel.uiState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    val isExpanded = windowSizeClass.widthSizeClass == WindowWidthSizeClass.Expanded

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

    // Only navigate to login if user was explicitly logged out (isLoaded=true means data finished loading)
    // This prevents the race condition where Room DB hasn't emitted user yet
    LaunchedEffect(state.user, state.isLoaded) {
        if (state.isLoaded && state.user == null) {
            onLogout()
        }
    }

    Scaffold(
        modifier = Modifier
            .statusBarsPadding()
            .navigationBarsPadding(),
        topBar = {
            CenterAlignedTopAppBar(
                title = { Text("Profile", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold) },
                colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                )
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { padding ->
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            val maxWidth = maxWidth
            val contentPadding = if (maxWidth > 600.dp) Dimens.paddingExtraLarge else Dimens.paddingMedium

            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .widthIn(max = 1000.dp)
                    .align(Alignment.TopCenter),
                contentPadding = PaddingValues(contentPadding),
                verticalArrangement = Arrangement.spacedBy(Dimens.spacingExtraLarge)
            ) {
                item {
                    UserProfileHeader(
                        name = state.user?.fullName ?: "Guest", 
                        email = state.user?.email ?: "Not logged in"
                    )
                }

                if (isExpanded) {
                    item {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(Dimens.paddingLarge)
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                ProfileSectionTitle("Settings")
                                SettingsCard(viewModel, state, onNavigate)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                ProfileSectionTitle("Support")
                                SupportCard(onNavigate)
                                LogoutButton(onLogoutClick = { viewModel.logout() })
                                Spacer(modifier = Modifier.height(Dimens.paddingSmall))
                                DeleteAccountButton(onDeleteClick = { viewModel.deleteAccount() })
                            }
                        }
                    }
                } else {
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(Dimens.spacingLarge)) {
                            ProfileSectionTitle("Settings")
                            SettingsCard(viewModel, state, onNavigate)
                        }
                    }

                    if (state.isSyncing) {
                        item {
                            Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                                CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                            }
                        }
                    }

                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(Dimens.spacingLarge)) {
                            ProfileSectionTitle("Support")
                            SupportCard(onNavigate)
                        }
                    }

                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(Dimens.paddingSmall)) {
                            LogoutButton(onLogoutClick = { viewModel.logout() })
                            DeleteAccountButton(onDeleteClick = { viewModel.deleteAccount() })
                        }
                    }
                }

                item { Spacer(modifier = Modifier.height(80.dp)) }
            }
        }
    }
}

@Composable
private fun ProfileSectionTitle(title: String) {
    Text(
        title,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.onBackground,
        modifier = Modifier.padding(horizontal = Dimens.spacingSmall)
    )
}

@Composable
private fun SettingsCard(viewModel: ProfileViewModel, state: ProfileUiState, onNavigate: (String) -> Unit) {
    Card(
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = CardDefaults.outlinedCardBorder()
    ) {
        Column {
            SettingsItem(
                icon = Icons.Outlined.Security, 
                title = "Security", 
                subtitle = "App lock & biometric",
                onClick = { onNavigate("profile_security") }
            )
            HorizontalDivider(modifier = Modifier.padding(horizontal = Dimens.paddingMedium), thickness = 0.5.dp, color = MaterialTheme.colorScheme.outlineVariant)

            SettingsItem(
                icon = Icons.Outlined.CloudUpload,
                title = "Backup Data",
                subtitle = "Sync transactions and budgets to cloud",
                onClick = { viewModel.backupData() }
            )
            HorizontalDivider(modifier = Modifier.padding(horizontal = Dimens.paddingMedium), thickness = 0.5.dp, color = MaterialTheme.colorScheme.outlineVariant)
            SettingsItem(
                icon = Icons.Outlined.CloudDownload,
                title = "Restore Data",
                subtitle = "Recover data from your account",
                onClick = { viewModel.restoreData() }
            )
        }
    }
}

@Composable
private fun SupportCard(onNavigate: (String) -> Unit) {
    Card(
        shape = RoundedCornerShape(Dimens.cardCornerRadius),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = CardDefaults.outlinedCardBorder()
    ) {
        Column {
            SettingsItem(
                icon = Icons.Outlined.HelpOutline, 
                title = "Help Center",
                onClick = { onNavigate("profile_help") }
            )
            HorizontalDivider(modifier = Modifier.padding(horizontal = Dimens.paddingMedium), thickness = 0.5.dp, color = MaterialTheme.colorScheme.outlineVariant)
            SettingsItem(
                icon = Icons.Outlined.Info, 
                title = "About BudGi", 
                subtitle = "Version 1.1.0",
                onClick = { onNavigate("profile_about") }
            )
        }
    }
}

@Composable
private fun LogoutButton(onLogoutClick: () -> Unit) {
    Button(
        onClick = onLogoutClick,
        modifier = Modifier.fillMaxWidth().height(56.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant, 
            contentColor = MaterialTheme.colorScheme.onSurface
        ),
        shape = RoundedCornerShape(Dimens.buttonCornerRadius)
    ) {
        Text("Logout", fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun DeleteAccountButton(onDeleteClick: () -> Unit) {
    var showDialog by remember { mutableStateOf(false) }

    Button(
        onClick = { showDialog = true },
        modifier = Modifier.fillMaxWidth().height(56.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = MaterialTheme.colorScheme.errorContainer.copy(alpha = 0.1f), 
            contentColor = MaterialTheme.colorScheme.error
        ),
        shape = RoundedCornerShape(Dimens.buttonCornerRadius),
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.2f))
    ) {
        Text("Delete Account", fontWeight = FontWeight.Bold)
    }

    if (showDialog) {
        AlertDialog(
            onDismissRequest = { showDialog = false },
            title = { Text("Delete Account") },
            text = { Text("Are you sure you want to delete your account? This action cannot be undone.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        showDialog = false
                        onDeleteClick()
                    }
                ) {
                    Text("Delete", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}

@Composable
fun UserProfileHeader(name: String, email: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(Dimens.spacingSmall),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(Dimens.paddingMedium)
    ) {
        Box(
            modifier = Modifier
                .size(72.dp)
                .clip(CircleShape)
                .background(MaterialTheme.colorScheme.primary),
            contentAlignment = Alignment.Center
        ) {
            Text(
                name.takeIf { it.isNotEmpty() }?.take(1)?.uppercase() ?: "U",
                style = MaterialTheme.typography.headlineMedium,
                color = MaterialTheme.colorScheme.onPrimary,
                fontWeight = FontWeight.Bold
            )
        }
        Column {
            Text(name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(email, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}

@Composable
fun SettingsItem(
    icon: ImageVector, 
    title: String, 
    subtitle: String? = null,
    onClick: (() -> Unit)? = null
) {
    Surface(
        onClick = { onClick?.invoke() },
        color = Color.Transparent,
        enabled = onClick != null
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(Dimens.paddingMedium),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(Dimens.paddingMedium)
        ) {
            Box(
                modifier = Modifier.size(40.dp).clip(CircleShape).background(MaterialTheme.colorScheme.surfaceVariant),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(20.dp))
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                if (subtitle != null) {
                    Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
            Icon(Icons.Outlined.ChevronRight, contentDescription = null, tint = MaterialTheme.colorScheme.secondary, modifier = Modifier.size(Dimens.iconSizeSmall))
        }
    }
}
