package com.lastostudios.sporcutakip;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(YedekPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
