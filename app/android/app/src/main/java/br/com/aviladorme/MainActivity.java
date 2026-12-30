package br.com.aviladorme;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.ServerPath;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(VersaoPlugin.class);
        String pasta = VersaoPlugin.pastaParaAbrir(this);
        if (pasta != null) bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, pasta));
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
