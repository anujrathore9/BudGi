package com.app.presentation.ui

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import androidx.compose.foundation.ExperimentalFoundationApi

private data class OnboardingPage(
    val emoji: String,
    val title: String,
    val description: String,
    val icon: ImageVector? = null,
    val accentColor: Color = Color(0xFF7C6AF5),
    val isPermissionPage: Boolean = false,
    val permissionType: String? = null
)

private val onboardingPages = listOf(
    OnboardingPage(
        emoji = "💰",
        title = "Welcome to BudGi",
        description = "Your intelligent personal finance companion. Track expenses, set goals, and let AI guide you to financial freedom.",
        accentColor = Color(0xFF7C6AF5)
    ),
    OnboardingPage(
        emoji = "📱",
        title = "Automatic SMS Tracking",
        description = "BudGi reads your bank SMS messages to automatically detect and categorize transactions. No manual entry needed for most expenses!",
        icon = Icons.Default.Sms,
        accentColor = Color(0xFF4F46E5)
    ),
    OnboardingPage(
        emoji = "🧠",
        title = "AI Financial Assistant",
        description = "Chat with BudGi AI for personalized financial insights, spending analysis, savings tips, and expense predictions powered by artificial intelligence.",
        icon = Icons.Default.AutoAwesome,
        accentColor = Color(0xFF7C3AED)
    ),
    OnboardingPage(
        emoji = "🎯",
        title = "Goals & Budgets",
        description = "Set savings goals, track debts, and manage budgets with beautiful visualizations. Watch your progress grow in real-time.",
        icon = Icons.Default.TrackChanges,
        accentColor = Color(0xFF059669)
    ),
    OnboardingPage(
        emoji = "📨",
        title = "SMS Permission",
        description = "To automatically track your transactions, BudGi needs to read your SMS messages. We ONLY read bank transaction messages — never personal texts. Your data stays on your device.",
        icon = Icons.Default.Security,
        accentColor = Color(0xFF4F46E5),
        isPermissionPage = true,
        permissionType = "sms"
    ),
    OnboardingPage(
        emoji = "🔔",
        title = "Stay Informed",
        description = "Get alerts when you exceed budgets, reach savings goals, or when AI detects unusual spending patterns. Never miss an important financial update.",
        icon = Icons.Default.Notifications,
        accentColor = Color(0xFFEA580C),
        isPermissionPage = true,
        permissionType = "notification"
    ),
    OnboardingPage(
        emoji = "🚀",
        title = "You're All Set!",
        description = "Start your journey to smarter finances. Sync your SMS to begin, or explore the app at your own pace.",
        accentColor = Color(0xFF7C6AF5)
    )
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalFoundationApi::class)
@Composable
fun OnboardingScreen(
    onComplete: () -> Unit
) {
    val pagerState = rememberPagerState(pageCount = { onboardingPages.size })
    val coroutineScope = rememberCoroutineScope()

    // Permission launchers
    val smsPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { /* Results handled — user can proceed either way */ }

    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { /* Results handled */ }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        MaterialTheme.colorScheme.surface,
                        onboardingPages[pagerState.currentPage].accentColor.copy(alpha = 0.08f),
                        MaterialTheme.colorScheme.surface
                    )
                )
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Skip button
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End
            ) {
                if (pagerState.currentPage < onboardingPages.size - 1) {
                    TextButton(onClick = onComplete) {
                        Text(
                            "Skip",
                            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f),
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }
            }

            Spacer(Modifier.weight(0.05f))

            // Page content
            HorizontalPager(
                state = pagerState,
                modifier = Modifier.weight(0.65f)
            ) { page ->
                OnboardingPageContent(
                    page = onboardingPages[page],
                    isActive = pagerState.currentPage == page,
                    onRequestPermission = {
                        when (onboardingPages[page].permissionType) {
                            "sms" -> smsPermissionLauncher.launch(
                                arrayOf(
                                    Manifest.permission.READ_SMS,
                                    Manifest.permission.RECEIVE_SMS
                                )
                            )
                            "notification" -> {
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                    notificationPermissionLauncher.launch(
                                        Manifest.permission.POST_NOTIFICATIONS
                                    )
                                }
                            }
                        }
                    }
                )
            }

            // Page indicators
            Row(
                modifier = Modifier.padding(vertical = 24.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                repeat(onboardingPages.size) { index ->
                    val isSelected = pagerState.currentPage == index
                    val width by animateDpAsState(
                        targetValue = if (isSelected) 28.dp else 8.dp,
                        animationSpec = spring(dampingRatio = 0.7f),
                        label = "indicator_width"
                    )
                    Box(
                        modifier = Modifier
                            .height(8.dp)
                            .width(width)
                            .clip(CircleShape)
                            .background(
                                if (isSelected) onboardingPages[index].accentColor
                                else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.15f)
                            )
                    )
                }
            }

            Spacer(Modifier.weight(0.05f))

            // Navigation buttons
            val isLastPage = pagerState.currentPage == onboardingPages.size - 1

            Button(
                onClick = {
                    if (isLastPage) {
                        onComplete()
                    } else {
                        coroutineScope.launch {
                            pagerState.animateScrollToPage(pagerState.currentPage + 1)
                        }
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = onboardingPages[pagerState.currentPage].accentColor
                )
            ) {
                Text(
                    if (isLastPage) "Get Started" else "Continue",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
                if (!isLastPage) {
                    Spacer(Modifier.width(8.dp))
                    Icon(Icons.Default.ArrowForward, contentDescription = null, modifier = Modifier.size(20.dp))
                }
            }

            Spacer(Modifier.height(16.dp))
        }
    }
}

@Composable
private fun OnboardingPageContent(
    page: OnboardingPage,
    isActive: Boolean,
    onRequestPermission: () -> Unit
) {
    // Animate scale and alpha when page becomes active
    val scale by animateFloatAsState(
        targetValue = if (isActive) 1f else 0.85f,
        animationSpec = spring(dampingRatio = 0.7f),
        label = "page_scale"
    )
    val alpha by animateFloatAsState(
        targetValue = if (isActive) 1f else 0.5f,
        animationSpec = tween(300),
        label = "page_alpha"
    )

    // Pulse animation for emoji
    val infiniteTransition = rememberInfiniteTransition(label = "emoji_pulse")
    val emojiScale by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.08f,
        animationSpec = infiniteRepeatable(
            animation = tween(2000, easing = EaseInOutSine),
            repeatMode = RepeatMode.Reverse
        ),
        label = "emoji_scale"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .scale(scale),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Animated emoji with glow background
        Box(
            modifier = Modifier
                .size(120.dp)
                .scale(if (isActive) emojiScale else 1f)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            page.accentColor.copy(alpha = 0.15f),
                            page.accentColor.copy(alpha = 0.05f),
                            Color.Transparent
                        )
                    )
                ),
            contentAlignment = Alignment.Center
        ) {
            Text(page.emoji, fontSize = 56.sp)
        }

        Spacer(Modifier.height(32.dp))

        Text(
            text = page.title,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 8.dp)
        )

        Spacer(Modifier.height(16.dp))

        Text(
            text = page.description,
            style = MaterialTheme.typography.bodyLarge,
            textAlign = TextAlign.Center,
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = alpha * 0.7f),
            modifier = Modifier.padding(horizontal = 16.dp),
            lineHeight = 24.sp
        )

        // Permission button for permission pages
        if (page.isPermissionPage && isActive) {
            Spacer(Modifier.height(24.dp))
            OutlinedButton(
                onClick = onRequestPermission,
                shape = RoundedCornerShape(12.dp),
                border = androidx.compose.foundation.BorderStroke(
                    width = 1.5.dp,
                    brush = Brush.linearGradient(
                        colors = listOf(page.accentColor, page.accentColor.copy(alpha = 0.5f))
                    )
                )
            ) {
                Icon(
                    page.icon ?: Icons.Default.Check,
                    contentDescription = null,
                    tint = page.accentColor,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    "Grant Permission",
                    color = page.accentColor,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

private val EaseInOutSine = CubicBezierEasing(0.37f, 0f, 0.63f, 1f)
