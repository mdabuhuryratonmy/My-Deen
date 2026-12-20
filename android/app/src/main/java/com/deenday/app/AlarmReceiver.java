package com.deenday.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Locale;
import org.json.JSONObject;

/**
 * Fires when an exact prayer-time alarm goes off: posts the notification
 * on the channel for the alarm type, then re-schedules the same alarm
 * for +24h so daily alarms keep working without opening the app.
 * Never crashes the alarm path.
 *
 * Build #19, Fix #5: spoken pre-azan reminders — an alarm that carries
 * speak=true (the T-5 and T-2 entries before every fard prayer) has
 * its body read aloud with the phone's Bengali text-to-speech voice,
 * in parallel with the notification. The body is the exact Fix #8
 * Bengali text, verbatim. Speaking is best-effort: if TTS is missing
 * or has no Bengali voice, the notification still posts and nothing
 * breaks. Pre-azan entries speak their speakText (same sentence as the
 * body, set explicitly since Fix #43); azan entries speak their
 * speakText announcement. Tahajjud stays a silent notification.
 * Fix #59 (28 Nov 2026): pre-azan entries NO LONGER speak via TTS —
 * the bundled per-waqt clip on the reminder channel IS the
 * announcement (one Helio male voice, offline; the phone's Bengali
 * TTS voice is female, and speaking the same sentence after the clip
 * would play it twice). The gate below is on the alarm type, not the
 * stored speak flag, so even a stale pre-azan alarm from an older
 * build stays silent. Azan entries still speak their announcement.
 *
 * Fix #42 (27 Nov 2026): the azan NO LONGER plays as the notification
 * channel sound. Android plays only one notification sound at a time,
 * so any incoming message/notification cut the azan dead. A sounding
 * azan (type "azan-v2") is now played as real media by
 * AzanPlaybackService (foreground service + MediaPlayer with
 * AUDIOFOCUS_GAIN), and the visual notification posts on the silent
 * channel (azan-v2-silent) so the azan never plays twice.
 * Fix #43 (27 Nov 2026): the visual is ALWAYS silent for a sounding
 * azan — the service is the only sounding azan path, and there is no
 * channel fallback any more (a channel sound is cut dead by the next
 * notification). If the service cannot start, the azan is visual-only.
 * (Superseded by Fix #80 below: that visual-only failure is exactly
 * why the azan did not play; azan-v3 is now the fallback.)
 * Silent azans (type "azan-v2-silent") are unchanged: notification
 * only, no service. Pre-azan reminders (per-waqt types "preazan-fajr"
 * etc., Friday Dhuhr "preazan-jumuah", legacy "preazan-v2") post on
 * their own channel whose sound is that waqt's bundled clip, and
 * never speak via TTS (Fix #59) — apart from the BigTextStyle below,
 * which shows the full Fix #8 sentence instead of truncating it to
 * one line.
 *
 * Fix #63 (29 Nov 2026): sounds play as foreground-service media,
 * NOT as notification-channel sounds — the user said "চাই না তো কোন
 * পারমিশন" (I don't want any permissions), and a channel sound needs
 * the notification permission (off on his phone). The azan already
 * worked this way (Fix #42); the pre-azan voice clips and the dhikr
 * reminders (new types "dhikr-durood" / "dhikr-istighfar", native
 * exact alarms armed by PrayerAlarmPlugin.setDhikrReminders) now use
 * the same service. The visual posts on the silent "prayer-visual"
 * channel whenever the service started the clip, so the sound never
 * plays twice; if the service could NOT start, the visual falls back
 * to the sounding channel, so a phone WITH the permission still hears
 * something. A dhikr alarm re-arms by its interval (not by a day) and
 * never goes through rescheduleNextDay (its id is not in the prayer
 * stored list, so the Fix #39 zombie rule there would cancel it).
 *
 * Fix #65 (7 Dec 2026): a pre-azan / azan alarm delivered LATE must not
 * speak. On Realme/ColorOS the app is frozen when unused, and exact
 * alarms queued while frozen are delivered when the device wakes on
 * unlock — so the user heard "[Waqt] নামাজের সময় হয়েছে, মিসওয়াক ও
 * অজু করে নামাজের প্রস্তুতি নিন" at a time that was NOT prayer time,
 * together with the unlock durood, and a whole day of queued alarms
 * arriving at once repeated the announcement over and over. The
 * scheduled fire time rides in the intent ("at"); a delivery more than
 * the sounding grace late is outside the waqt window, so the clip /
 * TTS is skipped and only the silent visual posts. The alarm still
 * re-arms for tomorrow below, so the next day is unaffected. A legacy
 * alarm with no "at" (0) plays as before.
 *
 * Fix #70: the sounding grace is 2 minutes, not 10. The user reported
 * unlocking the phone and hearing the azan together with the unlock
 * durood: ColorOS held the azan alarm while the phone was locked and
 * released it on unlock, still inside the old 10-minute window, so it
 * sounded. His rule: the azan sounds only at prayer time, and unlock
 * plays the durood only. A delivery more than 2 minutes after its
 * scheduled "at" time is therefore stale — silent visual only, no
 * clip and no TTS (the notification still posts and the alarm still
 * re-arms for tomorrow). Legacy alarms with at=0 keep playing as
 * before.
 *
 * Fix #80 (18 Dec 2026): the azan was not playing. The receiver used
 * to ignore startClipService's result for the azan and always post
 * the visual silently, so a blocked/failed foreground-service start
 * meant no azan sound at all (pre-azan/dhikr already fell back to
 * their sounding channels; the azan did not). Now, when the azan
 * service cannot start and the delivery is not stale, the visual
 * posts on the fresh sounding "azan-v3" channel (R.raw.azan) so the
 * azan still sounds; when the service starts, the visual stays
 * silent exactly as before (never twice). A stale azan still posts
 * nothing and sounds nothing.
 *
 * Fix #73 (17 Dec 2026): a stale prayer-family delivery posts NO
 * notification at all. Fix #70 silenced the sound but still posted
 * the silent visual, so on unlock the user saw a prayer-time
 * notification together with the durood and ordered it OFF:
 * unlock plays ONLY the durood; azan/notification only at actual
 * prayer time. The stale guard now covers every prayer-family type
 * (preazan*, azan-v2, azan-v2-silent, tahajjud, sehri, iftar,
 * forbidden, duha/duha-silent); a stale delivery only re-arms for
 * tomorrow. Dhikr interval reminders are untouched.
 */
public class AlarmReceiver extends BroadcastReceiver {
    /* Fix #70 (was Fix #65's 10-minute STALE_ALARM_WINDOW_MS): a
       pre-azan / azan delivery more than 2 minutes after its scheduled
       time must NOT sound — the azan sounds only at prayer time, and
       unlocking the phone plays the durood only (see the class note).
       A delivery inside the 2-minute grace still sounds, so a slightly
       late exact alarm at prayer time is not lost. */
    private static final long AZAN_SOUNDING_GRACE_MS = 2 * 60 * 1000L;

    /** True when an alarm fired more than AZAN_SOUNDING_GRACE_MS after
        its scheduled time. A missing "at" (legacy alarm, 0) is never
        stale. */
    private static boolean isStaleDelivery(long scheduledAtMs) {
        // Fix #76: a prayer-family alarm with NO scheduled time is a
        // legacy/orphan alarm — ColorOS can deliver it at any random
        // moment, and it must never sound the azan then. Treat as stale.
        if (scheduledAtMs <= 0) return true;
        return System.currentTimeMillis() - scheduledAtMs > AZAN_SOUNDING_GRACE_MS;
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        try {
            AlarmScheduler.ensureChannels(context);
            int id = intent.getIntExtra("id", 0);
            /* Fix #82 (Boss): pre-azan came TWICE. Legacy T-2 ids
               (31-35) are dropped outright (and never re-armed, so an
               already-armed T-2 dies here), and any duplicate delivery
               of the same id+scheduled-time within 90 seconds is
               ignored — one notification, once. */
            if (id >= 31 && id <= 35) return;
            long schedAt = intent.getLongExtra("at", 0);
            if (schedAt > 0) {
                android.content.SharedPreferences dp =
                    context.getSharedPreferences("mydeen", Context.MODE_PRIVATE);
                String dkey = "alarm_fired_" + id + "_" + schedAt;
                long last = dp.getLong(dkey, 0);
                long nowMs = System.currentTimeMillis();
                if (last > 0 && nowMs - last < 90_000L) return;
                dp.edit().putLong(dkey, nowMs).apply();
            }
            String type = intent.getStringExtra("type");
            if ("watchdog".equals(type)) { AlarmScheduler.healAll(context); return; } // Fix #116
            if (type == null || type.isEmpty()) type = "prayer-visual"; // Fix #76: unknown alarm never defaults to azan
            // Fix #24: stale stored alarms from the old build carry
            // type "azan" — post them on the new channel too.
            if (type.equals("azan")) type = "azan-v2";
            // Fix #65: a pre-azan / azan alarm delivered LATE must not
            // speak (see the class note) — the scheduled fire time rides
            // in the intent ("at").
            // Fix #73: every prayer-family type, not only preazan/azan.
            boolean stale = (type.startsWith("preazan") || type.startsWith("azan-v2")
                    || "tahajjud".equals(type) || "sehri".equals(type)
                    || "iftar".equals(type) || "forbidden".equals(type)
                    || type.startsWith("duha"))
                    && isStaleDelivery(intent.getLongExtra("at", 0));
            String title = intent.getStringExtra("title");
            String body = intent.getStringExtra("body");
            // Fix #42: a sounding azan plays as real media, not as the
            // channel sound — start the playback service and post the
            // visual notification silently (no double azan).
            // Fix #43: the visual is silent for a sounding azan whenever
            // the service started (no double azan). Fix #80: if the
            // service could NOT start and the delivery is not stale,
            // the visual falls back to the sounding azan-v3 channel so
            // the azan still sounds — the old always-silent visual
            // (result ignored) is why a blocked service start meant
            // no azan at all.
            // Fix #63: pre-azan + dhikr sounds use the same service
            // (no permission needed) — see the class note. The visual
            // is silent whenever the service started the clip.
            String visualChannel = type;
            boolean diagFgsOk = false; // Fix #97 diagnostic
            if ("azan-v2".equals(type)) {
                // Fix #65: a stale azan never rings (see the class note).
                boolean fgsOk = false;
                if (!stale) fgsOk = startClipService(context, id, title, body, "azan");
                diagFgsOk = fgsOk;
                // Fix #97: if the foreground service cannot start, play
                // the azan DIRECTLY from this receiver before relying
                // on the azan-v3 channel — a channel sound needs the
                // notification permission, which is OFF on Boss's phone
                // by his own order, so the channel fallback alone was
                // silent there. Direct play started = visual stays
                // silent (never twice); direct play failed = azan-v3.
                boolean directOk = (!stale && !fgsOk) && playFallbackClip(context, "azan", true);
                visualChannel = (!stale && !fgsOk && !directOk) ? "azan-v3" : "azan-v2-silent";
            } else if (type.startsWith("preazan")) {
                boolean fgsOk = false;
                // Fix #65: a stale pre-azan never speaks — and it must not
                // fall back to the sounding channel either, or the guard
                // would be defeated; the visual posts silently.
                String clip97 = clipForPreazan(type, intent.getStringExtra("prayerId"));
                if (!stale) fgsOk = startClipService(context, id, title, body, clip97);
                diagFgsOk = fgsOk;
                boolean directOk = (!stale && !fgsOk) && playFallbackClip(context, clip97, true); // Fix #97
                visualChannel = (fgsOk || directOk) ? "prayer-visual" : (stale ? "prayer-visual" : type);
            } else if (type.startsWith("dhikr-")) {
                boolean soundOn = intent.getBooleanExtra("soundOn", true);
                boolean fgsOk = false;
                String clip97 = "dhikr-istighfar".equals(type) ? "istighfar" : "durood";
                if (soundOn) fgsOk = startClipService(context, id, title, body, clip97);
                diagFgsOk = fgsOk;
                boolean directOk = (soundOn && !fgsOk) && playFallbackClip(context, clip97, true); // Fix #98 dhikr alarm stream
                visualChannel = (fgsOk || directOk) ? "prayer-visual"
                        : (soundOn ? ("dhikr-istighfar".equals(type) ? "dhikr-istighfar-v6" : "dhikr-durood-v6") : "prayer-visual");
            }
            // Fix #97 diagnostic: record every fire so the next
            // "azan did not sound" is provable (never fired vs fired
            // stale vs FGS refused) via PrayerAlarm.getStatus.
            try {
                context.getSharedPreferences("mydeen", Context.MODE_PRIVATE).edit()
                        .putLong("last_fire_at", System.currentTimeMillis())
                        .putLong("last_fire_sched_at", schedAt)
                        .putString("last_fire_type", type)
                        .putBoolean("last_fire_stale", stale)
                        .putBoolean("last_fire_fgs_ok", diagFgsOk)
                        .apply();
            } catch (Exception ignored) {}
            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, visualChannel)
                    // Fix #14: was android.R.drawable.ic_dialog_info (the
                    // generic "i" in the screenshot). Small icon is the
                    // white "ماي دين" silhouette (status bar + shade);
                    // large icon is the full gold logo on emerald.
                    .setSmallIcon(R.drawable.ic_notification)
                    .setContentTitle(title != null ? title : "My Deen")
                    .setContentText(body != null ? body : "")
                    // Fix #42: show the full text (the pre-azan Fix #8
                    // sentence, the azan announcement) instead of one
                    // truncated line, so the waqt name is always visible.
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(body != null ? body : ""))
                    .setAutoCancel(true)
                    .setPriority(NotificationCompat.PRIORITY_HIGH);
            Bitmap largeIcon = BitmapFactory.decodeResource(
                    context.getResources(), R.drawable.ic_notification_large);
            if (largeIcon != null) builder.setLargeIcon(largeIcon);
            // Fix #73: a stale delivery posts NO notification at all
            // (unlock = durood only); it only re-arms below.
            if (!stale) NotificationManagerCompat.from(context).notify(id, builder.build());
            // Build #19, Fix #5: speak the azan announcement aloud. The
            // notification above already posted; speaking runs on its
            // own thread with goAsync so the broadcast stays alive
            // while TTS finishes (or the 25 s safety net fires).
            // Fix #40: an azan entry carries speakText (the announcement
            // "[Waqt] নামাজের সময় হয়েছে, মিসওয়াক ও অজু করে নামাজের
            // প্রস্তুতি নিন"); pre-azan entries carry speakText too
            // (Fix #43 — the same Fix #8 sentence as their body) but
            // never speak it any more (Fix #59 gate below).
            // Silent entries never carry speak=true.
            String speakText = intent.getStringExtra("speakText");
            String toSpeak = (speakText != null && !speakText.isEmpty()) ? speakText : body;
            // Fix #43: a sounding azan speaks ONLY its speakText (the
            // waqt-name announcement). The azan entry's body ("মিসওয়াক
            // ও অজু করে নামাজের জন্য প্রস্তুত হোন") has no waqt name —
            // speaking it would announce the prayer without naming it.
            // A stale alarm with an empty speakText stays silent instead.
            if ("azan-v2".equals(type) && (speakText == null || speakText.isEmpty())) toSpeak = null;
            // Fix #59: pre-azan reminders NEVER speak via the phone's
            // TTS any more — the bundled per-waqt clip on the reminder
            // channel IS the announcement (one male voice, offline).
            // The phone's Bengali TTS voice is female, and speaking
            // the same sentence after the clip would play it twice.
            // The gate is on the type, not the stored speak flag, so
            // even a stale pre-azan alarm from an older build stays
            // silent here; the JS re-sync replaces it on next app open.
            if (type.startsWith("preazan")) toSpeak = null;
            // Fix #65: a stale delivery never speaks (see the class note).
            if (stale) toSpeak = null;
            if (intent.getBooleanExtra("speak", false) && toSpeak != null && !toSpeak.isEmpty()) {
                final String text = toSpeak;
                final Context appCtx = context.getApplicationContext();
                final BroadcastReceiver.PendingResult result = goAsync();
                new Thread(() -> {
                    try { speakViaTts(appCtx, text); } catch (Exception ignored) {}
                    try { result.finish(); } catch (Exception ignored) {}
                }).start();
            }
            // Daily alarm → same time tomorrow (based on the original
            // fire time, so a late delivery cannot drift the schedule).
            JSONObject alarm = new JSONObject();
            alarm.put("id", id);
            alarm.put("type", type);
            alarm.put("title", title);
            alarm.put("body", body);
            alarm.put("sound", intent.getStringExtra("sound"));
            alarm.put("prayerId", intent.getStringExtra("prayerId"));
            alarm.put("speak", intent.getBooleanExtra("speak", false));
            String st = intent.getStringExtra("speakText");
            if (st != null) alarm.put("speakText", st);
            // Fix #63: dhikr re-arm fields (carried through the
            // PendingIntent by AlarmScheduler.pendingIntent).
            alarm.put("min", intent.getIntExtra("min", 0));
            alarm.put("soundOn", intent.getBooleanExtra("soundOn", true));
            alarm.put("clock", intent.getBooleanExtra("clock", false)); // Fix #91
            alarm.put("baseKey", intent.getStringExtra("baseKey") == null ? "" : intent.getStringExtra("baseKey")); // Fix #116
            alarm.put("deltaMin", intent.getIntExtra("deltaMin", 0));
            long at = intent.getLongExtra("at", 0);
            if (at > 0) {
                alarm.put("at", at);
                // Fix #63: a dhikr alarm re-arms by its interval, NOT
                // by a day — and never through rescheduleNextDay (a
                // dhikr id is not in the prayer stored list, so the
                // Fix #39 zombie rule there would cancel it).
                AlarmScheduler.armWatchdog(context); UnlockKeepAliveService.start(context); // Fix #116 heal on every fire
                if (type.startsWith("dhikr-")) AlarmScheduler.rearmDhikrAfterFire(context, alarm);
                else AlarmScheduler.rescheduleNextDay(context, alarm);
            }
        } catch (Exception ignored) {
            // Never crash the alarm path.
        }
    }

    /** Speak one Bengali text with the phone's text-to-speech voice.
        Blocks the calling (background) thread until the utterance
        finishes or 25 s pass, then shuts TTS down. Returns silently
        when TTS is unavailable or has no Bengali voice — the
        notification was already posted, so nothing is lost. */
    /**
     * Fix #42: start the azan media-playback service for a sounding
     * azan. Fix #63: generalised to ANY bundled clip (azan, a per-waqt
     * reminder clip, durood or istighfar) — the service is the only
     * sounding path for all of them now (no permission needed). Same
     * call as the azan's: startForegroundService from the exact-alarm
     * receiver, covered by the Android exemption for an exact alarm
     * that just fired. Returns true when the service was started;
     * false when it could not be (the caller then falls back to the
     * sounding channel, so a phone WITH the permission still hears
     * something).
     */
    private static boolean startClipService(Context context, int id, String title, String body, String clip) {
        try {
            Intent i = new Intent(context, AzanPlaybackService.class);
            i.putExtra("id", id);
            i.putExtra("title", title);
            i.putExtra("body", body);
            i.putExtra("clip", clip);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(i);
            } else {
                context.startService(i);
            }
            return true;
        } catch (Exception ignored) {
            return false;
        }
    }

    /* Fix #97: direct-play fallback when the foreground service
       cannot start (ColorOS background-FGS refusal). Plays the clip
       from this receiver process with a wake lock; the broadcast
       itself finishes normally (holding goAsync for a 3.5-minute
       azan would ANR), so this is best-effort — but unlike the
       sounding-channel fallback it needs NO notification
       permission, which is off on Boss's phone. Returns true only
       when playback actually started. */
    private static android.media.MediaPlayer fallbackPlayer;
    private static android.os.PowerManager.WakeLock fallbackWakeLock;
    private static synchronized boolean playFallbackClip(Context context, String clip, boolean alarmUsage) {
        try {
            int resId;
            switch (clip == null ? "" : clip) {
                case "azan": resId = R.raw.azan; break;
                case "reminder_fajr": resId = R.raw.reminder_fajr; break;
                case "reminder_dhuhr": resId = R.raw.reminder_dhuhr; break;
                case "reminder_asr": resId = R.raw.reminder_asr; break;
                case "reminder_maghrib": resId = R.raw.reminder_maghrib; break;
                case "reminder_isha": resId = R.raw.reminder_isha; break;
                case "reminder_jumuah": resId = R.raw.reminder_jumuah; break;
                case "durood": resId = R.raw.durood; break;
                case "istighfar": resId = R.raw.istighfar; break;
                default: resId = R.raw.reminder; break;
            }
            if (alarmUsage) ensureAlarmVolume(context);
            try {
                android.os.PowerManager pm = (android.os.PowerManager) context.getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    if (fallbackWakeLock != null && fallbackWakeLock.isHeld()) fallbackWakeLock.release();
                    fallbackWakeLock = pm.newWakeLock(android.os.PowerManager.PARTIAL_WAKE_LOCK, "MyDeen:azan-fallback");
                    fallbackWakeLock.setReferenceCounted(false);
                    fallbackWakeLock.acquire(600000L);
                }
            } catch (Exception ignored) {}
            if (fallbackPlayer != null) { try { fallbackPlayer.release(); } catch (Exception ignored) {} fallbackPlayer = null; }
            android.media.MediaPlayer mp = new android.media.MediaPlayer();
            mp.setAudioAttributes(new android.media.AudioAttributes.Builder()
                    .setUsage(alarmUsage ? android.media.AudioAttributes.USAGE_ALARM
                                         : android.media.AudioAttributes.USAGE_MEDIA)
                    .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            mp.setDataSource(context, android.net.Uri.parse("android.resource://" + context.getPackageName() + "/" + resId));
            mp.setVolume(1.0f, 1.0f);
            mp.setOnCompletionListener(m -> releaseFallback());
            mp.setOnErrorListener((m, what, extra) -> { releaseFallback(); return true; });
            mp.prepare();
            mp.start();
            fallbackPlayer = mp;
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static synchronized void releaseFallback() {
        try { if (fallbackPlayer != null) fallbackPlayer.release(); } catch (Exception ignored) {}
        fallbackPlayer = null;
        try { if (fallbackWakeLock != null && fallbackWakeLock.isHeld()) fallbackWakeLock.release(); } catch (Exception ignored) {}
    }

    /** Fix #97: an azan on the alarm stream is silent when the alarm
        volume is 0 — raise it to half (and leave it there, like a
        clock alarm the user set) so the azan is actually heard. */
    static void ensureAlarmVolume(Context context) {
        try {
            android.media.AudioManager am =
                    (android.media.AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
            if (am != null && am.getStreamVolume(android.media.AudioManager.STREAM_ALARM) < Math.max(1, am.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM) / 2)) {
                int max = am.getStreamMaxVolume(android.media.AudioManager.STREAM_ALARM);
                am.setStreamVolume(android.media.AudioManager.STREAM_ALARM,
                        Math.max(1, max / 2), 0);
            }
        } catch (Exception ignored) {}
    }

    /** The bundled clip for a pre-azan alarm type ("preazan-fajr" →
        "reminder_fajr", ...). A legacy "preazan-v2" alarm has no waqt
        in its type, so its prayerId decides; Dhuhr on a Friday is the
        Jumu'ah clip. */
    private static String clipForPreazan(String type, String prayerId) {
        String waqt = null;
        if (type != null && type.startsWith("preazan-") && !"preazan-v2".equals(type)) {
            waqt = type.substring("preazan-".length());
        } else if (prayerId != null && !prayerId.isEmpty()) {
            waqt = prayerId.toLowerCase(Locale.US);
        }
        if ("dhuhr".equals(waqt)) {
            try {
                if (java.util.Calendar.getInstance().get(java.util.Calendar.DAY_OF_WEEK) == java.util.Calendar.FRIDAY) return "reminder_jumuah";
            } catch (Exception ignored) {}
            return "reminder_dhuhr";
        }
        if ("fajr".equals(waqt)) return "reminder_fajr";
        if ("asr".equals(waqt)) return "reminder_asr";
        if ("maghrib".equals(waqt)) return "reminder_maghrib";
        if ("isha".equals(waqt)) return "reminder_isha";
        if ("jumuah".equals(waqt)) return "reminder_jumuah";
        return "reminder";
    }

    private void speakViaTts(Context context, String text) {
        final Object lock = new Object();
        final boolean[] done = { false };
        final TextToSpeech[] holder = new TextToSpeech[1];
        try {
            holder[0] = new TextToSpeech(context, status -> {
                if (status != TextToSpeech.SUCCESS) {
                    synchronized (lock) { done[0] = true; lock.notifyAll(); }
                    return;
                }
                TextToSpeech tts = holder[0];
                int lang = tts.setLanguage(new Locale("bn"));
                if (lang == TextToSpeech.LANG_MISSING_DATA || lang == TextToSpeech.LANG_NOT_SUPPORTED) {
                    synchronized (lock) { done[0] = true; lock.notifyAll(); }
                    return;
                }
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) {}
                    @Override public void onDone(String id) {
                        synchronized (lock) { done[0] = true; lock.notifyAll(); }
                    }
                    @Override public void onError(String id) {
                        synchronized (lock) { done[0] = true; lock.notifyAll(); }
                    }
                });
                // Fix #97: announcement on the ALARM stream (like the
                // azan clip) — the TTS default follows media volume,
                // so media-at-0 silenced the spoken waqt name.
                try {
                    tts.setAudioAttributes(new android.media.AudioAttributes.Builder()
                            .setUsage(android.media.AudioAttributes.USAGE_ALARM)
                            .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build());
                } catch (Exception ignored) {}
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, new Bundle(), "preazan");
            });
            synchronized (lock) {
                long deadline = System.currentTimeMillis() + 25000;
                while (!done[0]) {
                    long left = deadline - System.currentTimeMillis();
                    if (left <= 0) break;
                    lock.wait(left);
                }
            }
        } catch (Exception ignored) {
            // TTS unavailable — notification already posted.
        } finally {
            try { if (holder[0] != null) holder[0].shutdown(); } catch (Exception ignored) {}
        }
    }
}
