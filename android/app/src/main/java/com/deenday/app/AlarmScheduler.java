package com.deenday.app;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Shared helpers for the exact prayer-time alarms (Fix #4 §5/§7).
 * The web layer (www/app.js) builds the alarm list and hands it to the
 * PrayerAlarm Capacitor plugin, which stores it here and arms each alarm
 * with AlarmManager.setExactAndAllowWhileIdle — or setAlarmClock for
 * alarms marked "clock": true (Fix #65). AlarmReceiver posts the
 * notification when an alarm fires and re-schedules it for +24h;
 * BootReceiver re-arms the stored list after a reboot.
 */
public final class AlarmScheduler {
    private AlarmScheduler() {}

    public static final String PREFS = "mydeen";
    public static final String KEY_ALARMS = "prayer_alarms";
    /* Fix #63: dhikr reminders as native exact alarms (not LN
       notifications) — the user wants NO permissions, and a
       notification-channel sound needs the notification permission.
       One rolling alarm per kind (durood 401, istighfar 501): it
       fires, AlarmReceiver plays the clip as foreground-service
       media, and re-arms the next one (+interval). Stored separately
       ("dhikr_alarms") so the JS prayer sync never touches them. */
    public static final String KEY_DHIKR_ALARMS = "dhikr_alarms";
    public static final int DHIKR_DUROOD_ID = 401;
    public static final int DHIKR_ISTIGHFAR_ID = 501;
    public static final int WATCHDOG_ID = 901; // Fix #116 lifetime daily heal
    public static final String KEY_CALC = "calc_config";

    /* Fix #58 (28 Nov 2026): notification-channel schema version.
       THE ONE PLACE that records which channel generation is current —
       bump CHANNEL_VERSION whenever a channel's sound or importance
       changes (the next audio change bumps this number, nothing else).
       Fix #59 (28 Nov 2026): bumped 5 → 6 — the six per-waqt pre-azan
       channels are new, and the dhikr channels' sounds changed to the
       new clips (durood 3.72 s original clip, istighfar 1.0 s Helio).
       The v5 migration
       already ran on his phone for Build 30, so v6 re-runs and
       recreates the new per-waqt channels plus the dhikr channels
       with the new sounds.
       Fix #62 (29 Nov 2026): bumped 6 → 7 — the "prayer-reminder"
       channel is RETIRED (a Notification prayer now speaks on its
       waqt's per-waqt channel instead of the tune), so the v7
       migration deletes it and it is never recreated. The bump also
       heals any stale silent channel on his phone (he reports
       notifications still silent on Build 33) by deleting +
       recreating every sounding channel once more.

       Why a version gate instead of yet another fresh channel ID
       (the v2 → v3 → v4 pattern): Android never updates an existing
       channel's sound, and Android Auto Backup (manifest
       android:allowBackup="true") restores notification-channel
       settings across uninstall/reinstall — so a channel once created
       silent stays silent through every "clean" install, and the
       user confirmed (28 Nov) he DID fully clean-install Build 28
       (Clear storage + Clear data + uninstall) with the phone NOT on
       silent, yet the reminder tones still do not play. The resource
       IDs are proven stable across Builds 23/26/28/29 (azan
       0x7f0d0000, durood 0x7f0d0001, istighfar 0x7f0d0002, reminder
       0x7f0d0003), so the stored channel sound URIs still resolve to
       the right files — the channels themselves carry the stale
       (silent) state, restored by backup. Deleting the sounding
       channels once on a version change and letting the normal
       creation code recreate them heals exactly that state, on a
       dirty update AND on a clean install with a backup restore.

       Same IDs are kept on purpose (no v5 rename): the stored alarms
       in SharedPreferences carry the channel as their "type" string
       (preazan-v2, duha, dhikr-durood-v4, ...) — renaming the IDs
       would orphan every stored alarm until it was re-armed, while
       delete + recreate of the SAME id gives the same fresh channel
       state with zero reference changes. Only the six SOUNDING
       channels are deleted: the silent twins and the silent azan
       channel carry no sound, so nothing in them can go stale, and
       the azan path is untouched (the azan plays as media from
       AzanPlaybackService, never as a channel sound).

       The marker lives in the same "mydeen" SharedPreferences that
       Auto Backup restores: a backup from before this fix has no
       marker (stored 0 ≠ 5) so the migration runs; a backup taken
       after the migration already carries 5 and the (sounding)
       channels, so it is a no-op. A channel the user deliberately
       muted in system Settings is only reset on a version bump —
       the same tradeoff every previous v-bump made, and the app's
       own sound toggle (sound channel vs silent twin) stays the
       user's control.
       Fix #63 (29 Nov 2026): 7 → 8. On Build 34 the durood/istighfar
       reminders arrive on screen with NO sound — the alarms fire and
       the notifications post, so the fault is the channel sound (the
       v7 migration did not heal the dhikr channels on his phone, for
       reasons the app cannot observe from code). A version bump
       deletes + recreates every sounding channel once more, with its
       sound, on the next app open.
       Fix #71: 8 → 9, and this time the dhikr channel IDs themselves
       move v4 → v5 (silent twins likewise). The Astaghfirullah
       notification arrived with no sound again (root cause unproven);
       a channel once created — or restored by Auto Backup — silent can
       never be repaired in place, so the reminders move to IDs that
       have never existed on his phone. The v9 migration deletes the
       retired v4 pair (sound + silent twins, listed in the
       sounding-channel list below) and ensureChannels deletes them
       again unconditionally before creating v5 with the raw sounds,
       so no silent v4 state can survive and no backed-up silent v5
       state can attach. Names, descriptions, sounds and importance are
       unchanged — only the IDs move.
       Fix #80 (18 Dec 2026): 9 → 10 — the azan was not playing. The
       foreground service stays the primary sounding path, but it is no
       longer the ONLY one: a fresh sounding "azan-v3" channel (HIGH,
       R.raw.azan — an ID that has never existed on his phone, so no
       backup-restored silent state can attach) is the fallback when
       the service cannot start or fails before the azan audibly
       starts. The bump deletes + recreates every sounding channel
       (azan-v3 included) once on next open. */
    public static final int CHANNEL_VERSION = 13; // Fix #98: dhikr v6 channels USAGE_ALARM; all sounding channels healed
    private static final String KEY_CHANNEL_VERSION = "channel_version";
    /** Every channel that carries a sound. Deleting + recreating these
        — and only these — is what heals a backup-restored silent
        channel. Keep in sync with the createChannel calls below and
        with DuroodUnlockReceiver.ensureChannels. Fix #59: the six
        per-waqt pre-azan channels join the list (their sounds are the
        new Helio clips); preazan-v2 stays for stale alarms. Fix #60:
        "prayer-reminder" joins it (reminder tone for a Notification-only
        prayer); "duha-silent" carries no sound, so it stays out — like
        azan-v2-silent and the dhikr -silent twins. Fix #62: the
        "prayer-reminder" channel is RETIRED — it stays in this list
        ONLY so the v7 migration deletes it; it is no longer created
        below, so no alarm can ever play the tune again. Fix #63: v8
        re-heals the dhikr channels (Build 34's reminders arrived
        silent) — see the CHANNEL_VERSION note above. Fix #71: the
        current dhikr pair is v5; the retired v4 pair AND its silent
        twins stay in this list ONLY so the v9 migration deletes them
        (the one deliberate exception to "no silent channels here" —
        they are never created below again). Fix #80: "azan-v3" joins
        the list — the sounding azan FALLBACK channel (the service is
        still primary); azan-v2-silent stays out (no sound). */
    private static final String[] SOUNDING_CHANNEL_IDS = {
        "azan-v3",
        "preazan-v2", "preazan-fajr", "preazan-dhuhr", "preazan-asr",
        "preazan-maghrib", "preazan-isha", "preazan-jumuah",
        "duha", "prayer-reminder", "dhikr-durood-v6", "dhikr-istighfar-v6",
        "dhikr-durood-v4", "dhikr-istighfar-v4",
        "dhikr-durood-v4-silent", "dhikr-istighfar-v4-silent",
        DuroodUnlockReceiver.CHANNEL_REMINDER, DuroodUnlockReceiver.CHANNEL_ISTIGHFAR
    };

    /** Delete the sounding channels once when the channel schema
        changes, so ensureChannels recreates them with the current
        sounds. No-op when the stored version is already current.
        Safe to call from every ensureChannels — whichever runs first
        migrates, the rest are no-ops. If the process died between the
        delete and the recreate, the next ensureChannels recreates the
        missing channels anyway (creation is unconditional when a
        channel is absent). */
    public static void migrateChannelsIfNeeded(Context ctx) {
        try {
            SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            if (prefs.getInt(KEY_CHANNEL_VERSION, 0) == CHANNEL_VERSION) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    for (String id : SOUNDING_CHANNEL_IDS) nm.deleteNotificationChannel(id);
                }
            }
            prefs.edit().putInt(KEY_CHANNEL_VERSION, CHANNEL_VERSION).apply();
        } catch (Exception ignored) {}
    }

    /* Fix #49: Friday Jumu'ah sentences (verbatim from the JS tables —
       AZAN_SPEAK_TEXTS.Dhuhr == PREAZAN_TEXTS.Dhuhr). The stored
       speakText/body was baked for the day the alarm was built;
       re-arming moves it a day forward, so the day-aware Dhuhr
       sentences must be recomputed for the NEW day — otherwise
       Friday's Jumu'ah text would be spoken again on Saturday.
       Judged by the device day (his phone and his location share
       Asia/Kuala_Lumpur); the JS re-sync on app open is the backstop. */
    private static final String DHUHR_SPEAK_TEXT = "যোহরের নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন";
    private static final String JUMUAH_PREAZAN_TEXT = "জুম্মার নামাজ পড়ার প্রস্তুতি নিন";
    private static final String JUMUAH_AZAN_SPEAK_TEXT = "জুম্মার নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের প্রস্তুতি নিন";

    public static JSONArray readStored(Context ctx) {
        try {
            SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_ALARMS, "[]");
            return new JSONArray(raw);
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    public static void writeStored(Context ctx, JSONArray arr) {
        try {
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .edit().putString(KEY_ALARMS, arr.toString()).apply();
        } catch (Exception ignored) {}
    }

    /** Arm one alarm. Returns false when exact alarms are not permitted
        (Android 12+ without the SCHEDULE_EXACT_ALARM grant) or the
        payload is invalid.
        Fix #65: alarms the JS layer marks "clock": true (the prayer
        family — pre-azan, azan, Tahajjud, Sehri, Iftar, forbidden,
        Duha) use AlarmManager.setAlarmClock instead of
        setExactAndAllowWhileIdle. setAlarmClock fires even in deep
        sleep / app standby (Realme/ColorOS froze the app when unused,
        and its exact alarms were delivered hours late on the next
        unlock — the root cause of the pre-azan voice playing outside
        prayer time), and it needs NO exact-alarm grant, so it is used
        before the canScheduleExactAlarms check. The only visible side
        effect is the system alarm icon in the status bar while a clock
        alarm is armed; tapping it opens My Deen (showIntent). Dhikr
        interval reminders carry no clock flag and keep
        setExactAndAllowWhileIdle. Re-arm (rescheduleNextDay /
        rearmDhikrAfterFire) and BootReceiver all flow through this
        method, so the flag is inherited automatically — the flag
        survives re-arm because rescheduleNextDay only updates "at". */
    public static boolean schedule(Context ctx, JSONObject alarm) {
        try {
            long at = alarm.optLong("at", 0);
            if (at <= 0) return false;
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return false;
            // Fix #91 (19 Dec 2026, Boss: azan silent at waqt): the
            // re-arm path dropped "clock" (AlarmReceiver rebuilt the
            // alarm JSON without it and rescheduleNextDay replaced the
            // stored entry), so from the second day every prayer alarm
            // fell back to setExactAndAllowWhileIdle, ColorOS froze it
            // until unlock, and the 2-minute stale guard then silenced
            // it. Prayer-family types are therefore clock alarms by
            // TYPE, whatever flag a stored alarm carries — this also
            // heals alarms already stored on the phone.
            String _type = alarm.optString("type", "");
            boolean _prayerFamily = _type.startsWith("azan") || _type.startsWith("preazan")
                || "tahajjud".equals(_type) || "sehri".equals(_type)
                || "iftar".equals(_type) || "forbidden".equals(_type)
                || _type.startsWith("duha");
            if (_prayerFamily) { try { alarm.put("clock", true); } catch (Exception ignored) {} }
            PendingIntent pi = pendingIntent(ctx, alarm);
            if (alarm.optBoolean("clock", false)) {
                try {
                    Intent show = new Intent(ctx, MainActivity.class);
                    show.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    PendingIntent showPi = PendingIntent.getActivity(ctx, 0, show,
                            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, showPi), pi);
                    return true;
                } catch (Exception clockFailed) {
                    // Fix #97: a refused setAlarmClock (OEM policy /
                    // SecurityException) must not leave the azan
                    // unarmed — fall through to the exact/inexact
                    // paths below instead of returning false.
                }
            }
            boolean exactOk = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
            if (exactOk) {
                try {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                    return true;
                } catch (Exception exactFailed) { /* fall through to inexact */ }
            }
            // Fix #97: last resort — an inexact allow-while-idle alarm
            // (Android 14+ denies SCHEDULE_EXACT_ALARM by default; the
            // manifest now also declares USE_EXACT_ALARM for this
            // alarm-clock app, but if every exact path is still
            // refused, a slightly-inexact azan beats no azan at all).
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static void cancel(Context ctx, int id) {
        try {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            JSONObject probe = new JSONObject();
            probe.put("id", id);
            am.cancel(pendingIntent(ctx, probe));
        } catch (Exception ignored) {}
    }

    /** After an alarm fires, move it to the same time tomorrow and re-arm
        it, updating the stored list — daily alarms keep working without
        opening the app. */
    public static void rescheduleNextDay(Context ctx, JSONObject alarm) {
        try {
            long at = alarm.optLong("at", 0);
            if (at <= 0) return;
            // Fix #39: a fired alarm that is no longer in the stored list
            // is a zombie from an old build — cancel it and do NOT re-arm
            // it (before this it was written back into storage and
            // re-armed every day, so the wrong text never stopped).
            JSONArray stored = readStored(ctx);
            boolean inStored = false;
            for (int i = 0; i < stored.length(); i++) {
                if (stored.getJSONObject(i).optInt("id", -1) == alarm.optInt("id", -1)) { inStored = true; break; }
            }
            if (!inStored) {
                cancel(ctx, alarm.optInt("id", -1));
                return;
            }
            long now = System.currentTimeMillis();
            at = nextFireTime(ctx, alarm, now); // Fix #116 solar recompute, no drift
            alarm.put("at", at);
            // Fix #49: recompute the Dhuhr Friday sentences for the NEW
            // day — only swap when the stored text is one of the two
            // known Dhuhr sentences, so nothing else is ever touched.
            if ("Dhuhr".equals(alarm.optString("prayerId", ""))) {
                java.util.Calendar cal = java.util.Calendar.getInstance();
                cal.setTimeInMillis(at);
                boolean friday = cal.get(java.util.Calendar.DAY_OF_WEEK) == java.util.Calendar.FRIDAY;
                String rtype = alarm.optString("type", "");
                if (rtype.startsWith("preazan")) {
                    String b = alarm.optString("body", "");
                    if (JUMUAH_PREAZAN_TEXT.equals(b) || DHUHR_SPEAK_TEXT.equals(b)) {
                        String t = friday ? JUMUAH_PREAZAN_TEXT : DHUHR_SPEAK_TEXT;
                        alarm.put("body", t);
                        alarm.put("speakText", t);
                    }
                    // Fix #59: the channel is part of the Dhuhr Friday
                    // state — a Friday pre-azan-jumuah alarm re-armed
                    // for Saturday must move to preazan-dhuhr (and vice
                    // versa), or Saturday would play the Jumu'ah clip
                    // with Saturday's text. A legacy preazan-v2 Dhuhr
                    // alarm migrates onto its per-waqt channel the same
                    // way. And the re-armed alarm must not speak via
                    // TTS any more (the channel clip is the
                    // announcement), even if the stored alarm predates
                    // Fix #59 with speak=true.
                    if ("preazan-dhuhr".equals(rtype) || "preazan-jumuah".equals(rtype) || "preazan-v2".equals(rtype)) {
                        alarm.put("type", friday ? "preazan-jumuah" : "preazan-dhuhr");
                    }
                    alarm.put("speak", false);
                } else if (rtype.startsWith("azan")) {
                    String st = alarm.optString("speakText", "");
                    if (JUMUAH_AZAN_SPEAK_TEXT.equals(st) || DHUHR_SPEAK_TEXT.equals(st)) {
                        alarm.put("speakText", friday ? JUMUAH_AZAN_SPEAK_TEXT : DHUHR_SPEAK_TEXT);
                    }
                }
            }
            JSONArray next = new JSONArray();
            boolean replaced = false;
            for (int i = 0; i < stored.length(); i++) {
                JSONObject a = stored.getJSONObject(i);
                if (a.optInt("id", -1) == alarm.optInt("id", -1)) {
                    next.put(alarm);
                    replaced = true;
                } else {
                    next.put(a);
                }
            }
            if (!replaced) next.put(alarm);
            writeStored(ctx, next);
            schedule(ctx, alarm);
        } catch (Exception ignored) {}
    }

    public static PendingIntent pendingIntent(Context ctx, JSONObject alarm) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.putExtra("id", alarm.optInt("id", 0));
        i.putExtra("type", alarm.optString("type", "azan-v2"));
        i.putExtra("title", alarm.optString("title", "My Deen"));
        i.putExtra("body", alarm.optString("body", ""));
        i.putExtra("sound", alarm.optString("sound", "none"));
        i.putExtra("prayerId", alarm.optString("prayerId", ""));
        // Build #19, Fix #5: spoken pre-azan reminders — the alarm
        // carries speak=true for the T-5/T-2 entries; AlarmReceiver
        // reads the body aloud with the phone's Bengali TTS voice.
        // Fix #40: azan entries also carry speakText (the spoken
        // announcement); pre-azan entries have no speakText and speak
        // the body. Silent entries never carry speak=true.
        i.putExtra("speak", alarm.optBoolean("speak", false));
        i.putExtra("speakText", alarm.optString("speakText", ""));
        i.putExtra("at", alarm.optLong("at", 0));
        // Fix #63: dhikr re-arm fields (prayer alarms do not carry them;
        // the defaults are inert there).
        i.putExtra("min", alarm.optInt("min", 0));
        i.putExtra("soundOn", alarm.optBoolean("soundOn", true));
        i.putExtra("clock", alarm.optBoolean("clock", false)); // Fix #91: carry through re-arm
        i.putExtra("baseKey", alarm.optString("baseKey", "")); // Fix #116
        i.putExtra("deltaMin", alarm.optInt("deltaMin", 0));
        return PendingIntent.getBroadcast(ctx, alarm.optInt("id", 0), i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Fix #63: dhikr alarm storage (mirrors readStored/writeStored,
        separate key so the prayer sync never touches dhikr alarms). */
    public static JSONArray readDhikrStored(Context ctx) {
        try {
            SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_DHIKR_ALARMS, "[]");
            return new JSONArray(raw);
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    public static void writeDhikrStored(Context ctx, JSONArray arr) {
        try {
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .edit().putString(KEY_DHIKR_ALARMS, arr.toString()).apply();
        } catch (Exception ignored) {}
    }

    /** Arm one rolling dhikr alarm (first fire = now + interval).
        Returns true when armed (false when exact alarms are not
        permitted — AlarmScheduler.schedule's own check — or the
        payload is invalid). */
    public static boolean armDhikr(Context ctx, String kind, int minutes, boolean soundOn, String title, String body) {
        try {
            boolean isIstighfar = "istighfar".equals(kind);
            int id = isIstighfar ? DHIKR_ISTIGHFAR_ID : DHIKR_DUROOD_ID;
            int min = Math.max(1, Math.min(60, minutes));
            JSONObject a = new JSONObject();
            a.put("id", id);
            a.put("type", isIstighfar ? "dhikr-istighfar" : "dhikr-durood");
            a.put("title", title);
            a.put("body", body);
            a.put("sound", isIstighfar ? "istighfar" : "durood");
            a.put("min", min);
            a.put("soundOn", soundOn);
            a.put("speak", false);
            a.put("clock", true); // Fix #116: setAlarmClock so ColorOS freeze cannot silence dhikr
            a.put("at", System.currentTimeMillis() + min * 60000L);
            cancel(ctx, id);
            if (!schedule(ctx, a)) return false;
            JSONArray stored = readDhikrStored(ctx);
            JSONArray next = new JSONArray();
            for (int i = 0; i < stored.length(); i++) {
                JSONObject o = stored.getJSONObject(i);
                if (o.optInt("id", -1) != id) next.put(o);
            }
            next.put(a);
            writeDhikrStored(ctx, next);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Disarm one kind of dhikr reminder (cancel + forget). */
    public static void disarmDhikr(Context ctx, String kind) {
        try {
            int id = "istighfar".equals(kind) ? DHIKR_ISTIGHFAR_ID : DHIKR_DUROOD_ID;
            cancel(ctx, id);
            JSONArray stored = readDhikrStored(ctx);
            JSONArray next = new JSONArray();
            for (int i = 0; i < stored.length(); i++) {
                JSONObject o = stored.getJSONObject(i);
                if (o.optInt("id", -1) != id) next.put(o);
            }
            writeDhikrStored(ctx, next);
        } catch (Exception ignored) {}
    }

    /** Next fire time (epoch ms, 0 = not armed) for one dhikr kind. */
    public static long dhikrNext(Context ctx, String kind) {
        try {
            int id = "istighfar".equals(kind) ? DHIKR_ISTIGHFAR_ID : DHIKR_DUROOD_ID;
            JSONArray stored = readDhikrStored(ctx);
            for (int i = 0; i < stored.length(); i++) {
                JSONObject o = stored.getJSONObject(i);
                if (o.optInt("id", -1) == id) return o.optLong("at", 0);
            }
        } catch (Exception ignored) {}
        return 0;
    }

    /** After a dhikr alarm fires, move it forward by its interval
        (from the ORIGINAL fire time, so a late delivery cannot drift
        the schedule) and re-arm it. A dhikr alarm no longer in the
        stored list is a zombie — cancel it and do NOT re-arm it
        (same Fix #39 rule as the prayer alarms). */
    public static void rearmDhikrAfterFire(Context ctx, JSONObject alarm) {
        try {
            int id = alarm.optInt("id", -1);
            JSONArray stored = readDhikrStored(ctx);
            boolean inStored = false;
            for (int i = 0; i < stored.length(); i++) {
                if (stored.getJSONObject(i).optInt("id", -1) == id) { inStored = true; break; }
            }
            if (!inStored) { cancel(ctx, id); return; }
            long at = alarm.optLong("at", 0);
            int min = Math.max(1, Math.min(60, alarm.optInt("min", 30)));
            if (at <= 0) return;
            long now = System.currentTimeMillis();
            while (at <= now) at += min * 60000L;
            alarm.put("at", at);
            if (!schedule(ctx, alarm)) return; // exact alarms revoked — leave stored; the next sync re-arms
            JSONArray next = new JSONArray();
            for (int i = 0; i < stored.length(); i++) {
                JSONObject o = stored.getJSONObject(i);
                if (o.optInt("id", -1) == id) next.put(alarm); else next.put(o);
            }
            writeDhikrStored(ctx, next);
        } catch (Exception ignored) {}
    }

    /** Re-arm the stored dhikr alarms after a reboot (advancing past
        times by their interval so they fire at the next correct time). */
    public static void rearmDhikrOnBoot(Context ctx) {
        try {
            JSONArray stored = readDhikrStored(ctx);
            JSONArray updated = new JSONArray();
            long now = System.currentTimeMillis();
            for (int i = 0; i < stored.length(); i++) {
                JSONObject a = stored.getJSONObject(i);
                long at = a.optLong("at", 0);
                if (at <= 0) continue;
                int min = Math.max(1, Math.min(60, a.optInt("min", 30)));
                while (at <= now) at += min * 60000L;
                a.put("at", at);
                updated.put(a);
                schedule(ctx, a);
            }
            writeDhikrStored(ctx, updated);
        } catch (Exception ignored) {}
    }


    /* Fix #116 LIFETIME (Boss: set once, works forever even if app
       never opened again): JS stores calc config (lat/lon/method/
       school/tz) + each alarm carries baseKey+deltaMin. Re-arm then
       RECOMPUTES the true solar time for the target day natively
       (PrayCalc) instead of +24h same clock time, which drifted
       minutes within weeks. A daily watchdog alarm heals every chain
       (prayer, dhikr, unlock keep-alive) if any single alarm was
       dropped/killed by the OEM. */
    public static void writeCalcConfig(Context ctx, JSONObject cfg) {
        try { if (cfg != null && cfg.has("lat"))
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY_CALC, cfg.toString()).commit();
        } catch (Exception ignored) {}
    }
    public static JSONObject readCalcConfig(Context ctx) {
        try { String r = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_CALC, "");
            return r.isEmpty() ? null : new JSONObject(r); } catch (Exception e) { return null; }
    }
    /** Next absolute fire time for an alarm, recomputed from solar
        calc when baseKey+config exist; else +24h advance. */
    public static long nextFireTime(Context ctx, JSONObject alarm, long afterMs) {
        try {
            String base = alarm.optString("baseKey", "");
            JSONObject cfg = readCalcConfig(ctx);
            if (!base.isEmpty() && cfg != null) {
                double lat = cfg.optDouble("lat", 999), lon = cfg.optDouble("lon", 999);
                if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
                    java.util.TimeZone tz = java.util.TimeZone.getTimeZone(cfg.optString("tz", ""));
                    if (cfg.optString("tz", "").isEmpty()) tz = java.util.TimeZone.getDefault();
                    int delta = alarm.optInt("deltaMin", 0);
                    for (int add = 0; add < 4; add++) {
                        java.util.Calendar c = java.util.Calendar.getInstance(tz);
                        c.setTimeInMillis(afterMs); c.add(java.util.Calendar.DAY_OF_YEAR, add);
                        java.util.Map<String,Integer> mins = PrayCalc.minutes(
                            c.get(java.util.Calendar.YEAR), c.get(java.util.Calendar.MONTH)+1,
                            c.get(java.util.Calendar.DAY_OF_MONTH), lat, lon,
                            cfg.optInt("method", 17), cfg.optInt("school", 0), tz);
                        Integer m = mins.get(base);
                        if (m == null) continue;
                        java.util.Calendar f = java.util.Calendar.getInstance(tz);
                        f.clear(); f.set(c.get(java.util.Calendar.YEAR), c.get(java.util.Calendar.MONTH),
                            c.get(java.util.Calendar.DAY_OF_MONTH), 0, 0, 0);
                        long at = f.getTimeInMillis() + (m + delta) * 60000L;
                        if (at > afterMs) return at;
                    }
                }
            }
        } catch (Exception ignored) {}
        long at = alarm.optLong("at", 0);
        if (at <= 0) at = afterMs;
        while (at <= afterMs) at += 86400000L;
        return at;
    }
    public static void armWatchdog(Context ctx) {
        try {
            JSONObject a = new JSONObject();
            a.put("id", WATCHDOG_ID); a.put("type", "watchdog"); a.put("clock", true);
            a.put("title", "My Deen"); a.put("body", ""); a.put("sound", "none");
            java.util.Calendar c = java.util.Calendar.getInstance();
            c.add(java.util.Calendar.DAY_OF_YEAR, 1); c.set(java.util.Calendar.HOUR_OF_DAY, 0);
            c.set(java.util.Calendar.MINUTE, 5); c.set(java.util.Calendar.SECOND, 0);
            a.put("at", c.getTimeInMillis());
            schedule(ctx, a);
        } catch (Exception ignored) {}
    }
    /** Heal everything: recompute+rearm prayer alarms, dhikr, keep-alive, watchdog. */
    public static void armHealSoon(Context ctx) { // Fix #116 keepalive died -> heal in 1 min via clock alarm
        try { JSONObject a=new JSONObject(); a.put("id",902); a.put("type","watchdog"); a.put("clock",true);
          a.put("title","My Deen"); a.put("body",""); a.put("sound","none");
          a.put("at",System.currentTimeMillis()+60000L); schedule(ctx,a); } catch(Exception ignored){} }
    public static void healAll(Context ctx) {
        try { ensureChannels(ctx); } catch (Exception ignored) {}
        try {
            JSONArray stored = readStored(ctx); JSONArray updated = new JSONArray();
            long now = System.currentTimeMillis();
            for (int i = 0; i < stored.length(); i++) {
                JSONObject a = stored.getJSONObject(i);
                // only move past/today alarms; future ones keep exact time but recompute if stale >1 day
                a.put("at", nextFireTime(ctx, a, Math.min(now, a.optLong("at", now) - 1)));
                if (a.optLong("at", 0) <= now) a.put("at", nextFireTime(ctx, a, now));
                updated.put(a); schedule(ctx, a);
            }
            if (updated.length() > 0) writeStored(ctx, updated);
        } catch (Exception ignored) {}
        try { rearmDhikrOnBoot(ctx); } catch (Exception ignored) {}
        try { UnlockKeepAliveService.start(ctx); } catch (Exception ignored) {}
        armWatchdog(ctx);
    }

    /** Create every notification channel the alarms use (idempotent —
        an existing channel is left untouched so the user's own channel
        settings are respected). Channels carry the sound: Android 8+
        plays the CHANNEL sound, so the azan channel uses azan.mp3 and
        the duha channel uses reminder.mp3; the rest use the default
        notification sound. */
    public static void ensureChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        // Fix #58: heal backup-restored silent channels once per
        // channel version, before the creation code below runs.
        migrateChannelsIfNeeded(ctx);
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            // Fix #42: the azan-v2 channel sound is GONE — the live azan
            // plays as media from AzanPlaybackService, and its visual
            // notification posts on azan-v2-silent.
            // Fix #43: the sounding azan-v2 channel is DELETED outright
            // (never created). Any code that still posts on azan-v2
            // (stale build, stale alarm) now posts to a deleted channel
            // and stays silent instead of ringing a channel sound that
            // the next notification would cut dead.
            // Fix #80: the azan was not playing at all — a single
            // sounding path with its failure ignored meant one blocked
            // foreground-service start silenced the whole azan. The
            // service stays PRIMARY, but a FRESH sounding channel
            // "azan-v3" (HIGH, R.raw.azan) is now the fallback:
            // AlarmReceiver posts the visual on it when the service
            // cannot start, and AzanPlaybackService posts on it when
            // it fails before the azan audibly starts. A channel sound
            // can still be cut by a later notification (the Fix #43
            // concern) — that is now the lesser failure next to no
            // azan at all, and it only ever sounds when the media
            // path already failed, so the azan never plays twice.
            nm.deleteNotificationChannel("azan-v2");
            // Fix #97: heal an azan-v3 channel that exists but cannot
            // sound (muted / importance lowered / sound stripped by a
            // backup restore) — createChannel alone leaves an existing
            // channel untouched forever, so the fallback stayed silent.
            try {
                android.app.NotificationChannel _az3 = nm.getNotificationChannel("azan-v3");
                if (_az3 != null && (_az3.getImportance() < NotificationManager.IMPORTANCE_HIGH || _az3.getSound() == null)) {
                    nm.deleteNotificationChannel("azan-v3");
                }
            } catch (Exception ignored) {}
            createChannel(nm, ctx, "azan-v3", "Azan", "Prayer time azan (fallback if media playback cannot start)",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.azan, AudioAttributes.USAGE_ALARM); // Fix #91
            // Fix #38: silent azan channel — a "নিঃশব্দ" alarm posts here,
            // so no sound plays (before this it still rang on azan-v2).
            createChannel(nm, ctx, "azan-v2-silent", "Azan (silent)", "Prayer time alerts without sound",
                    NotificationManager.IMPORTANCE_HIGH, -1);
            // Fix #24: the old "azan" channel on the user's phone plays NO
            // sound (notifications arrive silently, exactly like the dhikr
            // channels in Fix #18) and Android never updates an existing
            // channel's sound, so the only reliable repair is a fresh
            // channel ID. Delete the old (possibly silent) one.
            nm.deleteNotificationChannel("azan");
            // Fix #42: pre-waqt reminders (T-5/T-2) now post on a FRESH
            // HIGH-importance channel with the reminder sound, so the
            // waqt name is actually announced (shown + spoken). The old
            // "preazan" channel was DEFAULT importance with no sound,
            // so on his phone the reminder never announced — and Android
            // never updates an existing channel, so only a new channel
            // id fixes it. The old channel is deleted.
            createChannel(nm, ctx, "preazan-v2", "Pre-azan reminders", "Waqt announcement 5 and 2 minutes before each prayer",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder, AudioAttributes.USAGE_ALARM); // Fix #97
            nm.deleteNotificationChannel("preazan");
            // Fix #59: per-waqt pre-azan channels — each waqt's T-5/T-2
            // reminders post on their own HIGH-importance channel whose
            // sound is that waqt's bundled Helio clip (the clip IS the
            // announcement now; the phone TTS is off for pre-azan).
            // Friday Dhuhr posts on preazan-jumuah. preazan-v2 above
            // stays for stale alarms until the JS re-sync replaces them.
            createChannel(nm, ctx, "preazan-fajr", "Pre-azan reminders (Fajr)", "Fajr reminder 5 and 2 minutes before prayer time",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder_fajr, AudioAttributes.USAGE_ALARM); // Fix #97
            createChannel(nm, ctx, "preazan-dhuhr", "Pre-azan reminders (Dhuhr)", "Dhuhr reminder 5 and 2 minutes before prayer time",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder_dhuhr, AudioAttributes.USAGE_ALARM); // Fix #97
            createChannel(nm, ctx, "preazan-asr", "Pre-azan reminders (Asr)", "Asr reminder 5 and 2 minutes before prayer time",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder_asr, AudioAttributes.USAGE_ALARM); // Fix #97
            createChannel(nm, ctx, "preazan-maghrib", "Pre-azan reminders (Maghrib)", "Maghrib reminder 5 and 2 minutes before prayer time",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder_maghrib, AudioAttributes.USAGE_ALARM); // Fix #97
            createChannel(nm, ctx, "preazan-isha", "Pre-azan reminders (Isha)", "Isha reminder 5 and 2 minutes before prayer time",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder_isha, AudioAttributes.USAGE_ALARM); // Fix #97
            createChannel(nm, ctx, "preazan-jumuah", "Pre-azan reminders (Jumu'ah)", "Friday Jumu'ah reminder 5 and 2 minutes before prayer time",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder_jumuah, AudioAttributes.USAGE_ALARM); // Fix #97
            createChannel(nm, ctx, "tahajjud", "Tahajjud", "Tahajjud notification (no azan)",
                    NotificationManager.IMPORTANCE_DEFAULT, -1);
            createChannel(nm, ctx, "sehri", "Sehri", "Sehri alarm",
                    NotificationManager.IMPORTANCE_DEFAULT, -1);
            createChannel(nm, ctx, "iftar", "Iftar", "Iftar alarm",
                    NotificationManager.IMPORTANCE_DEFAULT, -1);
            createChannel(nm, ctx, "forbidden", "Forbidden times", "Forbidden prayer time alerts",
                    NotificationManager.IMPORTANCE_DEFAULT, -1);
            createChannel(nm, ctx, "duha", "Duha", "Duha prayer alarm",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.reminder, AudioAttributes.USAGE_ALARM);
            // Fix #60 (28 Nov 2026, audit): the sound picker finally
            // means what it says — a prayer with only Notification
            // selected posts on "prayer-reminder" (HIGH, reminder tone)
            // instead of ringing the azan, and a silent Duha posts on
            // "duha-silent" (the old duha channel always played the
            // reminder tone, so silent Duha still rang). New channel ids
            // have no stale state, so no version bump is needed.
            // Fix #62 (29 Nov 2026, user correction): "prayer-reminder"
            // is RETIRED — a Notification prayer now speaks on its
            // waqt's per-waqt channel (voice clip), never the tune.
            // The channel is NOT created any more; the v7 migration
            // (SOUNDING_CHANNEL_IDS still lists it) deletes the old
            // one, so a stale alarm can never play the tune again.
            createChannel(nm, ctx, "duha-silent", "Duha (silent)", "Duha prayer alarm without sound",
                    NotificationManager.IMPORTANCE_DEFAULT, -1);
            // Fix #63 (29 Nov 2026): the ONE silent visual channel for
            // prayer + dhikr notifications whose sound now plays as
            // foreground-service media (the user wants NO permissions,
            // and a channel sound needs the notification permission).
            // AlarmReceiver posts the visual here whenever the service
            // started the clip — so the banner shows (when the system
            // permission happens to be granted) with no second sound.
            // No sound, so it stays OUT of SOUNDING_CHANNEL_IDS and the
            // migration never touches it.
            createChannel(nm, ctx, "prayer-visual", "নামাজ ও রিমাইন্ডার", "Prayer-time and reminder banners (sound plays as media)",
                    NotificationManager.IMPORTANCE_HIGH, -1);
            // Fix #18: the old dhikr channels were created WITHOUT a
            // working sound on the user's phone — a notification arrived
            // but no audio played — and Android never updates an
            // existing channel's sound, so the only reliable repair is
            // fresh channel IDs. Delete the old (possibly silent) ones
            // and create v2 channels with the sound + HIGH importance.
            // Build #19, Fix #4: the v2 channel on the user's phone was
            // itself created without a working sound (the durood
            // reminder still arrives silently with the switch ON) — the
            // same repair again: delete v2, create v3 with the sound +
            // HIGH importance. The native side is now the SOLE creator
            // of the dhikr channels (the JS createChannel calls are
            // gone), so no second creator can ever make a silent one.
            // Fix #41 Step 3 (24 Nov 2026 night): v3 did NOT fix it —
            // Builds 20/21/22 (clean installs, v3 in them) still play
            // istighfar but never durood, and the JS schedule path was
            // driven with a recording LN mock and proven correct and
            // symmetric (24 + 24 notifications, right channels,
            // sounds, ids, times). The break is the CHANNEL STATE on
            // his phone: Android Auto Backup (allowBackup="true" in
            // the manifest) restores notification-channel settings
            // across uninstall/reinstall, so a v3 channel once created
            // silent (or muted) stays silent through every "clean"
            // install — and Android never updates an existing
            // channel's sound. Same repair a third time: delete v3,
            // create v4 with the sound + HIGH importance. A v4 channel
            // has never existed on his phone, so no backed-up silent
            // state can attach to it.
            nm.deleteNotificationChannel("dhikr-durood");
            nm.deleteNotificationChannel("dhikr-istighfar");
            nm.deleteNotificationChannel("dhikr-durood-v2");
            nm.deleteNotificationChannel("dhikr-istighfar-v2");
            nm.deleteNotificationChannel("dhikr-durood-v2-silent");
            nm.deleteNotificationChannel("dhikr-istighfar-v2-silent");
            nm.deleteNotificationChannel("dhikr-durood-v3");
            nm.deleteNotificationChannel("dhikr-istighfar-v3");
            nm.deleteNotificationChannel("dhikr-durood-v3-silent");
            nm.deleteNotificationChannel("dhikr-istighfar-v3-silent");
            // Fix #71: the Astaghfirullah notification arrived with no
            // sound again (root cause unproven) — same repair a fourth
            // time: delete the v4 channels (sound + silent twins) and
            // create v5 with the raw sounds + HIGH importance. A v5
            // channel has never existed on his phone, so no backed-up
            // silent state can attach to it; CHANNEL_VERSION 9 makes
            // the migration delete the v4 pair (and any restored v5)
            // before this creation runs. Names/descriptions unchanged.
            nm.deleteNotificationChannel("dhikr-durood-v4");
            nm.deleteNotificationChannel("dhikr-istighfar-v4");
            nm.deleteNotificationChannel("dhikr-durood-v4-silent");
            nm.deleteNotificationChannel("dhikr-istighfar-v4-silent");
            nm.deleteNotificationChannel("dhikr-durood-v5");
            nm.deleteNotificationChannel("dhikr-istighfar-v5");
            createChannel(nm, ctx, "dhikr-durood-v6", "Durood reminders", "Durood Sharif reminders",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.durood, AudioAttributes.USAGE_ALARM);
            createChannel(nm, ctx, "dhikr-istighfar-v6", "Istighfar reminders", "Astaghfirullah reminders",
                    NotificationManager.IMPORTANCE_HIGH, R.raw.istighfar, AudioAttributes.USAGE_ALARM);
            // Fix #33: silent variants of the dhikr channels — same HIGH
            // importance (the notification still pops up) but rawRes -1,
            // so no sound is set at all. The sound switch works by
            // scheduling into the v5 channel (sound on) or the -silent
            // channel (sound off), because Android never updates an
            // existing channel's sound.
            createChannel(nm, ctx, "dhikr-durood-v6-silent", "Durood reminders (silent)", "Durood Sharif reminders without sound",
                    NotificationManager.IMPORTANCE_HIGH, -1);
            createChannel(nm, ctx, "dhikr-istighfar-v6-silent", "Istighfar reminders (silent)", "Astaghfirullah reminders without sound",
                    NotificationManager.IMPORTANCE_HIGH, -1);
        } catch (Exception ignored) {}
    }

    private static void createChannel(NotificationManager nm, Context ctx,
            String id, String name, String description, int importance, int rawRes) {
        createChannel(nm, ctx, id, name, description, importance, rawRes, AudioAttributes.USAGE_NOTIFICATION);
    }

    private static void createChannel(NotificationManager nm, Context ctx,
            String id, String name, String description, int importance, int rawRes, int usage) {
        NotificationChannel existing = nm.getNotificationChannel(id);
        if (existing != null) {
            // Fix #98: heal muted/stripped sounding channel (ColorOS/backup)
            if (rawRes > 0 && (existing.getImportance() < NotificationManager.IMPORTANCE_HIGH || existing.getSound() == null)) {
                nm.deleteNotificationChannel(id);
            } else return;
        }
        NotificationChannel ch = new NotificationChannel(id, name, importance);
        ch.setDescription(description);
        ch.enableVibration(true);
        try { if (rawRes > 0) ch.setBypassDnd(true); } catch (Exception ignored) {} // Fix #98
        if (rawRes > 0) {
            Uri soundUri = Uri.parse("android.resource://" + ctx.getPackageName() + "/" + rawRes);
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(usage) // Fix #91: azan-v3 = USAGE_ALARM
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            ch.setSound(soundUri, attrs);
        }
        nm.createNotificationChannel(ch);
    }
}
