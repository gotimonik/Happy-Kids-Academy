package com.happykids.academy;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativeTTSPlugin.class);
        super.onCreate(savedInstanceState);

        View webView = getBridge().getWebView();

        // The launch screen color (see capacitor.config.ts), so
        // there's no white flash before the page's first paint.
        webView.setBackgroundColor(Color.parseColor("#A9DBFF"));
    }
}
