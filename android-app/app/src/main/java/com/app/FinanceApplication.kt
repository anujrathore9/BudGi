package com.app

import android.app.Application
import com.app.data.local.TokenManager
import com.app.data.remote.websocket.WebSocketManager
import com.app.utils.NotificationHelper
import dagger.hilt.android.HiltAndroidApp
import javax.inject.Inject

@HiltAndroidApp
class FinanceApplication : Application() {

    @Inject lateinit var tokenManager: TokenManager
    @Inject lateinit var webSocketManager: WebSocketManager
    @Inject lateinit var notificationHelper: NotificationHelper

    override fun onCreate() {
        super.onCreate()

        // If user is already logged in (app restart), connect WebSocket immediately
        if (tokenManager.isLoggedIn) {
            webSocketManager.connect()
        }
    }
}
