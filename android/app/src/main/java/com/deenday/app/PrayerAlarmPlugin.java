package com.deenday.app;

import android.Manifest;
import android.app.AlarmManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Exact prayer-time alarms (Fix #4 §5/§7) — the contract the web layer
 * (www/app.js: syncPrayerAlarms / buildPrayerAlarmList) calls:
 *
 *   scheduleAlarms({ alarms: [{id, at (epoch ms), type, title, body,
 *     sound: azan|durood|istighfar|reminder|none, prayerId}] })
 *       Stores the full list in SharedPreferences "mydeen"/"prayer_alarms"
 *       (replacing the previous list — the web layer sends the whole
 *       list on every sync) and arms each with
 *       AlarmManager.setExactAndAllowWhileIdle. Resolves
 *       {scheduled, skipped} (skipped = exact alarms not permitted on
 *       Android 12+, or a bad time). A skipped alarm's old PendingIntent
 *       is cancelled too (Fix #43), so it cannot keep firing with stale
 *       wording after the exact-alarm permission is revoked.
 *   cancelAlarms({ ids: [int] }) → {cancelled}
 *   requestPermissions() → {notifications, exactAlarm} — asks for
 *     POST_NOTIFICATIONS (Android 13+) and opens the exact-alarm
 *     settings page when the grant is missing.
 *   getStatus() → {notificationsGranted, exactAlarmGranted, alarmsScheduled}
 *
 * AlarmReceiver posts the notification when an alarm fires and then
 * re-schedules the same alarm for +24h, so daily alarms keep working
 * without opening the app. BootReceiver re-arms the stored list after
 * a reboot (advancing past alarms by whole days).
 */
@CapacitorPlugin(name = "PrayerAlarm", permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
})
public class PrayerAlarmPlugin extends Plugin {

    @PluginMethod
    public void scheduleAlarms(PluginCall call) {
        JSArray alarms = call.getArray("alarms");
        if (alarms == null) {
            call.reject("alarms array is required");
            return;
        }
        // Fix #97: an EMPTY list is "no information" (JS timings not
        // loaded yet), never "cancel every azan". Refuse it and keep
        // the stored/armed alarms exactly as they are.
        if (alarms.length() == 0) {
            JSObject kept = new JSObject();
            kept.put("scheduled", AlarmScheduler.readStored(getContext()).length());
            kept.put("skipped", 0);
            kept.put("kept", true);
            call.resolve(kept);
            return;
        }
        int scheduled = 0, skipped = 0;
        JSONArray next = new JSONArray();
        try {
            // Fix #39: cancel stale stored alarms that are no longer in
            // the new list — dropping them from storage alone does NOT
            // cancel their AlarmManager PendingIntents, so they kept
            // firing with old bodies (the wrong hurry text the user
            // reported came from exactly such a zombie).
            JSONArray stored = AlarmScheduler.readStored(getContext());
            for (int i = 0; i < stored.length(); i++) {
                try {
                    int oldId = stored.getJSONObject(i).optInt("id", -1);
                    if (oldId < 0) continue;
                    boolean stillListed = false;
                    for (int j = 0; j < alarms.length(); j++) {
                        if (alarms.getJSONObject(j).optInt("id", -1) == oldId) { stillListed = true; break; }
                    }
                    if (!stillListed) AlarmScheduler.cancel(getContext(), oldId);
                } catch (Exception ignored) {}
            }
            // Fix #97: cancel zombie PendingIntents for known prayer-
            // family ids that are not in the new list, even when they
            // are no longer in storage (the stored-only cancel above
            // could never reach them, so an orphaned alarm kept
            // firing/re-arming with stale wording). Dhikr ids
            // (401/501) are deliberately not in this family list.
            int[] familyIds = {1,2,3,4,5,31,32,33,34,35,36,37,38,41,42,43,44,51,52,53,54,55};
            for (int fid : familyIds) {
                boolean listed = false;
                for (int j = 0; j < alarms.length(); j++) {
                    if (alarms.getJSONObject(j).optInt("id", -1) == fid) { listed = true; break; }
                }
                if (!listed) AlarmScheduler.cancel(getContext(), fid);
            }
            for (int i = 0; i < alarms.length(); i++) {
                JSONObject a = alarms.getJSONObject(i);
                // Fix #19: only store alarms that were actually armed —
                // before this the full list was stored even when every
                // alarm was skipped (exact alarms not permitted), so
                // getStatus().alarmsScheduled lied about the real state.
                if (AlarmScheduler.schedule(getContext(), a)) { scheduled++; next.put(a); }
                else {
                    skipped++;
                    // Fix #43: an alarm in the new list that could not be
                    // armed (exact alarms not permitted) must not keep
                    // its OLD armed PendingIntent — it would keep firing
                    // with stale wording. Cancel it; the Alarm page
                    // status already reports the skipped count.
                    try {
                        int skipId = a.optInt("id", -1);
                        if (skipId >= 0) AlarmScheduler.cancel(getContext(), skipId);
                    } catch (Exception ignored) {}
                }
            }
        } catch (Exception e) {
            call.reject("bad alarm payload");
            return;
        }
        AlarmScheduler.writeStored(getContext(), next);
        try { org.json.JSONObject cfg = call.getObject("calc"); if (cfg != null) AlarmScheduler.writeCalcConfig(getContext(), cfg); } catch (Exception ignored) {}
        AlarmScheduler.armWatchdog(getContext()); UnlockKeepAliveService.start(getContext()); // Fix #116
        JSObject ret = new JSObject();
        ret.put("scheduled", scheduled);
        ret.put("skipped", skipped);
        call.resolve(ret);
    }

    @PluginMethod
    public void cancelAlarms(PluginCall call) {
        JSArray ids = call.getArray("ids");
        int cancelled = 0;
        JSONArray stored = AlarmScheduler.readStored(getContext());
        JSONArray kept = new JSONArray();
        // Fix #97: cancel the AlarmManager PendingIntent for EVERY
        // requested id, stored or not — before this, an id missing
        // from storage (legacy/zombie alarm) was never cancelled.
        try {
            if (ids != null) for (int j = 0; j < ids.length(); j++) AlarmScheduler.cancel(getContext(), ids.getInt(j));
        } catch (Exception ignored) {}
        try {
            for (int i = 0; i < stored.length(); i++) {
                JSONObject a = stored.getJSONObject(i);
                boolean drop = false;
                if (ids != null) {
                    for (int j = 0; j < ids.length(); j++) {
                        if (ids.getInt(j) == a.optInt("id", -1)) {
                            drop = true;
                            break;
                        }
                    }
                }
                if (drop) {
                    AlarmScheduler.cancel(getContext(), a.optInt("id", -1));
                    cancelled++;
                } else {
                    kept.put(a);
                }
            }
        } catch (Exception ignored) {}
        AlarmScheduler.writeStored(getContext(), kept);
        JSObject ret = new JSObject();
        ret.put("cancelled", cancelled);
        call.resolve(ret);
    }

    /**
     * Fix #63: arm/disarm the dhikr reminders as NATIVE exact alarms
     * (AlarmScheduler.armDhikr / disarmDhikr) — one rolling alarm per
     * kind, whose fire plays the clip as foreground-service media
     * (AlarmReceiver). The user wants NO permissions, and the old LN
     * schedule (24 slots on the dhikr channels) needs the notification
     * permission to sound. The JS calls this instead of LN.schedule
     * for dhikr whenever the plugin exists (Android); the web build
     * has no plugin and keeps the LN schedule. Resolves
     * {duroodArmed, duroodNext, astaghArmed, astaghNext} (next = epoch
     * ms of the next fire, 0 = not armed). "Armed" is false when exact
     * alarms are not permitted (Android 12+) — the JS diagnostic
     * shows that, and never asks for the permission.
     */
    @PluginMethod
    public void setDhikrReminders(PluginCall call) {
        Context ctx = getContext();
        boolean dOn = call.getBoolean("duroodOn", false);
        int dMin = call.getInt("duroodMin", 30);
        boolean dSound = call.getBoolean("duroodSound", true);
        String dTitle = call.getString("duroodTitle", "My Deen");
        String dBody = call.getString("duroodBody", "");
        boolean aOn = call.getBoolean("astaghOn", false);
        int aMin = call.getInt("astaghMin", 30);
        boolean aSound = call.getBoolean("astaghSound", true);
        String aTitle = call.getString("astaghTitle", "My Deen");
        String aBody = call.getString("astaghBody", "");
        boolean dArmed = false, aArmed = false;
        long dNext = 0, aNext = 0;
        try {
            if (dOn) {
                dArmed = AlarmScheduler.armDhikr(ctx, "durood", dMin, dSound, dTitle, dBody);
                dNext = AlarmScheduler.dhikrNext(ctx, "durood");
            } else {
                AlarmScheduler.disarmDhikr(ctx, "durood");
            }
            if (aOn) {
                aArmed = AlarmScheduler.armDhikr(ctx, "istighfar", aMin, aSound, aTitle, aBody);
                aNext = AlarmScheduler.dhikrNext(ctx, "istighfar");
            } else {
                AlarmScheduler.disarmDhikr(ctx, "istighfar");
            }
        } catch (Exception ignored) {}
        JSObject ret = new JSObject();
        ret.put("duroodArmed", dArmed);
        ret.put("duroodNext", dNext);
        ret.put("astaghArmed", aArmed);
        ret.put("astaghNext", aNext);
        call.resolve(ret);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("notificationsGranted", notificationsGranted());
        ret.put("exactAlarmGranted", exactAlarmGranted());
        ret.put("alarmsScheduled", AlarmScheduler.readStored(getContext()).length());
        // Fix #25: battery exemption (Doze) decides whether alarms ring
        // while the phone sleeps.
        ret.put("batteryExempt", batteryExempt());
        // Fix #97 diagnostic: next armed fire time + last receiver
        // fire (written by AlarmReceiver) + alarm-stream volume, so
        // "azan did not sound" is provable from the Alarm page state
        // instead of guessed: never armed / fired stale / fired but
        // volume 0 are three different failures.
        try {
            JSONArray stored = AlarmScheduler.readStored(getContext());
            long nextAt = 0;
            for (int i = 0; i < stored.length(); i++) {
                long at = stored.getJSONObject(i).optLong("at", 0);
                if (at > 0 && (nextAt == 0 || at < nextAt)) nextAt = at;
            }
            ret.put("nextAlarmAt", nextAt);
            android.content.SharedPreferences dp =
                    getContext().getSharedPreferences(AlarmScheduler.PREFS, Context.MODE_PRIVATE);
            ret.put("lastFireAt", dp.getLong("last_fire_at", 0));
            ret.put("lastFireSchedAt", dp.getLong("last_fire_sched_at", 0));
            ret.put("lastFireType", dp.getString("last_fire_type", ""));
            ret.put("lastFireStale", dp.getBoolean("last_fire_stale", false));
            ret.put("lastFireFgsOk", dp.getBoolean("last_fire_fgs_ok", false));
            android.media.AudioManager am =
                    (android.media.AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                ret.put("alarmVolume", am.getStreamVolume(android.media.AudioManager.STREAM_ALARM));
                ret.put("alarmVolumeMax", am.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM));
                ret.put("ringerMode", am.getRingerMode());
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                android.app.NotificationManager nm =
                        (android.app.NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
                ret.put("dndFilter", nm != null ? nm.getCurrentInterruptionFilter() : -1);
            }
        } catch (Exception ignored) {}
        call.resolve(ret);
    }

    /**
     * Fix #25 — first-launch onboarding: one step at a time, each with a
     * Bengali explanation in the app. "notifications" asks the runtime
     * permission only (in-app dialog); "exact" opens the exact-alarm
     * Settings page directly; "battery" asks the system battery-exemption
     * dialog; "appsettings" opens the app's Settings page (where
     * autostart and battery live on every phone). Android does not let
     * any app grant exact alarms or autostart itself — the app opens the
     * exact page so the user only flips one switch, never digs through
     * Settings.
     */
    @PluginMethod
    public void requestStep(PluginCall call) {
        String step = call.getString("step", "");
        if ("notifications".equals(step)) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                    && getPermissionState("notifications") != PermissionState.GRANTED) {
                requestPermissionForAlias("notifications", call, "notificationsOnlyCallback");
                return;
            }
            JSObject ret = new JSObject();
            ret.put("granted", notificationsGranted());
            call.resolve(ret);
            return;
        }
        if ("exact".equals(step)) {
            // Fix #41 Step 2: report honestly whether a page opened —
            // the old code reported opened:true whenever the alarm was
            // still ungranted, even when the intent failed to resolve.
            boolean opened = false;
            if (!exactAlarmGranted()) opened = openExactAlarmSettingsIfNeeded();
            JSObject ret = new JSObject();
            ret.put("opened", opened);
            ret.put("granted", exactAlarmGranted());
            call.resolve(ret);
            return;
        }
        if ("battery".equals(step)) {
            if (!batteryExempt()) {
                try {
                    Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                    intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(intent);
                } catch (Exception ignored) {}
            }
            JSObject ret = new JSObject();
            ret.put("opened", !batteryExempt());
            call.resolve(ret);
            return;
        }
        // Fix #42: the old "autostart" step opened Xiaomi's MIUI
        // autostart page — the wrong page for every other phone, and the
        // user already has autostart on. The step now opens the generic
        // app Settings page, which works on all phones.
        if ("appsettings".equals(step)) {
            JSObject ret = new JSObject();
            ret.put("opened", openAppSettings());
            call.resolve(ret);
            return;
        }
        call.reject("unknown step");
    }

    @PermissionCallback
    private void notificationsOnlyCallback(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("granted", notificationsGranted());
        call.resolve(ret);
    }

    private boolean batteryExempt() {
        try {
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            return pm == null || pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
        } catch (Exception e) {
            return false;
        }
    }

    /** The app's own Settings page (generic Android intent, works on
        every phone — this is where autostart and battery settings live).
        Autostart cannot be detected programmatically, so the app asks
        the user to confirm. Fix #41 Step 1: returns whether a page
        actually opened — the old version always reported success even
        when both intents failed, so the app told the user the page had
        opened when nothing happened. The intent is only started when
        the system can resolve it. */
    private boolean openAppSettings() {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (intent.resolveActivity(getContext().getPackageManager()) != null) {
                getContext().startActivity(intent);
                return true;
            }
        } catch (Exception ignored) {}
        return false;
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "notificationsCallback");
            return;
        }
        openExactAlarmSettingsIfNeeded();
        resolvePermissionStatus(call);
    }

    @PermissionCallback
    private void notificationsCallback(PluginCall call) {
        openExactAlarmSettingsIfNeeded();
        resolvePermissionStatus(call);
    }

    private boolean notificationsGranted() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true;
        return ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
    }

    private boolean exactAlarmGranted() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        return am == null || am.canScheduleExactAlarms();
    }

    /** Exact alarms (Android 12+) are granted on a Settings page, not by
        a runtime prompt — open it so the user can switch it on. Returns
        whether a page actually opened. Fix #41 Step 2: the old version
        fired the intent blind and swallowed failure — on some phones
        the exact-alarm intent often does not resolve, so the app claimed the
        page had opened when nothing happened (the dead "অনুমতি দিন"
        button). Now the intent is only started when the system can
        resolve it, and the app's own Settings page is the fallback. */
    private boolean openExactAlarmSettingsIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !exactAlarmGranted()) {
            try {
                Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (intent.resolveActivity(getContext().getPackageManager()) != null) {
                    getContext().startActivity(intent);
                    return true;
                }
            } catch (Exception ignored) {}
            try {
                Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (intent.resolveActivity(getContext().getPackageManager()) != null) {
                    getContext().startActivity(intent);
                    return true;
                }
            } catch (Exception ignored) {}
            return false;
        }
        return false;
    }

    private void resolvePermissionStatus(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("notifications", notificationsGranted());
        ret.put("exactAlarm", exactAlarmGranted());
        call.resolve(ret);
    }
}
