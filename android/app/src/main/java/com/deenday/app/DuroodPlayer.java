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
 * (Fix #3 / Build #19 / Fix #6): explicit notification audio
 * attributes + full volume, with a MediaPlayer.create() fallback.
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
        // Fix #63: cross-process play lock (see the class note) — the
        // second receiver of one unlock returns false here and only
        // posts its reminder notification.
        if (!acquirePlayLock(context)) return false;
        MediaPlayer mp = createPlayer(context);
        if (mp == null) { releasePlayLock(); return false; }
        CountDownLatch done = new CountDownLatch(1);
        final boolean[] errored = {false};
        mp.setOnCompletionListener(m -> done.countDown());
        mp.setOnErrorListener((m, what, extra) -> { errored[0] = true; done.countDown(); return true; });
        try {
            mp.start();
        } catch (Exception e) {
            safeRelease(mp);
            releasePlayLock();
            return false;
        }
        if (errored[0]) { safeRelease(mp); releasePlayLock(); return false; }
        DuroodUnlockReceiver.incrementCount(context);
        try { done.await(10, TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
        try { if (mp.isPlaying()) mp.stop(); } catch (Exception ignored) {}
        safeRelease(mp);
        releasePlayLock();
        return !errored[0];
    }

    /* Fix #63: exclusive file lock, held for one playback. The lock is
       kernel-level (FileChannel.tryLock), so it works across the two
       processes that can play the durood (main + ":keepalive"). The
       fields are per-process, but the LOCK is on the file — a second
       process's tryLock() returns null while the first holds it, and
       the OS releases it if the holding process dies. A lock-file
       failure returns true (play anyway) so audio is never blocked by
       the lock itself. */
    private static java.nio.channels.FileLock sPlayLock;
    private static java.io.FileOutputStream sPlayLockStream;

    private static boolean acquirePlayLock(Context context) {
        try {
            java.io.File f = new java.io.File(context.getFilesDir(), "durood-play.lock");
            sPlayLockStream = new java.io.FileOutputStream(f);
            sPlayLock = sPlayLockStream.getChannel().tryLock();
            return sPlayLock != null;
        } catch (Exception e) {
            return true;
        }
    }

    private static void releasePlayLock() {
        try { if (sPlayLock != null) sPlayLock.release(); } catch (Exception ignored) {}
        try { if (sPlayLockStream != null) sPlayLockStream.close(); } catch (Exception ignored) {}
        sPlayLock = null;
        sPlayLockStream = null;
    }

    /** Same explicit player as the old unlock receiver (Fix #6):
        notification audio attributes + full volume, with a
        MediaPlayer.create() fallback. */
    public static MediaPlayer createPlayer(Context context) {
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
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
                if (mp != null) mp.setVolume(1.0f, 1.0f);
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
