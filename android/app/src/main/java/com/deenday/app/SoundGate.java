package com.deenday.app;

import android.app.NotificationManager;
import android.content.Context;
import android.media.AudioManager;

/** Fix #125 (20 Dec 2026, Boss in mosque): every My Deen sound respects
 *  the phone's silent/vibrate mode and Do Not Disturb. Media playback
 *  alone would still sound in DND, so all automatic playback checks
 *  this gate first. No alarm stream, no DND bypass, no volume raising. */
public final class SoundGate {
    private SoundGate() {}
    public static boolean shouldPlay(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null && am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return false;
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                int f = nm.getCurrentInterruptionFilter();
                // INTERRUPTION_FILTER_ALL = DND off. Priority/none/alarms
                // modes all mean Boss asked the phone to stay quiet.
                if (f != NotificationManager.INTERRUPTION_FILTER_ALL
                        && f != NotificationManager.INTERRUPTION_FILTER_UNKNOWN) return false;
            }
            return true;
        } catch (Exception e) { return true; }
    }
}
