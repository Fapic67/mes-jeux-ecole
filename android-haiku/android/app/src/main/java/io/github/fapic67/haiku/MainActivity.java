package io.github.fapic67.haiku;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    // la musique zen démarre dès l'ouverture, sans attendre un toucher
    getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
  }
}
