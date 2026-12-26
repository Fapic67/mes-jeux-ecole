package io.github.fapic67.haiku;

import android.app.DownloadManager;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    // la musique zen démarre dès l'ouverture, sans attendre un toucher
    getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    // téléchargement des images (bouton Télécharger de l'image agrandie) : window.HaikuNative.save(url, nom)
    getBridge().getWebView().addJavascriptInterface(new HaikuNative(), "HaikuNative");
  }

  class HaikuNative {
    @JavascriptInterface
    public boolean save(String url, String name) {
      try {
        if (url == null || !url.startsWith("https://fapic67.github.io/")) return false;
        String n = name == null ? "haiku.jpg" : name.replaceAll("[^A-Za-z0-9._-]", "_");
        DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
        r.setTitle(n);
        r.setMimeType("image/jpeg");
        r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        r.setDestinationInExternalPublicDir(Environment.DIRECTORY_PICTURES, "Haiku/" + n);
        DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
        dm.enqueue(r);
        runOnUiThread(() -> Toast.makeText(MainActivity.this, "Image enregistrée dans Images › Haiku", Toast.LENGTH_SHORT).show());
        return true;
      } catch (Exception e) {
        return false;
      }
    }
  }
}
