package org.scocbahri.church;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "ScocWidgets")
public class ScocWidgetsPlugin extends Plugin {
    @PluginMethod
    public void updateWidgets(PluginCall call) {
        JSONObject data = call.getData();
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences("scoc_widget_data", Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        String[] keys = {"verse", "prayer", "hymns", "gospel", "church", "journey", "shortcuts"};
        for (String key : keys) {
            String value = data.optString(key, null);
            if (value != null && !value.trim().isEmpty()) editor.putString(key, value.trim());
        }
        editor.apply();
        ScocWidgetProvider.updateAll(context);
        call.resolve();
    }
}
