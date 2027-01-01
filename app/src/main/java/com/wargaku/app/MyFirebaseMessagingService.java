package com.wargaku.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.RingtoneManager;
import android.os.Build;

import androidx.core.app.NotificationCompat;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import java.util.Map;

/**
 * Penerima push FCM WargaKu (v0.2).
 *
 * Menampilkan notifikasi judul + isi dari data payload (atau payload
 * notification), termasuk saat aplikasi tertutup/background/foreground.
 * Push dikirim relay terpusat WargaKu (v0.1.0-beta); ketuk notifikasi
 * membuka menu terkait + profil RT dari data menu/rtId.
 * Token baru disimpan dan diteruskan ke halaman untuk didaftarkan ulang
 * ke server RT aktif setelah login.
 */
public class MyFirebaseMessagingService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        MainActivity.saveToken(this, token);
        MainActivity.notifyWebToken(token);
    }

    @Override
    public void onMessageReceived(RemoteMessage message) {
        super.onMessageReceived(message);
        Map<String, String> data = message.getData();

        String title = data.get("title");
        String body = data.get("body");
        if (title == null && message.getNotification() != null) {
            title = message.getNotification().getTitle();
        }
        if (body == null && message.getNotification() != null) {
            body = message.getNotification().getBody();
        }
        if (title == null) title = "WargaKu";
        if (body == null) body = "Ada pemberitahuan baru dari RT Anda.";

        showNotification(title, body, data.get("refId"), data.get("rtId"), data.get("menu"));
    }

    private void showNotification(String title, String body,
                                  String refId, String rtId, String menu) {
        NotificationManager nm =
                (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(
                    MainActivity.CHANNEL_ID, "Pemberitahuan WargaKu",
                    NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Pengumuman, iuran, tabungan, ronda, dan kegiatan RT");
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }

        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (refId != null) intent.putExtra("refId", refId);
        if (rtId != null) intent.putExtra("rtId", rtId);
        if (menu != null) intent.putExtra("menu", menu);
        // Unik per notifikasi: extras tidak termasuk identitas
        // PendingIntent, jadi requestCode 0 + intent sama membuat
        // semua notifikasi berbagi PI dan menu/rtId terakhir
        // menimpa notifikasi sebelumnya.
        int id = (int) (System.currentTimeMillis()
                % Integer.MAX_VALUE);
        intent.setData(android.net.Uri.parse(
                "wargaku://notifikasi/" + id));
        PendingIntent pi = PendingIntent.getActivity(
                this, id, intent,
                PendingIntent.FLAG_UPDATE_CURRENT
                        | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder b = new NotificationCompat.Builder(
                this, MainActivity.CHANNEL_ID)
                .setSmallIcon(android.R.drawable.stat_notify_chat)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                .setAutoCancel(true)
                .setSound(RingtoneManager.getDefaultUri(
                        RingtoneManager.TYPE_NOTIFICATION))
                .setVibrate(new long[]{0, 250, 150, 250})
                .setContentIntent(pi);

        nm.notify(id, b.build());
    }
}
