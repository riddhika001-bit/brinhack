package com.chat.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Call;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import com.twilio.type.Twiml;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Twilio Notification Service — SMS + Voice Call
 * Used to alert inactive students who haven't taken a test in 2+ days.
 */
@Service
public class TwilioNotificationService {

    @Value("${ai.twilio.account-sid}")
    private String accountSid;

    @Value("${ai.twilio.auth-token}")
    private String authToken;

    @Value("${ai.twilio.phone-number}")
    private String fromNumber;

    @Value("${app.base-url:http://localhost:8089}")
    private String baseUrl;

    private boolean twilioReady = false;

    @PostConstruct
    public void init() {
        if (accountSid != null && !accountSid.trim().isEmpty() && !accountSid.trim().startsWith("YOUR_")) {
            try {
                Twilio.init(accountSid.trim(), authToken.trim());
                twilioReady = true;
                System.out.println("✅ Twilio initialized successfully with SID: " + accountSid.trim().substring(0, 8) + "...");
            } catch (Exception e) {
                System.err.println("❌ Twilio init failed: " + e.getMessage());
                twilioReady = false;
            }
        } else {
            System.out.println("⚠️ Twilio credentials not configured — running in MOCK mode");
        }
    }

    /**
     * Send SMS to a student
     */
    public boolean sendSms(String toPhone, String studentName) {
        if (!twilioReady) {
            System.out.println("📱 [MOCK SMS] → " + toPhone + ": Hi " + studentName + ", you haven't taken a mock test in 2 days!");
            return true;
        }

        try {
            String body = "Hi " + studentName + "! 📚\n\n"
                    + "You haven't taken a mock test in over 2 days. "
                    + "Consistent practice is key to success!\n\n"
                    + "Login now and take a quick test to keep your streak going! 🔥\n"
                    + "— ExamPrep Team";

            Message message = Message.creator(
                    new PhoneNumber(toPhone),
                    new PhoneNumber(fromNumber),
                    body
            ).create();

            System.out.println("✅ SMS sent to " + toPhone + " | SID: " + message.getSid());
            return true;
        } catch (Exception e) {
            System.err.println("❌ SMS failed to " + toPhone + ": " + e.getMessage());
            System.out.println("📱 [MOCK SMS FALLBACK] → " + toPhone + ": Hi " + studentName + "!");
            return true;
        }
    }

    /**
     * Make a voice call to a student with TTS message
     */
    public boolean makeCall(String toPhone, String studentName) {
        if (!twilioReady) {
            System.out.println("📞 [MOCK CALL] → " + toPhone + ": Voice reminder for " + studentName);
            return true;
        }

        try {
            String twiml = "<Response>"
                    + "  <Say voice=\"Polly.Joanna\">"
                    + "    Hi " + studentName + "! This is a friendly reminder from Exam Prep. "
                    + "    You haven't taken a mock test in over two days. Consistent practice leads to better results. "
                    + "    Please login and take a quick test today. Good luck with your preparation!"
                    + "  </Say>"
                    + "</Response>";

            Call call = Call.creator(
                    new PhoneNumber(toPhone),
                    new PhoneNumber(fromNumber),
                    new Twiml(twiml)
            ).create();

            System.out.println("✅ Call initiated to " + toPhone + " | SID: " + call.getSid());
            return true;
        } catch (Exception e) {
            System.err.println("❌ Call failed to " + toPhone + ": " + e.getMessage());
            System.out.println("📞 [MOCK CALL FALLBACK] → " + toPhone + ": Voice reminder for " + studentName);
            return true;
        }
    }
}
