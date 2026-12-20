package io.github.antondegroot.ndtimer;

import android.Manifest;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import io.github.antondegroot.ndtimer.plugin.NdCameraPlugin;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(NdCameraPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        askToShowTheCountdown();
        goBackThroughTheScreens();
    }

    /** Back closes a screen such as the scenario list. Capacitor alone would leave the app. */
    private void goBackThroughTheScreens() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView screens = getBridge().getWebView();
                if (screens.canGoBack()) screens.goBack();
                else moveTaskToBack(true);
            }
        });
    }

    /** Without this a shot still runs, but its countdown never shows in the notification shade. */
    private void askToShowTheCountdown() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return;
        registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {})
            .launch(Manifest.permission.POST_NOTIFICATIONS);
    }
}
