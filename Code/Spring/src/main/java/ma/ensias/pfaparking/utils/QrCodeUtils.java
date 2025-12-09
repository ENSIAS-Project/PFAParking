package ma.ensias.pfaparking.utils;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;

import org.springframework.stereotype.Component;

@Component
public class QrCodeUtils {
	/**
	 * Generates a Base64 encoded PNG image of a QR code containing the given UUID.
	 *
	 * @param uuidString
	 *            The UUID to encode (e.g., "550e8400-e29b-41d4-a716-446655440000")
	 * @return A Base64 Data URI string (e.g., "data:image/png;base64,iVBOR...")
	 * @throws RuntimeException
	 *             if QR generation fails
	 */
	public static String generateBase64QrCode(String uuidString) {
		final int DIMENTION = 200;
		try {
			QRCodeWriter qrCodeWriter = new QRCodeWriter();
			BitMatrix bitMatrix = qrCodeWriter.encode(uuidString, BarcodeFormat.QR_CODE, DIMENTION, DIMENTION);
			ByteArrayOutputStream pngOutputStream = new ByteArrayOutputStream();
			MatrixToImageWriter.writeToStream(bitMatrix, "PNG", pngOutputStream);
			byte[] pngData = pngOutputStream.toByteArray();
			String base64String = Base64.getEncoder().encodeToString(pngData);
			return "data:image/png;base64," + base64String;
		} catch (WriterException | IOException e) {
			throw new RuntimeException("Failed to generate QR code", e);
		}
	}

}
