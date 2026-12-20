package com.deenday.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/**
 * Fix #45 (28 Nov 2026, user correction): the ONE shared durood player.
 * The user corrected the Fix #44 reading of Al-Shafie (الشفيع): in
 * Al-Shafie the durood plays AUTOMATICALLY on phone unlock — no button
 * press anywhere. So the unlock durood auto-plays again (as it did
 * before Fix #44), and the ✅ action on the notification is only a
 * replay. Both call sites use playOnce() — DuroodUnlockReceiver on
 * USER_PRESENT and DuroodPlayReceiver on the ✅ action — so there is
 * exactly one player, one set of audio attributes and one counting
 * rule. Fix #63: the durood can never play twice from a single unlock
 * even though the receiver now exists in two processes (manifest +
 * dynamic) — playOnce() holds a cross-process file lock for one
 * playback (see below).
 *
 * The playback pattern is the one proven by the old unlock receiver
 * (Fix #3 / Build #19 / Fix #6): explicit audio attributes + full
 * volume, with a MediaPlayer.create() fallback. Fix #65: the attributes
 * are USAGE_MEDIA now (the durood follows the media volume buttons).
 * playOnce() runs on the CALLER's background thread (both callers use
 * goAsync + a thread) and blocks until the 3.72 s clip finishes, errors
 * out, or 10 s elapse — so the caller can post the reminder
 * notification AFTER the durood finishes, on the user's chosen sound
 * channel, and the chosen tone (reminder 2.2 s, istighfar 1.0 s) never
 * overlaps the durood itself. The count is incremented only once
 * playback actually starts.
 *
 * Fix #63 (29 Nov 2026): the cross-process play lock. The service now
 * registers DuroodUnlockReceiver dynamically in its own ":keepalive"
 * process AND the manifest receiver still exists — so one unlock can
 * fire the receiver twice (once per process), and without a guard the
 * durood would play twice, overlapping. playOnce() therefore takes an
 * exclusive file lock (durood-play.lock, kernel-level, released by
 * the OS if the process dies) before starting and holds it until the
 * clip finishes; the second caller gets false immediately and only
 * posts its reminder notification. A lock failure never blocks audio:
 * if the lock file cannot be opened, playback proceeds (the old
 * behaviour).
 */
public final class DuroodPlayer {
    private DuroodPlayer() {}

    /** Play res/raw/durood.mp3 once; block until it finishes/errors or
        10 s elapse. Counts the durood only when playback actually
        starts. Returns true when playback started. Must be called from
        a background thread — never the main thread.
        Fix #61: an immediate player error used to return true — the
        onError listener counted the latch down, the await returned,
        and the caller recorded a "play" (count + last-play timestamp)
        although nothing sounded. Now an error before or during
        playback returns false, so the diagnostic never calls a failed
        play a success. (A mid-playback error after the count was
        already taken still returns false; the count may then be off
        by one — the "last play" timestamp stays honest, which is
        what the diagnostic relies on.) */
    public static boolean playOnce(Context context) {
        if (!SoundGate.shouldPlay(context)) return false; // Fix #125 silent/DND
        // Fix #78 (17 Dec 2026, Boss's order): EVERY unlock plays the
        // durood — "যতবারই ফোনটা আনলক হবে ততবারই দরুদ শরীফ বাজবে".
        // The Fix #65 6-second dedup window swallowed quick lock→unlock
        // cycles (testing unlock after unlock, each inside 6 s of the
        // last play start, stayed silent), and a second unlock during
        // the 3.72 s clip hit the busy lock and was dropped. Now the
        // dedup only catches the SAME unlock delivered twice (manifest
        // + dynamic receiver fire within 1500 ms of the play start),
        // judged by when this call ARRIVED; a genuinely new unlock
        // arriving during playback waits for the lock and then plays.
        final long callMs = System.currentTimeMillis();
        if (isSameUnlock(context, callMs)) return false;
        int lockResult = acquirePlayLock(context);
        long waitDeadline = callMs + 6000L;
        while ((lockResult == LOCK_BUSY || lockResult == LOCK_OVERLAP)
                && System.currentTimeMillis() < waitDeadline) {
            try { Thread.sleep(250L); } catch (InterruptedException ignored) {}
            lockResult = acquirePlayLock(context);
        }
        if (lockResult == LOCK_BUSY || lockResult == LOCK_OVERLAP) return false;
        // Re-check after waiting: the play we queued behind may have
        // been this same unlock's first delivery.
        if (isSameUnlock(context, callMs)) {
            if (lockResult == LOCK_ACQUIRED) releasePlayLock();
            return false;
        }
        MediaPlayer mp = createPlayer(context);
        if (mp == null) { if (lockResult == LOCK_ACQUIRED) releasePlayLock(); return false; }
        CountDownLatch done = new CountDownLatch(1);
        final boolean[] errored = {false};
        mp.setOnCompletionListener(m -> done.countDown());
        mp.setOnErrorListener((m, what, extra) -> { errored[0] = true; done.countDown(); return true; });
        try {
            mp.start();
        } catch (Exception e) {
            safeRelease(mp);
            if (lockResult == LOCK_ACQUIRED) releasePlayLock();
            return false;
        }
        if (errored[0]) { safeRelease(mp); if (lockResult == LOCK_ACQUIRED) releasePlayLock(); return false; }
        markPlayed(context);
        DuroodUnlockReceiver.incrementCount(context);
        try { done.await(10, TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
        try { if (mp.isPlaying()) mp.stop(); } catch (Exception ignored) {}
        safeRelease(mp);
        if (lockResult == LOCK_ACQUIRED) releasePlayLock();
        return !errored[0];
    }

    /* Fix #65/#78: one unlock = one durood, every unlock plays — the
       timestamp of the last play start (SharedPreferences, visible
       across processes). A call that ARRIVED within 1500 ms after that
       start is the same unlock's second delivery; a call arriving
       later is a new unlock and must play, even seconds later. */
    private static final String KEY_LAST_PLAY_MS = "durood_last_play_ms";
    private static final long SAME_UNLOCK_WINDOW_MS = 1500L;

    private static boolean isSameUnlock(Context context, long callMs) {
        try {
            long last = context.getSharedPreferences("mydeen", Context.MODE_PRIVATE).getLong(KEY_LAST_PLAY_MS, 0);
            long gap = callMs - last;
            return last > 0 && gap >= 0 && gap < SAME_UNLOCK_WINDOW_MS;
        } catch (Exception e) { return false; }
    }

    private static void markPlayed(Context context) {
        try {
            context.getSharedPreferences("mydeen", Context.MODE_PRIVATE).edit().putLong(KEY_LAST_PLAY_MS, System.currentTimeMillis()).apply();
        } catch (Exception ignored) {}
    }

    /* Fix #63: exclusive file lock, held for one playback. The lock is
       kernel-level (FileChannel.tryLock), so it works across the two
       processes that can play the durood (main + ":keepalive"). The
       fields are per-process, but the LOCK is on the file — a second
       process's tryLock() returns null while the first holds it, and
       the OS releases it if the holding process dies. A lock-file
       failure returns true (play anyway) so audio is never blocked by
       the lock itself.
       Fix #65: the Fix #63 lock had two holes. (1) FileChannel.tryLock()
       THROWS OverlappingFileLockException when the lock is already held
       by the SAME process — the generic catch returned true ("play
       anyway"), so a second concurrent playOnce() in one process played
       a second overlapping durood. (2) The failed acquire overwrote the
       static stream/lock fields, so the first holder's lock could never
       be released. acquirePlayLock now reports the outcome — ACQUIRED,
       BUSY (held by the other process: do not play), OVERLAP (held by
       this process: do not play) or ERROR (the lock file could not be
       opened: play anyway, the old behaviour) — and the statics are only
       assigned after a successful tryLock. */
    private static final int LOCK_ACQUIRED = 1;
    private static final int LOCK_BUSY = 0;
    private static final int LOCK_OVERLAP = -1;
    private static final int LOCK_ERROR = -2;
    private static java.nio.channels.FileLock sPlayLock;
    private static java.io.FileOutputStream sPlayLockStream;

    private static int acquirePlayLock(Context context) {
        java.io.FileOutputStream stream = null;
        try {
            java.io.File f = new java.io.File(context.getFilesDir(), "durood-play.lock");
            stream = new java.io.FileOutputStream(f);
            java.nio.channels.FileLock lock;
            try {
                lock = stream.getChannel().tryLock();
            } catch (java.nio.channels.OverlappingFileLockException e) {
                try { stream.close(); } catch (Exception ignored) {}
                return LOCK_OVERLAP;
            }
            if (lock == null) {
                try { stream.close(); } catch (Exception ignored) {}
                return LOCK_BUSY;
            }
            sPlayLockStream = stream;
            sPlayLock = lock;
            return LOCK_ACQUIRED;
        } catch (Exception e) {
            try { if (stream != null) stream.close(); } catch (Exception ignored) {}
            return LOCK_ERROR;
        }
    }

    private static void releasePlayLock() {
        try { if (sPlayLock != null) sPlayLock.release(); } catch (Exception ignored) {}
        try { if (sPlayLockStream != null) sPlayLockStream.close(); } catch (Exception ignored) {}
        sPlayLock = null;
        sPlayLockStream = null;
    }

    /** Same explicit player as the old unlock receiver (Fix #6) — but on
        the MEDIA stream (Fix #65): the durood must follow the phone's
        media volume buttons, so it uses USAGE_MEDIA (STREAM_MUSIC),
        not the notification stream. Fallback is MediaPlayer.create()
        with the same media attributes. */
    public static MediaPlayer createPlayer(Context context) {
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            Uri uri = Uri.parse("android.resource://" + context.getPackageName() + "/" + R.raw.durood);
            mp.setDataSource(context, uri);
            mp.setVolume(1.0f, 1.0f);
            mp.prepare();
            return mp;
        } catch (Exception ignored) {
            try {
                MediaPlayer mp = MediaPlayer.create(context, R.raw.durood);
                if (mp != null) {
                    mp.setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build());
                    mp.setVolume(1.0f, 1.0f);
                }
                return mp;
            } catch (Exception ignored2) {
                return null;
            }
        }
    }

    private static void safeRelease(MediaPlayer mp) {
        try { if (mp != null) mp.release(); } catch (Exception ignored) {}
    }
}
