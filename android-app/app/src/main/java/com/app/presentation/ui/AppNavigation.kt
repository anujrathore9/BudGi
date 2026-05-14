package com.app.presentation.ui

import android.content.Context

import androidx.compose.animation.*
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ReceiptLong
import androidx.compose.material.icons.automirrored.outlined.ReceiptLong
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.WindowSizeClass
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.navigation
import androidx.navigation.compose.rememberNavController
import com.app.domain.repository.AuthRepository
import com.app.presentation.ui.theme.*
import com.app.presentation.viewmodel.DashboardViewModel

private data class AppDestination(
    val route: String,
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
)

private val destinations = listOf(
    AppDestination("dashboard", "Home", Icons.Filled.GridView, Icons.Outlined.GridView),
    AppDestination("transactions", "Activity", Icons.AutoMirrored.Filled.ReceiptLong, Icons.AutoMirrored.Outlined.ReceiptLong),
    AppDestination("insights", "Analysis", Icons.Filled.PieChart, Icons.Outlined.PieChart),
    AppDestination("budget", "Planner", Icons.Filled.AccountBalanceWallet, Icons.Outlined.AccountBalanceWallet),
    AppDestination("profile_graph", "Profile", Icons.Filled.Person, Icons.Outlined.Person)
)

// Increment this to force all users to see the onboarding again
private const val ONBOARDING_VERSION = 2

@Composable
fun FinanceAppRoot(
    windowSizeClass: WindowSizeClass,
    smsPermissionGranted: Boolean,
    onRequestPermission: () -> Unit,
    authRepository: AuthRepository
) {
    val navController = rememberNavController()
    val viewModel: DashboardViewModel = hiltViewModel()
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = navBackStackEntry?.destination

    val isExpanded = windowSizeClass.widthSizeClass == WindowWidthSizeClass.Expanded
    val isMedium = windowSizeClass.widthSizeClass == WindowWidthSizeClass.Medium
    val showNavigationRail = isMedium || isExpanded

    val isLoggedIn = remember { authRepository.isLoggedIn }
    val hasSeenOnboarding = remember {
        val prefs = navController.context.getSharedPreferences("budgi_prefs", Context.MODE_PRIVATE)
        prefs.getInt("onboarding_version", 0) >= ONBOARDING_VERSION
    }
    val startDestination = if (isLoggedIn) "main_graph" else "auth_graph"

    // If logged in but hasn't seen new onboarding, navigate there
    LaunchedEffect(isLoggedIn, hasSeenOnboarding) {
        if (isLoggedIn && !hasSeenOnboarding) {
            navController.navigate("onboarding") {
                popUpTo("main_graph") { inclusive = false }
            }
        }
    }

    Row(modifier = Modifier.fillMaxSize()) {
        if (showNavigationRail && currentDestination?.route !in listOf("login", "signup")) {
            NavigationRail(
                containerColor = MaterialTheme.colorScheme.surface,
                header = {
                    Spacer(modifier = Modifier.height(24.dp))
                    BudGiLogo()
                    Spacer(modifier = Modifier.height(24.dp))
                }
            ) {
                destinations.forEach { destination ->
                    val selected = currentDestination?.hierarchy?.any { it.route == destination.route || (destination.route == "profile_graph" && it.route?.startsWith("profile") == true) } == true
                    NavigationRailItem(
                        selected = selected,
                        onClick = {
                            if (!selected) {
                                navController.navigate(destination.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            }
                        },
                        icon = {
                            Icon(
                                if (selected) destination.selectedIcon else destination.unselectedIcon,
                                contentDescription = destination.label
                            )
                        },
                        label = {
                            Text(
                                text = destination.label,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal
                            )
                        },
                        colors = NavigationRailItemDefaults.colors(
                            selectedIconColor = MaterialTheme.colorScheme.primary,
                            unselectedIconColor = Neutral600,
                            selectedTextColor = MaterialTheme.colorScheme.primary,
                            unselectedTextColor = Neutral600,
                            indicatorColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)
                        )
                    )
                }
            }
        }

        Scaffold(
            bottomBar = {
                if (!showNavigationRail && currentDestination?.route !in listOf("login", "signup")) {
                    NavigationBar(
                        tonalElevation = 0.dp,
                        containerColor = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.height(80.dp)
                    ) {
                        destinations.forEach { destination ->
                            val selected = currentDestination?.hierarchy?.any { it.route == destination.route || (destination.route == "profile_graph" && it.route?.startsWith("profile") == true) } == true
                            NavigationBarItem(
                                selected = selected,
                                onClick = {
                                    if (!selected) {
                                        navController.navigate(destination.route) {
                                            popUpTo(navController.graph.findStartDestination().id) {
                                                saveState = true
                                            }
                                            launchSingleTop = true
                                            restoreState = true
                                        }
                                    }
                                },
                                icon = {
                                    Icon(
                                        if (selected) destination.selectedIcon else destination.unselectedIcon,
                                        contentDescription = destination.label,
                                        tint = if (selected) MaterialTheme.colorScheme.primary else Neutral600
                                    )
                                },
                                label = {
                                    Text(
                                        text = destination.label,
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
                                        color = if (selected) MaterialTheme.colorScheme.primary else Neutral600
                                    )
                                },
                                colors = NavigationBarItemDefaults.colors(
                                    indicatorColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)
                                )
                            )
                        }
                    }
                }
            }
        ) { padding ->
            NavHost(
                navController = navController,
                startDestination = startDestination,
                modifier = Modifier.padding(if (currentDestination?.route in listOf("login", "signup")) PaddingValues(0.dp) else padding),
                enterTransition = { fadeIn(tween(300)) + slideIntoContainer(AnimatedContentTransitionScope.SlideDirection.Start, tween(300)) },
                exitTransition = { fadeOut(tween(300)) + slideOutOfContainer(AnimatedContentTransitionScope.SlideDirection.End, tween(300)) }
            ) {
                navigation(startDestination = "login", route = "auth_graph") {
                    composable("login") {
                        LoginScreen(
                            onNavigateToSignUp = { navController.navigate("signup") },
                            onNavigateToForgotPassword = { navController.navigate("forgot_password") },
                            onLoginSuccess = {
                                // Check if onboarding needed
                                val prefs = navController.context.getSharedPreferences("budgi_prefs", Context.MODE_PRIVATE)
                                val seen = prefs.getInt("onboarding_version", 0) >= ONBOARDING_VERSION
                                if (seen) {
                                    navController.navigate("main_graph") {
                                        popUpTo("auth_graph") { inclusive = true }
                                    }
                                } else {
                                    navController.navigate("onboarding") {
                                        popUpTo("auth_graph") { inclusive = true }
                                    }
                                }
                            }
                        )
                    }
                    composable("signup") {
                        SignUpScreen(
                            onNavigateToLogin = { navController.popBackStack() },
                            onSignUpSuccess = {
                                navController.navigate("onboarding") {
                                    popUpTo("auth_graph") { inclusive = true }
                                }
                            }
                        )
                    }
                    composable("forgot_password") {
                        ForgotPasswordScreen(
                            onBack = { navController.popBackStack() }
                        )
                    }
                }

                // Onboarding — top-level route accessible from auth and main
                composable("onboarding") {
                    OnboardingScreen(
                        onComplete = {
                            // Mark onboarding as seen
                            navController.context.getSharedPreferences("budgi_prefs", Context.MODE_PRIVATE)
                                .edit().putInt("onboarding_version", ONBOARDING_VERSION).apply()
                            navController.navigate("main_graph") {
                                popUpTo("onboarding") { inclusive = true }
                            }
                        }
                    )
                }

                navigation(startDestination = "dashboard", route = "main_graph") {
                    composable("dashboard") {
                        DashboardScreen(
                            windowSizeClass = windowSizeClass,
                            state = state,
                            smsPermissionGranted = smsPermissionGranted,
                            onRequestPermission = onRequestPermission,
                            onReadSmsClicked = viewModel::readAndProcessSms,
                            onSeeAllTransactions = { navController.navigate("transactions") },
                            onNavigateToAIChat = { navController.navigate("ai_chat") },
                            onNavigateToNotifications = { navController.navigate("profile_notifications") },
                            onDateFilterChanged = viewModel::setDateFilter
                        )
                    }
                    composable("transactions") {
                        TransactionsScreen(
                            windowSizeClass = windowSizeClass,
                            transactions = state.transactions,
                            onClearActivity = viewModel::clearActivity,
                            onAddTransaction = viewModel::addTransaction,
                            onEditCategory = viewModel::applyCategoryToMerchant
                        )
                    }
                    composable("insights") {
                        CategoryInsightsScreen(windowSizeClass = windowSizeClass, summary = state.analyticsSummary)
                    }
                    composable("budget") {
                        BudgetScreen(windowSizeClass = windowSizeClass)
                    }
                    composable("goals") {
                        GoalsScreen(windowSizeClass = windowSizeClass)
                    }
                    composable("ai_chat") {
                        AIChatScreen(windowSizeClass = windowSizeClass)
                    }
                    navigation(startDestination = "profile", route = "profile_graph") {
                        composable("profile") {
                            ProfileScreen(
                                windowSizeClass = windowSizeClass,
                                onNavigate = { route -> navController.navigate(route) },
                                onLogout = {
                                    navController.navigate("auth_graph") {
                                        popUpTo("main_graph") { inclusive = true }
                                    }
                                }
                            )
                        }
                        composable("profile_security") { SecurityScreen(onBack = { navController.popBackStack() }) }
                        composable("profile_help") { HelpCenterScreen(onBack = { navController.popBackStack() }) }
                        composable("profile_about") { AboutScreen(onBack = { navController.popBackStack() }) }
                    }
                }
            }
        }
    }
}
