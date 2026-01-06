package com.nocontact.guardian;

import com.getcapacitor.NativePlugin;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSObject;

@NativePlugin
public class AppInfo extends Plugin {

    @PluginMethod
    public void getAppInfo(PluginCall call) {
        JSObject result = new JSObject();
        result.put("version", "0.1.0");
        result.put("name", "断联守护者");
        result.put("platform", "Android");
        call.resolve(result);
    }
}
