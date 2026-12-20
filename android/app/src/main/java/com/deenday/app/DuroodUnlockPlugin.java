package com.deenday.app;

import android.app.ActivityManager;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Tiny bridge so the web settings can control the native unlock durood
 * (DuroodUnlockReceiver auto-plays it on unlock, DuroodPlayReceiver
 * replays it from the ✅ button).
 * JS usage: Capacitor.Plugins.DuroodUnlock.setEnabled({ enabled: true })
 * Fix #44: setReminderSound({ sound: "reminder" | "istighfar" | "silent" })
 * picks the reminder notification's sound; getDuroodStats() returns
 * { total, today } — how many duroods have been played.
 */
@CapacitorPlugin(name = "DuroodUnlock")
public class DuroodUnlockPlugin extends Plugin {
    /* Fix #63: read one value straight from the shared_prefs XML file.
       The unlock service runs in its own ":keepalive" process, so it
       writes counts/timestamps there — and SharedPreferences is cached
       per process, so this (main-process) plugin would otherwise read
       stale counts (the "আজকের দরুদ" proof would lie). The file read
       is always fresh; any failure falls back to the normal
       SharedPreferences getter (the def argument). Values are plain
       booleans/numbers/dates, so no XML unescaping is needed. */
    private static String prefFileRaw(Context ctx, String key) {
        try {
            java.io.File f = new java.io.File(ctx.getApplicationInfo().dataDir, "shared_prefs/mydeen.xml");
            if (!f.exists()) return null;
            java.io.FileInputStream in = new java.io.FileInputStream(f);
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) >= 0) out.write(buf, 0, n);
            try { in.close(); } catch (Exception ignored) {}
            String xml = new String(out.toByteArray(), "UTF-8");
            java.util.regex.Matcher m = java.util.regex.Pattern.compile(
                    "<(?:boolean|int|long|float|string)[^>]*name=\"" + java.util.regex.Pattern.quote(key) + "\"[^>]*(?:value=\"([^\"]*)\"|>([^<]*)</)")
                    .matcher(xml);
            if (m.find()) return m.group(1) != null ? m.group(1) : m.group(2);
            return null;
        } catch (Exception ignored) {
            return null;
        }
    }

    private static long prefFileLong(Context ctx, String key, long def) {
        String v = prefFileRaw(ctx, key);
        if (v == null) return def;
        try { return Long.parseLong(v); } catch (Exception e) { return def; }
    }

    private static int prefFileInt(Context ctx, String key, int def) {
        String v = prefFileRaw(ctx, key);
        if (v == null) return def;
        try { return Integer.parseInt(v); } catch (Exception e) { return def; }
    }

    private static boolean prefFileBoolean(Context ctx, String key, boolean def) {
        String v = prefFileRaw(ctx, key);
        if (v == null) return def;
        return "true".equals(v);
    }

    /** Fix #63: today's count read straight from the prefs file (see
        prefFileRaw) — same rollover rule as getTodayCount, but fresh
        across processes. */
    private static int freshTodayCount(Context ctx) {
        String date = prefFileRaw(ctx, DuroodUnlockReceiver.KEY_COUNT_DATE);
        if (date == null) return DuroodUnlockReceiver.getTodayCount(ctx);
        if (!DuroodUnlockReceiver.todayKey().equals(date)) return 0;
        return prefFileInt(ctx, DuroodUnlockReceiver.KEY_COUNT_TODAY, DuroodUnlockReceiver.getTodayCount(ctx));
    }

    @PluginMethod
    public void setEnabled(PluginCall call) {
        boolean enabled = call.getBoolean("enabled", true);
        /* Fix #119 (Boss: OFF did not work): persist to the DEDICATED
           toggle prefs file first — only this plugin writes it, so the
           ":keepalive" process (counts/timestamps in "mydeen") can never
           rewrite it from a stale cache and turn OFF back ON. */
        getContext().getSharedPreferences(UnlockKeepAliveService.TOGGLE_PREFS, Context.MODE_PRIVATE)
                .edit().putBoolean("durood_on_unlock", enabled).commit();
        getContext().getSharedPreferences("mydeen", Context.MODE_PRIVATE)
                /* Fix #83: commit(), not apply() — the toggle must be on
                   disk immediately so the ":keepalive" process reads the
                   new value on the very next unlock. */
                .edit().putBoolean("durood_on_unlock", enabled).commit();
        // Fix #42: the keep-alive service is what makes the unlock durood
        // auto-play actually happen on aggressive OEMs — start it with
        // the toggle, stop it when the user turns auto-play off.
        if (enabled) UnlockKeepAliveService.start(getContext());
        else UnlockKeepAliveService.stop(getContext());
        call.resolve();
    }

    /** Fix #44: the reminder notification's sound ("reminder" =
        res/raw/reminder.mp3, "istighfar" = res/raw/istighfar.mp3,
        "silent" = no sound). Stored in SharedPreferences; the receiver
        picks the matching notification channel. */
    @PluginMethod
    public void setReminderSound(PluginCall call) {
        String sound = call.getString("sound", "reminder");
        if (!"reminder".equals(sound) && !"istighfar".equals(sound) && !"silent".equals(sound)) sound = "reminder";
        getContext().getSharedPreferences("mydeen", Context.MODE_PRIVATE)
                .edit().putString(DuroodUnlockReceiver.KEY_REMIND_SOUND, sound).apply();
        call.resolve();
    }

    /** Fix #44: how many duroods have been played — today + all time.
        Fix #63: read straight from the prefs file (freshTodayCount /
        prefFileLong) — the counts are written by the ":keepalive"
        process, whose writes this (main-process) plugin would
        otherwise not see. */
    @PluginMethod
    public void getDuroodStats(PluginCall call) {
        JSObject r = new JSObject();
        r.put("total", prefFileLong(getContext(), DuroodUnlockReceiver.KEY_COUNT_TOTAL, DuroodUnlockReceiver.getTotalCount(getContext())));
        r.put("today", freshTodayCount(getContext()));
        call.resolve(r);
    }

    /**
     * Fix #56: the unlock-durood diagnostic status for Settings — every
     * value is REAL state, never hardcoded:
     *  - toggleOn: the native "durood_on_unlock" pref — the exact value
     *    DuroodUnlockReceiver checks before playing.
     *  - receiverEnabled: DuroodUnlockReceiver is registered in the
     *    manifest AND not disabled (PackageManager state).
     *  - keepAliveRunning: UnlockKeepAliveService is actually running
     *    right now (Fix #57: the delay suspect — a dead keep-alive
     *    means every unlock cold-starts the app).
     *  - lastUnlockPlay / lastUnlockAttempt: epoch ms (0 = never) of
     *    the last unlock play that actually started / was attempted.
     */
    @PluginMethod
    public void getUnlockStatus(PluginCall call) {
        Context ctx = getContext();
        JSObject r = new JSObject();
        // Fix #63: counts/timestamps read straight from the prefs file
        // — they are written by the ":keepalive" process (see
        // prefFileRaw); the plain getters would read this process's
        // stale cache.
        r.put("toggleOn", UnlockKeepAliveService.isDuroodOn(ctx)); // Fix #119: dedicated toggle file is the authority
        r.put("receiverEnabled", isReceiverEnabled(ctx));
        r.put("keepAliveRunning", isKeepAliveRunning(ctx));
        r.put("lastUnlockPlay", prefFileLong(ctx, DuroodUnlockReceiver.KEY_LAST_UNLOCK_PLAY, DuroodUnlockReceiver.getLastUnlockPlay(ctx)));
        r.put("lastUnlockAttempt", prefFileLong(ctx, DuroodUnlockReceiver.KEY_LAST_UNLOCK_ATTEMPT, DuroodUnlockReceiver.getLastUnlockAttempt(ctx)));
        /* Fix #62: the play counts — counted only when playback actually
           starts (Fix #45). Shown in Settings so the user can SEE the
           unlock durood working without sending a screenshot: a rising
           "today" count after an unlock proves the receiver fired and
           the player started. */
        r.put("countTotal", prefFileLong(ctx, DuroodUnlockReceiver.KEY_COUNT_TOTAL, DuroodUnlockReceiver.getTotalCount(ctx)));
        r.put("countToday", freshTodayCount(ctx));
        call.resolve(r);
    }

    /**
     * Fix #61: the phone's live audio state for the Settings diagnostic —
     * every value is read from the system right now, never hardcoded:
     *  - dnd: "off" (all interruptions allowed) / "priority" / "none" /
     *    "alarms" / "unknown". DND silences USAGE_NOTIFICATION playback
     *    (DuroodPlayer) AND notification-channel sounds — it is the
     *    prime suspect when every native sound is dead at once while
     *    the code is unchanged (Build 29 played, Build 32 silent).
     *  - ringerMode (Fix #62): "normal" / "vibrate" / "silent" /
     *    "unknown". A phone on silent/vibrate silences USAGE_NOTIFICATION
     *    playback even with DND off and volumes up — the one phone-state
     *    value the Fix #61 diagnostic could not show, and a real suspect
     *    for the unlock durood being silent while the test button plays.
     *  - notifVolume/notifMax, mediaVolume/mediaMax: the two volume
     *    knobs that decide whether anything is audible at all.
     *  - notificationsEnabled: false means no notification can even
     *    show, let alone sound.
     *  - channelVersion: the Fix #58 migration marker (6 = the sounding
     *    channels were deleted + recreated with their sounds).
     *  - canChangeDnd: whether the app may change the DND policy
     *    (needs the policy-access permission; informational only).
     * Reading these needs no permission; a value that cannot be read
     * is returned as -1 / "unknown", never faked.
     */
    @PluginMethod
    public void getAudioState(PluginCall call) {
        Context ctx = getContext();
        JSObject r = new JSObject();
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            String dnd = "unknown";
            boolean notifEnabled = false;
            boolean canChangeDnd = false;
            if (nm != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    switch (nm.getCurrentInterruptionFilter()) {
                        case NotificationManager.INTERRUPTION_FILTER_ALL: dnd = "off"; break;
                        case NotificationManager.INTERRUPTION_FILTER_PRIORITY: dnd = "priority"; break;
                        case NotificationManager.INTERRUPTION_FILTER_NONE: dnd = "none"; break;
                        case NotificationManager.INTERRUPTION_FILTER_ALARMS: dnd = "alarms"; break;
                        default: dnd = "unknown"; break;
                    }
                    try { canChangeDnd = nm.isNotificationPolicyAccessGranted(); } catch (Exception ignored) {}
                }
                try { notifEnabled = nm.areNotificationsEnabled(); } catch (Exception ignored) {}
            }
            r.put("dnd", dnd);
            r.put("notificationsEnabled", notifEnabled);
            r.put("canChangeDnd", canChangeDnd);
        } catch (Exception ignored) {
            r.put("dnd", "unknown");
        }
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                r.put("notifVolume", am.getStreamVolume(AudioManager.STREAM_NOTIFICATION));
                r.put("notifMax", am.getStreamMaxVolume(AudioManager.STREAM_NOTIFICATION));
                r.put("mediaVolume", am.getStreamVolume(AudioManager.STREAM_MUSIC));
                r.put("mediaMax", am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
                /* Fix #62: ringer mode — "normal" / "vibrate" / "silent" /
                   "unknown". Silent/vibrate silences USAGE_NOTIFICATION
                   playback (the unlock durood) even with DND off. */
                int rm = am.getRingerMode();
                r.put("ringerMode", rm == AudioManager.RINGER_MODE_NORMAL ? "normal"
                        : rm == AudioManager.RINGER_MODE_VIBRATE ? "vibrate"
                        : rm == AudioManager.RINGER_MODE_SILENT ? "silent" : "unknown");
            } else {
                r.put("notifVolume", -1); r.put("notifMax", -1);
                r.put("mediaVolume", -1); r.put("mediaMax", -1);
                r.put("ringerMode", "unknown");
            }
        } catch (Exception ignored) {
            r.put("notifVolume", -1); r.put("notifMax", -1);
            r.put("mediaVolume", -1); r.put("mediaMax", -1);
            r.put("ringerMode", "unknown");
        }
        try {
            // Fix #63: read straight from the prefs file (the migration
            // marker can be written by the ":keepalive" process).
            int v = prefFileInt(ctx, "channel_version", ctx.getSharedPreferences("mydeen", Context.MODE_PRIVATE).getInt("channel_version", 0));
            r.put("channelVersion", v);
        } catch (Exception ignored) {
            r.put("channelVersion", -1);
        }
        call.resolve(r);
    }

    /** Fix #56: "দুরুদ পরীক্ষা করুন" — play the durood immediately
     * through the SAME DuroodPlayer.playOnce() the unlock path uses,
     * on a background thread (playOnce blocks until the clip finishes,
     * 10 s cap). Resolves { played: true } only when playback actually
     * started. Does NOT touch the unlock timestamps — a test play is
     * not an unlock play (the count still increments: a durood played
     * is a durood played). */
    @PluginMethod
    public void playTest(PluginCall call) {
        final Context ctx = getContext();
        new Thread(() -> {
            boolean played = false;
            try { played = DuroodPlayer.playOnce(ctx); } catch (Exception ignored) {}
            JSObject r = new JSObject();
            r.put("played", played);
            call.resolve(r);
        }).start();
    }

    /** True when the manifest-registered DuroodUnlockReceiver exists
     * and is not disabled (DEFAULT or ENABLED state). */
    public static boolean isReceiverEnabled(Context ctx) {
        try {
            ComponentName cn = new ComponentName(ctx, DuroodUnlockReceiver.class);
            PackageManager pm = ctx.getPackageManager();
            pm.getReceiverInfo(cn, 0); // throws if not registered
            int state = pm.getComponentEnabledSetting(cn);
            return state != PackageManager.COMPONENT_ENABLED_STATE_DISABLED
                    && state != PackageManager.COMPONENT_ENABLED_STATE_DISABLED_USER;
        } catch (Exception e) {
            return false;
        }
    }

    /** True when the app's own UnlockKeepAliveService is running now
     * (getRunningServices reports only the caller's own services on
     * API 26+, which is exactly what is needed here). */
    public static boolean isKeepAliveRunning(Context ctx) {
        try {
            ActivityManager am = (ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE);
            if (am == null) return false;
            for (ActivityManager.RunningServiceInfo s : am.getRunningServices(Integer.MAX_VALUE)) {
                if (UnlockKeepAliveService.class.getName().equals(s.service.getClassName())) return true;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
}
