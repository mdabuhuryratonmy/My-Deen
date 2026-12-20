package com.deenday.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;

/**
 * Fix #42 (27 Nov 2026): keep-alive foreground service for the unlock
 * durood. The user confirmed he already gave ALL settings on
 * his Realme (Autostart ON + Battery "No restrictions") and the unlock
 * durood STILL did not play — the settings explanation is ruled out.
 * The failure is the app being killed in the background: on aggressive
 * OEMs (Realme / ColorOS and others) the system never delivers
 * ACTION_USER_PRESENT to a dead app, so DuroodUnlockReceiver never runs
 * even though the receiver, the audio file and the toggle are all
 * correct. The only reliable fix in code is to keep the app process
 * alive — a lightweight foreground service does exactly that. While
 * this service runs, the process is alive, so the manifest-registered
 * DuroodUnlockReceiver fires on every unlock and auto-plays the durood
 * (Fix #45: the durood plays by itself on unlock; the ✅ button on the
 * reminder notification only replays it).
 *
 * This service plays NO audio itself — the DuroodUnlockReceiver plays
 * the durood on unlock. Fix #63 (29 Nov 2026): the service ALSO
 * registers that receiver DYNAMICALLY (registerReceiver in onCreate)
 * and runs in its own ":keepalive" process (manifest), so the receiver
 * lives in a process that survives the app being swiped from recents.
 * The manifest receiver stays as the fallback. Two registrations of
 * the same receiver can both fire on one unlock, so the durood is
 * protected against playing twice by DuroodPlayer's cross-process
 * play lock (one file lock per playback). The service's other job is
 * to hold the process alive with a persistent notification.
 *
 * Started when the app opens (MainActivity), on boot (BootReceiver),
 * and when the durood toggle is switched on (DuroodUnlockPlugin) — and
 * only when the toggle is ON. Stopped when the toggle is switched off.
 * START_STICKY: the system restarts it if it is killed for memory.
 *
 * Honest tradeoffs (tell the user): a notification stays in the shade
 * while the service runs (it cannot be swiped away — tapping it opens
 * My Deen; turning the durood toggle OFF stops the service and removes
 * it). It holds the app in memory, so it uses a little RAM and a small
 * amount of battery — far less than a wake lock, but not zero. A
 * force-stop of the app kills it until the user opens the app again
 * (Android blocks everything after a force-stop). The service type is
 * specialUse (Android 14+): a future Play Store release needs the
 * special-use foreground-service declaration in Play Console.
 */
public class UnlockKeepAliveService extends Service {
    public static final int NOTIF_ID = 900;
    public static final String CHANNEL_ID = "keepalive";
    private static final String PREFS = "mydeen";
    /* Fix #119 (Boss 20 Dec 2026: unlock-durood OFF did not work, ON
       played): the toggle now lives in its OWN prefs file, written ONLY
       by DuroodUnlockPlugin (main process). The old shared "mydeen" file
       is also written by this ":keepalive" process (counts, timestamps
       via apply()) — Android SharedPreferences is cached per process and
       NOT multi-process safe, so a keepalive write rewrote the whole
       file from its stale cache and resurrected durood_on_unlock=true
       after Boss switched OFF. A dedicated file nobody else writes can
       never be clobbered that way. */
    public static final String TOGGLE_PREFS = "mydeen_toggle";
    private static final String KEY_DUROOD_ON = "durood_on_unlock";

    /** True when the unlock-durood toggle is on (default ON).
        Fix #119: delegates to isDuroodOn (dedicated toggle file first). */
    public static boolean isEnabled(Context ctx) {
        return isDuroodOn(ctx);
    }

    /* Fix #119: read the toggle straight from one prefs XML file.
       Returns null when the file/key is absent (not yet written). */
    private static Boolean readToggleFile(Context ctx, String prefsName) {
        try {
            java.io.File f = new java.io.File(ctx.getApplicationInfo().dataDir,
                    "shared_prefs/" + prefsName + ".xml");
            if (!f.exists()) return null;
            java.io.FileInputStream in = new java.io.FileInputStream(f);
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[4096]; int n;
            while ((n = in.read(buf)) >= 0) out.write(buf, 0, n);
            try { in.close(); } catch (Exception ignored) {}
            String xml = new String(out.toByteArray(), "UTF-8");
            java.util.regex.Matcher m = java.util.regex.Pattern.compile(
                    "<boolean[^>]*name=\"" + KEY_DUROOD_ON + "\"[^>]*value=\"(true|false)\"").matcher(xml);
            if (m.find()) return "true".equals(m.group(1));
        } catch (Exception ignored) {}
        return null;
    }

    /* Fix #63: the toggle as seen from THIS process. The service runs
       in its own ":keepalive" process, and SharedPreferences is cached
       per process — a toggle change written in the main process does
       NOT invalidate the service process's cache, so a plain pref read
       here can be stale for the rest of the process's life. So the
       service process keeps the toggle in a static: set from disk in
       onCreate (the first read in a fresh process reads the file, so
       it is current) and from the start() intent extra on every
       onStartCommand. The main process never sets the static, so
       there it falls back to the pref — which is fresh in the main
       process, because the web toggle writes it there. One stale
       window remains and is accepted: toggle OFF → stop() kills the
       service, but a USER_PRESENT arriving before onDestroy runs can
       still play once — one extra durood, harmless. */
    private static volatile Boolean sDuroodOn = null;

    /** The toggle, correct in whichever process calls it.
        Fix #83 (Boss: Settings on/off must truly work): read the
        prefs FILE first — SharedPreferences is cached per process, so
        the ":keepalive" process could keep playing after the user
        switched OFF in Settings (the static/pref cache stayed true).
        The plugin now commit()s the toggle, so the file is current
        on the very next unlock, in every process. */
    public static boolean isDuroodOn(Context ctx) {
        // Fix #119: the dedicated toggle file is the authority — only
        // the plugin writes it, so no other process can resurrect a
        // stale "on" over Boss's OFF. Legacy shared file is only a
        // migration fallback until the plugin writes the new file
        // (syncDuroodToggleNative runs at every app start + toggle).
        Boolean v = readToggleFile(ctx, TOGGLE_PREFS);
        if (v != null) return v;
        v = readToggleFile(ctx, PREFS);
        if (v != null) return v;
        Boolean st = sDuroodOn;
        if (st != null) return st;
        return true; // default ON
    }

    /** Start the keep-alive service (no-op if the toggle is off). */
    public static void start(Context ctx) {
        if (ctx == null || !isDuroodOn(ctx)) return;
        try {
            Intent i = new Intent(ctx, UnlockKeepAliveService.class);
            // Fix #63: carry the toggle in the intent — the service
            // runs in its own process and must not trust a cached
            // SharedPreferences value for it (see isDuroodOn).
            i.putExtra("durood_on", isDuroodOn(ctx));
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ctx.startForegroundService(i);
            } else {
                ctx.startService(i);
            }
        } catch (Exception ignored) {
            // Foreground-service start can be refused while the app is in
            // the background on some versions — the manifest receiver
            // remains the fallback, so the durood can still play.
        }
    }

    /** Stop the keep-alive service (called when the durood toggle is off). */
    public static void stop(Context ctx) {
        if (ctx == null) return;
        try {
            ctx.stopService(new Intent(ctx, UnlockKeepAliveService.class));
        } catch (Exception ignored) {}
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    /* Fix #63 (29 Nov 2026): dynamic USER_PRESENT registration in the
       service's own ":keepalive" process (manifest). The failure on
       Build 34 was total: after lock → unlock, NO "দরুদ শরীফ পড়ুন"
       notification appeared and no durood played — even with the app
       opened and left in recents (not swiped away). postReminder()
       runs unconditionally in the receiver, so no notification means
       the receiver NEVER FIRED: the process was dead at unlock. The
       manifest receiver alone cannot save a dead process on
       Realme/ColorOS, so the service — the only thing that keeps a
       process alive — now registers the receiver itself, in its own
       process. A dynamic receiver in a live process always gets the
       broadcast. The manifest receiver stays as the fallback for when
       the service is not running at all.
       Honest limit (say it plainly): if ColorOS freezes the whole app
       on screen-off (its "background freeze"), it freezes this
       process too, and no code can guarantee delivery — the user-side
       step then is to LOCK My Deen in recents (the lock icon on the
       app card) and keep Battery "No restrictions". The visible proof
       the service is alive is the "My Deen চালু আছে" notification in
       the shade: if it never appears after opening the app, the
       service never went foreground and no receiver can fire. */
    private DuroodUnlockReceiver dynamicReceiver;
    private boolean dynamicRegistered = false;

    @Override
    public void onCreate() {
        super.onCreate();
        // First read in this (fresh) process — the file is read from
        // disk, so this value is current (see isDuroodOn).
        sDuroodOn = isDuroodOn(this); // Fix #119: dedicated toggle file, never a stale cache
        registerDynamicReceiver();
    }

    @Override
    public void onDestroy() {
        unregisterDynamicReceiver();
        // Fix #83: this process must not keep a stale "on" static after
        // the service stops (toggle OFF) — the file read above is the
        // authority, and a later start intent sets the static afresh.
        sDuroodOn = false;
        if (isDuroodOn(this)) AlarmScheduler.armHealSoon(this); // Fix #116 lifetime restart
        super.onDestroy();
    }

    private void registerDynamicReceiver() {
        if (dynamicRegistered) return;
        try {
            IntentFilter f = new IntentFilter(Intent.ACTION_USER_PRESENT);
            dynamicReceiver = new DuroodUnlockReceiver();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                registerReceiver(dynamicReceiver, f, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(dynamicReceiver, f);
            }
            dynamicRegistered = true;
        } catch (Exception ignored) {
            // Registration failed — the manifest receiver remains the
            // fallback, so the durood can still play.
        }
    }

    private void ensureDynamicReceiver() {
        // Defensive re-register: onStartCommand can run after a
        // restart in which onCreate already ran, but if registration
        // ever failed there, retry here.
        if (!dynamicRegistered) registerDynamicReceiver();
    }

    private void unregisterDynamicReceiver() {
        try {
            if (dynamicRegistered && dynamicReceiver != null) unregisterReceiver(dynamicReceiver);
        } catch (Exception ignored) {}
        dynamicRegistered = false;
        dynamicReceiver = null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        // Fix #63: the toggle travels with the start intent (see
        // start()) — a fresh value beats a cached one.
        if (intent != null && intent.hasExtra("durood_on")) {
            sDuroodOn = intent.getBooleanExtra("durood_on", true);
        }
        ensureDynamicReceiver();
        ensureChannel(this);
        Notification n = buildNotification(this);
        try {
            // The foregroundServiceType is declared in the manifest
            // (specialUse); the 2-arg call uses it.
            startForeground(NOTIF_ID, n);
        } catch (Exception e) {
            // Could not go foreground (e.g. notification permission
            // refused) — stop rather than crash; the manifest receiver
            // remains the fallback.
            stopSelf();
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }

    /* Fix #62 (29 Nov 2026): the user confirmed on a clean install of
       Build 33 that the unlock durood does NOT play. The receiver →
       toggle → player path is correctly wired (manifest, receiver,
       DuroodPlayer all verified), so the failure is the keep-alive
       dying: on Realme/ColorOS, swiping the app from recents kills
       the process AND this foreground service, and START_STICKY alone
       does not reliably restart it — after that the app is dead and
       USER_PRESENT is never delivered. onTaskRemoved is the one
       code-level hook that runs while the process is still alive at
       swipe-away time, so restart the service here, best-effort.
       It is guarded: on Android 12+ a background FGS start can be
       refused, in which case nothing happens and the next app open
       restarts the service from MainActivity as before. */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        try { start(this); AlarmScheduler.armHealSoon(this); } catch (Exception ignored) {} // Fix #116
        super.onTaskRemoved(rootIntent);
    }

    private static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || nm.getNotificationChannel(CHANNEL_ID) != null) return;
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID,
                    "My Deen চালু আছে", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("আনলক করলে দরুদ বাজানোর জন্য অ্যাপটি চালু রাখে");
            ch.enableVibration(false);
            ch.setSound(null, null);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        } catch (Exception ignored) {}
    }

    private static Notification buildNotification(Context ctx) {
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle("My Deen চালু আছে")
                .setContentText("আনলক করলে দরুদ বাজবে • সঠিক সময়ে আজান বাজবে")
                .setContentIntent(pi)
                .setOngoing(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setShowWhen(false);
        try {
            android.graphics.Bitmap large = android.graphics.BitmapFactory.decodeResource(
                    ctx.getResources(), R.drawable.ic_notification_large);
            if (large != null) b.setLargeIcon(large);
        } catch (Exception ignored) {}
        return b.build();
    }
}
