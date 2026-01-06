package com.nocontact.guardian;

import android.content.Context;
import android.content.SharedPreferences;

public class AppPreferences {
    private static final String PREFS_NAME = "nocontact_guardian_prefs";
    private static final String KEY_FIRST_LAUNCH = "first_launch";
    private static final String KEY_THEME = "theme";
    private static final String KEY_OFFLINE_MODE = "offline_mode";

    private SharedPreferences prefs;

    public AppPreferences(Context context) {
        prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public boolean isFirstLaunch() {
        return prefs.getBoolean(KEY_FIRST_LAUNCH, true);
    }

    public void setFirstLaunch(boolean value) {
        prefs.edit().putBoolean(KEY_FIRST_LAUNCH, value).apply();
    }

    public String getTheme() {
        return prefs.getString(KEY_THEME, "light");
    }

    public void setTheme(String theme) {
        prefs.edit().putString(KEY_THEME, theme).apply();
    }

    public boolean isOfflineMode() {
        return prefs.getBoolean(KEY_OFFLINE_MODE, false);
    }

    public void setOfflineMode(boolean value) {
        prefs.edit().putBoolean(KEY_OFFLINE_MODE, value).apply();
    }
}
