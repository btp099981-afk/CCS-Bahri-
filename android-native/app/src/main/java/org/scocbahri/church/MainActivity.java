package org.scocbahri.church;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ScocWidgetsPlugin.class);
        super.onCreate(savedInstanceState);
        routeFromWidget(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        routeFromWidget(intent);
    }


    @Override
    public void onBackPressed() {
        Bridge bridge = getBridge();
        if (bridge == null || bridge.getWebView() == null) {
            super.onBackPressed();
            return;
        }
        bridge.getWebView().evaluateJavascript(
            "window.__scocHandleAndroidBack ? window.__scocHandleAndroidBack() : false",
            value -> {
                if (!"true".equals(value)) {
                    runOnUiThread(() -> MainActivity.super.onBackPressed());
                }
            }
        );
    }

    private void routeFromWidget(Intent intent) {
        if (intent == null) return;
        String destination = intent.getStringExtra("scoc_widget_destination");
        if (destination == null) return;
        switch (destination) {
            case "bible":
            case "prayer":
            case "events":
            case "hymns":
            case "knowledge":
            case "offline":
            case "home":
                break;
            default:
                return;
        }
        final String route = destination;
        getWindow().getDecorView().postDelayed(() -> {
            Bridge bridge = getBridge();
            if (bridge == null) return;
            WebView webView = bridge.getWebView();
            if (webView == null) return;
            String script = "window.dispatchEvent(new CustomEvent('scoc:widget-open',{detail:{destination:'" + route + "'}}));";
            webView.evaluateJavascript(script, null);
        }, 1600);
    }
}
