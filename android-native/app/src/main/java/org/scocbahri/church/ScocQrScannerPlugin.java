package org.scocbahri.church;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.zxing.integration.android.IntentIntegrator;
import com.google.zxing.integration.android.IntentResult;

@CapacitorPlugin(
    name = "ScocQrScanner",
    permissions = {
        @Permission(alias = "camera", strings = { Manifest.permission.CAMERA })
    }
)
public class ScocQrScannerPlugin extends Plugin {

    @PluginMethod
    public void scan(PluginCall call) {
        if (getPermissionState("camera") != PermissionState.GRANTED) {
            requestPermissionForAlias("camera", call, "cameraPermissionCallback");
            return;
        }
        launchScanner(call);
    }

    @PermissionCallback
    private void cameraPermissionCallback(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) {
            launchScanner(call);
        } else {
            call.reject("يلزم السماح بالكاميرا لمسح رمز QR.");
        }
    }

    private void launchScanner(PluginCall call) {
        try {
            IntentIntegrator integrator = new IntentIntegrator(getActivity());
            integrator.setDesiredBarcodeFormats(IntentIntegrator.QR_CODE_TYPES);
            integrator.setPrompt("وجّه الكاميرا نحو رمز SCOC Bahri الرسمي");
            integrator.setBeepEnabled(false);
            integrator.setOrientationLocked(false);
            startActivityForResult(call, integrator.createScanIntent(), "scanResult");
        } catch (Exception error) {
            call.reject("تعذر تشغيل ماسح QR.", error);
        }
    }

    @ActivityCallback
    private void scanResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("تم إلغاء مسح رمز QR.");
            return;
        }
        IntentResult scanned = IntentIntegrator.parseActivityResult(
            result.getResultCode(),
            result.getData()
        );
        if (scanned == null || scanned.getContents() == null || scanned.getContents().trim().isEmpty()) {
            call.reject("لم يتم العثور على رمز QR صالح.");
            return;
        }
        JSObject response = new JSObject();
        response.put("content", scanned.getContents().trim());
        response.put("format", scanned.getFormatName());
        call.resolve(response);
    }
}
