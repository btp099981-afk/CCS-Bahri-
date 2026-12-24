package org.scocbahri.church;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class ScocPrayerReminderReceiver extends BroadcastReceiver {
    private static final String CHANNEL = "scoc_prayer_reminders";
    @Override public void onReceive(Context context, Intent intent) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager == null) return;
            manager.createNotificationChannel(new NotificationChannel(CHANNEL, "تذكيرات الصلاة", NotificationManager.IMPORTANCE_DEFAULT));
            android.app.Notification notification = new android.app.Notification.Builder(context, CHANNEL)
                .setSmallIcon(context.getApplicationInfo().icon)
                .setContentTitle("موعد الصلاة — SCOC Bahri")
                .setContentText("توقف للحظة صلاة وتأمل. الرب قريب من كل من يدعوه.")
                .setAutoCancel(true).build();
            manager.notify(7301, notification);
        } else {
            NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager != null) {
                android.app.Notification notification = new android.app.Notification.Builder(context)
                    .setSmallIcon(context.getApplicationInfo().icon)
                    .setContentTitle("موعد الصلاة — SCOC Bahri")
                    .setContentText("توقف للحظة صلاة وتأمل. الرب قريب من كل من يدعوه.")
                    .setAutoCancel(true).build();
                manager.notify(7301, notification);
            }
        }
    }
}