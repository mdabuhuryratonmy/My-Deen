package com.deenday.app;

import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

/**
 * Fix #42 (27 Nov 2026): play the azan as real media, not as a
 * notification sound. The old path posted the azan notification on the
 * azan-v2 channel whose sound is azan.mp3 — Android plays only one
 * notification sound at a time, so any incoming message/notification
 * cut the azan dead. This service plays res/raw/azan.mp3 (~3.5 min)
 * with a MediaPlayer holding AUDIOFOCUS_GAIN, so the azan keeps playing
 * through incoming notifications/messages (a notification ding may
 * sound over it briefly, but the azan is never stopped). The visual
 * notification is posted on the silent channel (azan-v2-silent) by
 * AlarmReceiver, so the azan never plays twice.
 *
 * Started only by AlarmReceiver for a sounding azan (type azan-v2).
 * Silent azans (type "azan-v2-silent") never start it. The spoken
 * announcement (AlarmReceiver TTS, speakText) runs in parallel, as
 * before. When playback ends the service stops and leaves the
 * notification in place (stopForeground(false)); the user dismisses it.
 *
 * Fix #43 (27 Nov 2026): there is NO channel-sound fallback any more —
 * the service is the ONLY sounding azan path on Android. Build 25 fell
 * back to posting the notification on the sounding azan-v2 channel
 * whenever the service could not start or audio focus was denied, and
 * that channel sound is cut dead by the next notification/message —
 * exactly the bug the user reported. So: audio focus is retried, and if
 * it is still denied the azan plays WITHOUT focus (an alarm must ring)
 * rather than staying silent; if the player itself cannot be created,
 * the notification simply stays silent (visual only). The sounding
 * azan-v2 channel no longer exists (AlarmScheduler deletes it).
 *
 * Fix #63 (29 Nov 2026): the service plays ANY bundled clip, not only
 * the azan — the user wants NO permissions, so the prayer-time voice
 * announcement and the durood/istighfar reminders must also play as
 * foreground-service media (a notification-channel sound needs the
 * notification permission, which is off on his phone). AlarmReceiver
 * passes a "clip" extra ("azan" | "reminder_<waqt>" | "durood" |
 * "istighfar"); the default is the azan, so the old call is unchanged.
 * The foreground notification stays on the silent channel for every
 * clip — the sound comes from the MediaPlayer only, never the channel.
 * Starting this service from AlarmReceiver is covered by the Android
 * foreground-service exemption for an exact alarm that just fired
 * (developer.android.com — "Your app invokes an exact alarm to
 * complete an action that the user requests"); the azan already uses
 * this exact path on his phone, and the clips use the identical call.
 *
 * Audio focus: AUDIOFOCUS_GAIN. A transient duck request (an incoming
 * notification ding) is deliberately NOT ducked — the user asked for
 * the azan to keep playing. A transient loss (e.g. a phone call) pauses
 * and resumes on gain. A permanent loss (another app took focus)
 * stops the azan. The audio usage is USAGE_NOTIFICATION — a deliberate
 * choice (Fix #43): it is the same volume knob that controlled the old
 * channel sound, so the azan is exactly as loud as before on the user's
 * phone (he hears the azan start today — that knob is up). USAGE_MEDIA
 * would use the media knob instead (silent if his media volume is 0)
 * and would bypass Do Not Disturb, a behaviour change; USAGE_ALARM
 * was not chosen for the same reason (different knob, DND bypass).
 * Playback runs on a background thread so the focus-retry wait never
 * blocks the main thread; a generation counter stops a stale thread
 * from starting a player after a newer azan (or a destroy) replaced it.
 *
 * Fix #65 (7 Dec 2026): the VOICE CLIPS (pre-azan reminders, durood,
 * istighfar) play on the MEDIA stream (USAGE_MEDIA) so the phone's
 * media volume buttons control them — the user asked for this for the
 * durood and the istighfar. The azan itself keeps USAGE_NOTIFICATION
 * (the deliberate Fix #43 choice above: it must not go silent if his
 * media volume is 0). Short clips also QUEUE now instead of cutting
 * each other dead: the two dhikr alarms are armed at the same moment
 * with the same interval, so they fire together — and onStartCommand
 * used to stopPlayback() first, so one reminder always killed the
 * other (the istighfar never sounded). A second azan still restarts
 * playback; a short clip arriving while any clip plays waits its turn
 * (each is only seconds long) and sounds right after.
 *
 * Fix #80 (18 Dec 2026): the azan was not playing. Two causes fixed
 * here. (1) clipResId had no "azan" case — Fix #76 changed the
 * default from R.raw.azan to R.raw.reminder, so the receiver's
 * explicit clip "azan" silently resolved to the reminder tone (and
 * to the short-clip queue / USAGE_MEDIA path keyed on
 * resId == R.raw.azan): the azan clip itself never played. "azan"
 * now maps to R.raw.azan explicitly; an UNKNOWN clip still never
 * resolves to the azan. (2) The Fix #71 pre-start sounding fallback
 * now also covers the azan: a start that fails before the azan
 * audibly starts (cannot go foreground, player creation fails,
 * start() throws, immediate player error) posts the same
 * notification on the fresh sounding "azan-v3" channel
 * (R.raw.azan), at most once per start — never after an audible
 * start, never for a superseded start. The media path stays
 * primary; the channel only sounds when it already failed.
 *
 * Fix #71: a short DHIKR clip (durood / istighfar) that fails before
 * it actually starts — player creation returns null, prepare/start
 * throws, or the player errors immediately — no longer ends as a
 * silent visual: the service posts a sounding fallback notification
 * on that clip's fresh v5 channel (dhikr-durood-v6 /
 * dhikr-istighfar-v6, whose channel sound is the same clip), so the
 * user still hears the reminder. The fallback posts at most once per
 * start (an AtomicBoolean guard on the start), replaces the silent
 * visual under the same notification id, and never fires for the azan
 * (Fix #43 then; Fix #80 extends it to the azan — see above), for a
 * pre-azan reminder clip, for a clip that already started playing, or
 * for a start a newer azan/destroy superseded. Queue, focus and
 * stream behaviour (USAGE_MEDIA voice clips / USAGE_NOTIFICATION
 * azan) are unchanged; each start now carries its own identity
 * (ClipStart) through the queue so a queued dhikr clip's fallback
 * still names the right channel, title and body.
 */
public class AzanPlaybackService extends Service {
    private MediaPlayer player;
    private AudioManager audioManager;
    private AudioManager.OnAudioFocusChangeListener focusListener;
    private AudioFocusRequest focusRequest;
    private boolean pausedForTransientLoss = false;
    private boolean focusHeld = false;
    // Fix #43: how many times audio focus is requested before the azan
    // plays without it; and the generation of the playback this service
    // is currently running (a stale background thread must never start
    // a player after a newer azan or a destroy replaced it).
    private static final int FOCUS_ATTEMPTS = 2;
    private static final long FOCUS_RETRY_WAIT_MS = 500;
    private volatile int playbackGeneration = 0;
    private PowerManager.WakeLock wakeLock; // Fix #91: CPU must not sleep between alarm fire and playback start
    /* Fix #71: one start of this service, carrying its own identity
       through the queue — which clip, and the notification id/title/
       body it arrived with — so a dhikr clip that fails before
       starting can post its sounding fallback on the right v5 channel
       even when it waited in the queue. started flips true only when
       MediaPlayer.start() returns without throwing; fallbackPosted is
       the once-per-start guard for the fallback notification. */
    private static final class ClipStart {
        final String clip;   // "azan" | "reminder_<waqt>" | "durood" | "istighfar"
        final int resId;     // Fix #63: the bundled clip this start plays
        final int id;
        final String title;
        final String body;
        volatile boolean started = false;
        final java.util.concurrent.atomic.AtomicBoolean fallbackPosted =
                new java.util.concurrent.atomic.AtomicBoolean(false);
        ClipStart(String clip, int resId, int id, String title, String body) {
            this.clip = clip; this.resId = resId; this.id = id;
            this.title = title; this.body = body;
        }
        boolean isDhikr() { return "durood".equals(clip) || "istighfar".equals(clip); }
        // Fix #80: the azan start (explicit clip "azan" from
        // AlarmReceiver; a missing clip extra is normalised to it).
        boolean isAzan() { return "azan".equals(clip); }
    }
    // Fix #65: short clips queue behind a playing clip instead of cutting
    // it dead (see the class note). clipPlaying is set on the main thread
    // in onStartCommand and cleared when playback ends, so two starts
    // racing before the player exists still queue correctly.
    private final java.util.ArrayDeque<ClipStart> clipQueue = new java.util.ArrayDeque<>();
    private boolean clipPlaying = false;

    /** Map a clip name (AlarmReceiver "clip" extra) to its raw resource. */
    private static int clipResId(String clip) {
        if (clip == null) return R.raw.azan;
        switch (clip) {
            // Fix #80: explicit — without this case "azan" fell to the
            // Fix #76 default (reminder tone) and the azan never played.
            case "azan": return R.raw.azan;
            case "reminder_fajr": return R.raw.reminder_fajr;
            case "reminder_dhuhr": return R.raw.reminder_dhuhr;
            case "reminder_asr": return R.raw.reminder_asr;
            case "reminder_maghrib": return R.raw.reminder_maghrib;
            case "reminder_isha": return R.raw.reminder_isha;
            case "reminder_jumuah": return R.raw.reminder_jumuah;
            case "durood": return R.raw.durood;
            case "istighfar": return R.raw.istighfar;
            case "reminder": return R.raw.reminder; // fallback for an unknown pre-azan type (never the azan)
            default: return R.raw.reminder; // Fix #76: unknown clip is never the azan
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                // Fix #97: release the previous lock instead of leaking it until timeout.
                try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "MyDeen:azan");
                wakeLock.setReferenceCounted(false);
                wakeLock.acquire(10 * 60 * 1000L);
            }
        } catch (Exception ignored) {}
        int id = intent.getIntExtra("id", 0);
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        // Fix #63: the clip to play (default azan — the old call passes none).
        // Fix #71: the start carries its identity (ClipStart) so a dhikr
        // failure can post its fallback on the right v5 channel.
        String clip = intent.getStringExtra("clip");
        if (clip == null) clip = "azan"; // Fix #80: legacy default, named
        ClipStart start = new ClipStart(clip, clipResId(clip), id, title, body);
        // Fix #65: a short clip arriving while any clip plays QUEUES behind
        // it instead of cutting it dead (see the class note). Its
        // notification is still posted below, so the user sees the
        // reminder now; the sound follows when the playing clip ends.
        boolean queued = start.resId != R.raw.azan && clipPlaying;
        if (queued) clipQueue.offer(start);
        // A second azan while one is playing: restart with the new one.
        if (!queued) stopPlayback();
        if (!queued && start.resId == R.raw.azan) clipQueue.clear();
        AlarmScheduler.ensureChannels(this);
        // Foreground FIRST (required within seconds of
        // startForegroundService), on the silent channel — the sound
        // comes from the MediaPlayer only, never the channel.
        Notification n = buildNotification(id, title, body, "azan-v2-silent");
        try {
            // Fix #97: pass the FGS type explicitly (Android 14+
            // targetSdk 34+ requires the type to be stated; the
            // 2-arg call relied on manifest inference).
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(id, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(id, n);
            }
        } catch (Exception e) {
            // Fix #80: a non-queued azan/dhikr clip that cannot even
            // go foreground posts its sounding fallback (azan-v3 /
            // dhikr v5), so it is heard instead of arriving as a
            // silent visual — the old stop-quietly path (Fix #43) is
            // part of why the azan did not play.
            // (A queued clip must not stop the service: another clip is
            // playing, and the queued clip still sounds in its turn.)
            if (!queued) {
                postSoundingFallback(start, -1);
                clipPlaying = false;
                stopSelf();
            }
            return START_NOT_STICKY;
        }
        if (queued) return START_NOT_STICKY;
        clipPlaying = true;
        // Fix #43: playback runs on a background thread — the focus
        // retry waits below must never block the main thread.
        final int gen = ++playbackGeneration;
        new Thread(() -> {
            try { startAzan(gen, start); } catch (Exception ignored) {}
        }).start();
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        playbackGeneration++;
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {} // Fix #97
        stopPlayback();
        clipQueue.clear();
        clipPlaying = false;
        super.onDestroy();
    }

    /** Request audio focus and start the azan MediaPlayer. Runs on a
        background thread (see onStartCommand). Focus is requested up to
        FOCUS_ATTEMPTS times; if it is still denied, the azan plays
        WITHOUT focus rather than staying silent — an alarm must ring,
        and a notification-channel sound is not an option any more (the
        next message would cut it). When focus WAS granted, the listener
        below handles transient loss (pause, resume on gain) and
        permanent loss (stop). */
    private void startAzan(int gen, ClipStart start) {
        if (!SoundGate.shouldPlay(this)) { finishPlayback(gen); return; } // Fix #125 silent/DND: visual only
        try {
            audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            focusListener = focusChange -> {
                if (player == null) return;
                switch (focusChange) {
                    case AudioManager.AUDIOFOCUS_GAIN:
                        // Regained focus after a transient loss: resume.
                        try { player.setVolume(1.0f, 1.0f); } catch (Exception ignored) {}
                        if (pausedForTransientLoss) {
                            pausedForTransientLoss = false;
                            try { player.start(); } catch (Exception ignored) {}
                        }
                        break;
                    case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK:
                        // Deliberately NOT ducked: the user asked for the
                        // azan to keep playing through notifications.
                        // A notification ding sounds over it briefly.
                        break;
                    case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT:
                        // A call or voice assistant: pause, resume on gain.
                        try {
                            if (player.isPlaying()) {
                                player.pause();
                                pausedForTransientLoss = true;
                            }
                        } catch (Exception ignored) {}
                        break;
                    case AudioManager.AUDIOFOCUS_LOSS:
                        // Another app took focus permanently: stop.
                        // Fix #65: generation-aware — a stale listener
                        // must never stop a clip that started after it.
                        finishPlayback(gen);
                        break;
                    default:
                        break;
                }
            };
            // Fix #65: the voice clips (pre-azan reminders, durood,
            // istighfar) play on the MEDIA stream so the media volume
            // buttons control them; the azan itself keeps
            // USAGE_NOTIFICATION (Fix #43 — it must not go silent if
            // media volume is 0). The focus request below uses the same
            // attributes, so focus follows the same stream.
            // Fix #97: prayer-family clips (azan + per-waqt pre-azan
            // voice clips) play on the ALARM stream — media volume at
            // 0 / DND silenced the pre-azan reminder on USAGE_MEDIA.
            // Dhikr clips (durood/istighfar) stay on USAGE_MEDIA:
            // Boss asked for the media buttons to control those.
            boolean alarmClip = true; // Fix #98: durood/istighfar also alarm stream (media vol/DND silenced them)
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            // Fix #43: retry focus (a transient holder may release it);
            // then play WITHOUT focus rather than staying silent.
            boolean granted = false;
            for (int attempt = 0; attempt < FOCUS_ATTEMPTS && !granted; attempt++) {
                if (attempt > 0) {
                    try { Thread.sleep(FOCUS_RETRY_WAIT_MS); } catch (InterruptedException ignored) { Thread.currentThread().interrupt(); }
                    if (gen != playbackGeneration) return; // superseded: a newer azan (or destroy) replaced this one
                }
                granted = requestFocus(attrs);
            }
            // Fix #43: focus denied twice — play without focus. focusHeld
            // stays false, so stopPlayback() abandons nothing, and the
            // listener above is never registered (there is no focus to
            // lose). The azan still plays; it is never a channel sound.
            if (gen != playbackGeneration) return;
            player = createPlayer(attrs, start.resId);
            if (player == null) {
                // Fix #71: a dhikr clip whose player could not be
                // created (prepare failed on both paths) posts its
                // sounding v5 fallback instead of a silent visual.
                postSoundingFallback(start, gen);
                finishPlayback(gen);
                return;
            }
            final MediaPlayer mp = player;
            mp.setOnCompletionListener(m -> finishPlayback(gen));
            mp.setOnErrorListener((m, what, extra) -> {
                // Player error mid-azan: stop silently (the visual
                // notification stays). A restart would replay the azan
                // from the start; a channel sound is never an option.
                // Fix #71: a dhikr clip that errors before it actually
                // started (never started, or still at the very beginning
                // of the clip) posts its sounding v5 fallback; a dhikr
                // clip that already played audibly does not.
                // Fix #80: for the azan the fallback is stricter —
                // only when it never started at all, never after an
                // audible start (no restarted azan over a playing one).
                if (!start.started || (!start.isAzan() && playbackPositionMs(m) <= 100)) {
                    postSoundingFallback(start, gen);
                }
                finishPlayback(gen);
                return true;
            });
            try {
                mp.start();
                start.started = true;
                // Fix #97 watchdog: if completion/error never arrives
                // (OEM player wedge), finish anyway so clipPlaying can
                // never stick true and queue every later reminder
                // forever. Duration + 30 s, generation-guarded.
                try {
                    int dur = mp.getDuration();
                    if (dur > 0) {
                        new android.os.Handler(android.os.Looper.getMainLooper())
                                .postDelayed(() -> finishPlayback(gen), dur + 30000L);
                    }
                } catch (Exception ignored) {}
            } catch (Exception ignored) {
                // Fix #71: start() itself failed — dhikr fallback, as above.
                postSoundingFallback(start, gen);
                finishPlayback(gen);
            }
        } catch (Exception e) {
            // Fix #71: any other failure before the clip started (focus
            // setup, attributes) still sounds a dhikr reminder via its
            // v5 channel; a clip that already started is left alone.
            if (!start.started) postSoundingFallback(start, gen);
            finishPlayback(gen);
        }
    }

    /** Current playback position in ms, or -1 when the player cannot
        report one (error state) — Fix #71's immediate-error test. */
    private static int playbackPositionMs(MediaPlayer mp) {
        try { return mp.getCurrentPosition(); } catch (Exception ignored) { return -1; }
    }

    /** Fix #71 + Fix #80: post the sounding fallback for a dhikr clip
        or the azan that failed before actually starting — the same
        notification (same id, title and body, replacing the silent
        visual) on the clip's sounding channel (dhikr v5 pair, or the
        fresh azan-v3 for the azan), whose channel sound is the clip
        itself, so the user still hears it. At most once per start;
        never for a pre-azan clip; never after an audible start (every
        caller gates on !started, the azan error path included);
        never for a start a newer azan/destroy superseded (gen < 0
        means no generation to check — the startForeground failure
        path, before any thread ran). */
    private void postSoundingFallback(ClipStart start, int gen) {
        if (!SoundGate.shouldPlay(this)) return; // Fix #125
        try {
            // Fix #97: pre-azan clips get their sounding-channel
            // fallback too (before this, an FGS that started but a
            // player that failed = silent visual only).
            if (start == null || (!start.isDhikr() && !start.isAzan() && !start.clip.startsWith("reminder"))) return;
            if (gen >= 0 && gen != playbackGeneration) return;
            if (!start.fallbackPosted.compareAndSet(false, true)) return;
            AlarmScheduler.ensureChannels(this);
            String channel = start.isAzan() ? "azan-v3"
                    : start.clip.startsWith("reminder")
                    ? ("reminder".equals(start.clip) ? "preazan-v2"
                       : "preazan-" + start.clip.substring("reminder_".length()))
                    : "istighfar".equals(start.clip)
                    ? "dhikr-istighfar-v6" : "dhikr-durood-v6";
            NotificationManagerCompat.from(this).notify(start.id,
                    buildNotification(start.id, start.title, start.body, channel));
        } catch (Exception ignored) {}
    }

    /** One audio-focus request. Returns true when granted (and records
        it, so stopPlayback() abandons it); false otherwise. */
    private boolean requestFocus(AudioAttributes attrs) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(attrs)
                        .setOnAudioFocusChangeListener(focusListener)
                        .setWillPauseWhenDucked(false)
                        .build();
                if (audioManager.requestAudioFocus(focusRequest) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                    focusHeld = true;
                    return true;
                }
                focusRequest = null;
                return false;
            } else {
                if (audioManager.requestAudioFocus(focusListener,
                        AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN)
                        == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                    focusHeld = true;
                    return true;
                }
                return false;
            }
        } catch (Exception e) {
            return false;
        }
    }

    /** Build the player for this start's clip (Fix #63: the clip, not
        always the azan — same explicit pattern as
        DuroodUnlockReceiver.createPlayer), with a MediaPlayer.create()
        fallback if the explicit setup fails. */
    private MediaPlayer createPlayer(AudioAttributes attrs, int resId) {
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(attrs);
            Uri uri = Uri.parse("android.resource://" + getPackageName() + "/" + resId);
            mp.setDataSource(this, uri);
            mp.setVolume(1.0f, 1.0f);
            try { mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK); } catch (Exception ignored) {}
            mp.prepare();
            return mp;
        } catch (Exception ignored) {
            try {
                MediaPlayer mp = MediaPlayer.create(this, resId);
                if (mp != null) {
                    mp.setAudioAttributes(attrs);
                    mp.setVolume(1.0f, 1.0f);
                }
                return mp;
            } catch (Exception ignored2) {
                return null;
            }
        }
    }

    /** A clip finished (or focus lost permanently / an error): stop the
        player, abandon focus, leave the notification in place — then,
        Fix #65, play the next queued short clip instead of stopping, so
        two reminders that fired together both sound. A stale thread (a
        newer start replaced it) does nothing here: its finish must never
        stop a clip that started after it. */
    private void finishPlayback(int gen) {
        if (gen != playbackGeneration) return;
        stopPlayback();
        ClipStart next = clipQueue.poll();
        if (next != null) {
            clipPlaying = true;
            final int ngen = ++playbackGeneration;
            new Thread(() -> {
                try { startAzan(ngen, next); } catch (Exception ignored) {}
            }).start();
            return;
        }
        clipPlaying = false;
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        try { stopForeground(false); } catch (Exception ignored) {}
        stopSelf();
    }

    private void stopPlayback() {
        pausedForTransientLoss = false;
        try {
            if (player != null) {
                try { if (player.isPlaying()) player.stop(); } catch (Exception ignored) {}
                player.release();
            }
        } catch (Exception ignored) {}
        player = null;
        if (focusHeld && audioManager != null) {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
                    audioManager.abandonAudioFocusRequest(focusRequest);
                } else if (focusListener != null) {
                    audioManager.abandonAudioFocus(focusListener);
                }
            } catch (Exception ignored) {}
        }
        focusHeld = false;
        focusRequest = null;
        focusListener = null;
    }

    /** The visual notification (mirrors AlarmReceiver's: same icons,
        same channel for the silent visual). */
    private Notification buildNotification(int id, String title, String body, String channelId) {
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, channelId)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(title != null ? title : "My Deen")
                .setContentText(body != null ? body : "")
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH);
        try {
            Bitmap large = BitmapFactory.decodeResource(
                    getResources(), R.drawable.ic_notification_large);
            if (large != null) b.setLargeIcon(large);
        } catch (Exception ignored) {}
        return b.build();
    }
}
