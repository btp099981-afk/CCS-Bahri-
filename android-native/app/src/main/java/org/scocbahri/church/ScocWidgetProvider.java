package org.scocbahri.church;

import org.scocbahri.church.mobile.R;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class ScocWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "scoc_widget_data";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) updateOne(context, manager, id);
    }

    protected void updateOne(Context context, AppWidgetManager manager, int id) {
        String type = getType();
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String message = prefs.getString(type, defaultMessage(type));
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.scoc_widget);
        views.setTextViewText(R.id.scoc_widget_title, title(type));
        views.setTextViewText(R.id.scoc_widget_message, message);
        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) {
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            launch.putExtra("scoc_widget_destination", destinationForType(type));
            PendingIntent pending = PendingIntent.getActivity(context, id, launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.scoc_widget_root, pending);
        }
        manager.updateAppWidget(id, views);
    }

    protected String getType() { return "verse"; }

    private String destinationForType(String type) {
        switch (type) {
            case "prayer": return "prayer";
            case "hymns": return "hymns";
            case "gospel": return "knowledge";
            case "church": return "events";
            case "journey": return "offline";
            case "shortcuts": return "home";
            default: return "bible";
        }
    }

    public static void updateAll(Context context) {
        Class<?>[] providers = {
            ScocVerseWidget.class, ScocPrayerWidget.class, ScocHymnsWidget.class,
            ScocGospelWidget.class, ScocChurchWidget.class, ScocJourneyWidget.class,
            ScocShortcutsWidget.class
        };
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (Class<?> provider : providers) {
            ComponentName component = new ComponentName(context, provider);
            int[] ids = manager.getAppWidgetIds(component);
            if (ids.length > 0) {
                Intent update = new Intent(context, provider).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
                update.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
                context.sendBroadcast(update);
            }
        }
    }

    private String title(String type) {
        switch (type) {
            case "prayer": return "تذكير الصلاة";
            case "hymns": return "مشغل الترانيم";
            case "gospel": return "رسالة الرجاء";
            case "church": return "مواعيد الكنيسة";
            case "journey": return "رحلتي اليومية";
            case "shortcuts": return "اختصارات SCOC";
            default: return "آية اليوم";
        }
    }

    private String defaultMessage(String type) {
        switch (type) {
            case "prayer": return "حان وقت الصلاة — افتح التطبيق";
            case "hymns": return "افتح التطبيق للاستماع إلى ترانيمك";
            case "gospel": return "رسالة رجاء جديدة — افتح التطبيق";
            case "church": return "تحديثات ومواعيد الأعضاء المعتمدين";
            case "journey": return "تابع قراءتك وصلواتك اليومية";
            case "shortcuts": return "الكتاب المقدس • الصلاة • الترانيم";
            default: return "افتح SCOC Bahri لقراءة كلمة اليوم";
        }
    }
}
