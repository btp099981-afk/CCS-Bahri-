package org.scocbahri.church;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;

/** Restores the user's local daily prayer reminder after Android restarts. */
public class ScocPrayerBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
        SharedPreferences prefs = context.getSharedPreferences("scoc_widget_data", Context.MODE_PRIVATE);
        if (!prefs.getBoolean("prayer_enabled", false)) return;

        int hour = prefs.getInt("prayer_hour", 18);
        int minute = prefs.getInt("prayer_minute", 0);
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return;

        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, hour);
        next.set(Calendar.MINUTE, minute);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (next.getTimeInMillis() <= System.currentTimeMillis()) {
            next.add(Calendar.DAY_OF_YEAR, 1);
        }

        Intent reminder = new Intent(context, ScocPrayerReminderReceiver.class);
        PendingIntent pending = PendingIntent.getBroadcast(
            context, 7301, reminder,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms != null) {
            alarms.setInexactRepeating(
                AlarmManager.RTC_WAKEUP,
                next.getTimeInMillis(),
                AlarmManager.INTERVAL_DAY,
                pending
            );
        }
    }
}
