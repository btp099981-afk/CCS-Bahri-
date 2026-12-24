package org.scocbahri.church;

import android.content.Context;
import android.content.SharedPreferences;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import java.util.Calendar;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "ScocWidgets", permissions = {@Permission(alias = "notifications", strings = {android.Manifest.permission.POST_NOTIFICATIONS})})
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
    @PluginMethod
    public void schedulePrayerReminder(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "notificationPermissionCallback");
            return;
        }
        schedulePrayerAlarm(call);
    }

    @PermissionCallback
    private void notificationPermissionCallback(PluginCall call) {
        if (getPermissionState("notifications") == PermissionState.GRANTED) schedulePrayerAlarm(call);
        else call.reject("يجب السماح بإشعارات SCOC Bahri لتفعيل تذكير الصلاة.");
    }

    private void schedulePrayerAlarm(PluginCall call) {
        int hour = call.getInt("hour", 18);
        int minute = call.getInt("minute", 0);
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
            call.reject("وقت التذكير غير صالح.");
            return;
        }
        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, hour);
        next.set(Calendar.MINUTE, minute);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (next.getTimeInMillis() <= System.currentTimeMillis()) next.add(Calendar.DAY_OF_YEAR, 1);
        Intent intent = new Intent(getContext(), ScocPrayerReminderReceiver.class);
        PendingIntent pending = PendingIntent.getBroadcast(getContext(), 7301, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarms = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) { call.reject("خدمة التنبيهات غير متاحة."); return; }
        alarms.setInexactRepeating(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(),
            AlarmManager.INTERVAL_DAY, pending);
        getContext().getSharedPreferences("scoc_widget_data", Context.MODE_PRIVATE)
            .edit().putInt("prayer_hour", hour).putInt("prayer_minute", minute).putBoolean("prayer_enabled", true).apply();
        call.resolve();
    }

    @PluginMethod
    public void cancelPrayerReminder(PluginCall call) {
        Intent intent = new Intent(getContext(), ScocPrayerReminderReceiver.class);
        PendingIntent pending = PendingIntent.getBroadcast(getContext(), 7301, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarms = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        if (alarms != null) alarms.cancel(pending);
        getContext().getSharedPreferences("scoc_widget_data", Context.MODE_PRIVATE)
            .edit().putBoolean("prayer_enabled", false).apply();
        call.resolve();
    }

}
