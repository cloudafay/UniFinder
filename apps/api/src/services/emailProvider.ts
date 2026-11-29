// Soyutlanmış E-posta Gönderim Katmanı
// $0 başlangıç: Brevo (300/gün ücretsiz) veya Resend (3000/ay ücretsiz) — yerel geliştirme: console.
// İleride Workers Paid'e geçildiğinde Cloudflare Email Sending binding'i tek sağlayıcı olarak eklenir.
import type { AppBindings } from '../types';

export interface SendOtpEmailParams {
  to: string;
  code: string;
  universityName: string;
  purpose: 'register' | 'login' | 'reset_password';
}

export interface EmailSendResult {
  delivered: boolean;
  provider: string;
  error?: string;
}

function buildOtpTemplate(params: SendOtpEmailParams): { subject: string; html: string; text: string } {
  const actionLabel =
    params.purpose === 'reset_password'
      ? 'şifre sıfırlama'
      : params.purpose === 'login'
        ? 'giriş'
        : 'kampüs doğrulama';

  const subject = `UniFinder ${actionLabel} kodun: ${params.code}`;
  const text = `Merhaba ${params.universityName} öğrencisi,\n\nUniFinder ${actionLabel} kodun: ${params.code}\nBu kod 10 dakika boyunca geçerlidir. Kodu kimseyle paylaşma.\n\n— UniFinder Kampüs Ekibi`;
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#F7F5F0;padding:32px 16px;color:#14151A;">
      <div style="max-width:460px;margin:0 auto;background:#FFFFFF;border:1px solid #E8E4DC;border-radius:20px;padding:32px;">
        <div style="font-size:13px;font-weight:700;letter-spacing:0.08em;color:#FF5A36;text-transform:uppercase;">UNIFINDER KAMPÜS</div>
        <h1 style="margin:12px 0 8px;font-size:22px;line-height:1.3;">${params.universityName} doğrulaması</h1>
        <p style="margin:0 0 24px;color:#57534E;font-size:15px;line-height:1.6;">
          UniFinder yalnızca doğrulanmış <strong>.edu.tr</strong> öğrencilerine açıktır. ${actionLabel} işlemini tamamlamak için aşağıdaki 6 haneli kodu uygulamaya gir:
        </p>
        <div style="background:#F7F5F0;border:1px dashed #D6D3CD;border-radius:14px;padding:18px;text-align:center;font-size:32px;font-weight:800;letter-spacing:0.28em;color:#14151A;">
          ${params.code}
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:#78716C;">
          Kod 10 dakika geçerlidir. Bu işlemi sen yapmadıysan bu e-postayı yok sayabilirsin.
        </p>
      </div>
    </div>
  `.trim();

  return { subject, html, text };
}

export async function sendOtpEmail(env: AppBindings, params: SendOtpEmailParams): Promise<EmailSendResult> {
  const provider = (env.EMAIL_PROVIDER || 'console').toLowerCase();
  const from = env.EMAIL_FROM || 'UniFinder <noreply@unifinder.app>';
  const { subject, html, text } = buildOtpTemplate(params);

  if (provider === 'brevo') {
    if (!env.BREVO_API_KEY) {
      return { delivered: false, provider: 'brevo', error: 'BREVO_API_KEY tanımlı değil.' };
    }
    const emailMatch = from.match(/<([^>]+)>/);
    const senderEmail = emailMatch?.[1] ?? from;
    const senderName = from.replace(/<[^>]+>/, '').trim() || 'UniFinder';

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: params.to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!res.ok) {
      return { delivered: false, provider: 'brevo', error: `Brevo HTTP ${res.status}` };
    }
    return { delivered: true, provider: 'brevo' };
  }

  if (provider === 'resend') {
    if (!env.RESEND_API_KEY) {
      return { delivered: false, provider: 'resend', error: 'RESEND_API_KEY tanımlı değil.' };
    }
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      return { delivered: false, provider: 'resend', error: `Resend HTTP ${res.status}` };
    }
    return { delivered: true, provider: 'resend' };
  }

  // Yerel geliştirme (console provider)
  console.log(
    JSON.stringify({
      event: 'dev_otp_email',
      to: params.to,
      university: params.universityName,
      purpose: params.purpose,
      code: params.code,
    }),
  );
  return { delivered: true, provider: 'console' };
}
