package com.example.Turnero.service.impl;

import com.example.Turnero.entity.Turno;
import com.example.Turnero.service.NotificacionService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;
import java.time.format.DateTimeFormatter;

/**
 * Servicio de notificaciones por <b>correo electrónico</b> vía Gmail SMTP.
 *
 * <h3>Configuración</h3>
 * <ul>
 *   <li>Proveedor: Gmail (smtp.gmail.com:587, TLS)</li>
 *   <li>Autenticación: App Password (no la contraseña normal de Gmail)</li>
 *   <li>Remitente: {@code Alcaldía La Virginia - Sistema de Turnos <retirqdo@gmail.com>}</li>
 * </ul>
 *
 * <h3>Modo demo automático</h3>
 * Si {@code GMAIL_APP_PASSWORD} no está definido, el servicio imprime el asunto
 * y el destinatario en el log sin intentar conectar a Gmail. La aplicación
 * funciona con normalidad.
 *
 * <h3>Envío asíncrono</h3>
 * Los métodos están anotados con {@code @Async} para que el envío del correo
 * no bloquee la respuesta HTTP al ciudadano en el kiosco.
 * Requiere {@code @EnableAsync} en la clase principal o en una {@code @Configuration}.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificacionServiceImpl implements NotificacionService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:retirqdo@gmail.com}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.mail.from-name:Alcaldía La Virginia - Sistema de Turnos}")
    private String fromName;

    private static final DateTimeFormatter FORMATO_HORA =
            DateTimeFormatter.ofPattern("hh:mm a");

    // ─── Interfaz pública ─────────────────────────────────────────────────────

    @Override
    @Async
    public void notificarTurnoGenerado(Turno turno) {
        String asunto = "🎫 Su turno " + turno.getNumeroTurno() + " fue asignado — Alcaldía La Virginia";
        String html   = buildEmailTurnoAsignado(turno);
        enviar(turno.getCorreo(), asunto, html, "TURNO_GENERADO", turno.getNumeroTurno());
    }

    @Override
    @Async
    public void notificarTurnoLlamado(Turno turno) {
        String asunto = "📢 ¡Es su turno! " + turno.getNumeroTurno() + " — acérquese a ventanilla";
        String html   = buildEmailTurnoLlamado(turno);
        enviar(turno.getCorreo(), asunto, html, "TURNO_LLAMADO", turno.getNumeroTurno());
    }

    @Override
    @Async
    public void notificarTurnoCancelado(Turno turno) {
        String asunto = "❌ Turno " + turno.getNumeroTurno() + " cancelado — Alcaldía La Virginia";
        String html   = buildEmailTurnoCancelado(turno);
        enviar(turno.getCorreo(), asunto, html, "TURNO_CANCELADO", turno.getNumeroTurno());
    }

    // ─── Envío ────────────────────────────────────────────────────────────────

    private void enviar(String destinatario, String asunto, String html,
                        String tipo, String turnoNum) {
        if (!estaConfigurado()) {
            log.info("📧 [DEMO] {} | Turno={} | Para={} | Asunto: {}",
                    tipo, turnoNum, destinatario, asunto);
            log.warn("⚠️  GMAIL_APP_PASSWORD no configurado — correo no enviado. " +
                     "Defina la variable de entorno para activar notificaciones reales.");
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(new InternetAddress(mailUsername, fromName, "UTF-8"));
            helper.setTo(destinatario);
            helper.setSubject(asunto);
            helper.setText(html, true); // true = isHtml

            mailSender.send(message);
            log.info("✅ Email enviado | tipo={} | turno={} | para={}", tipo, turnoNum, destinatario);

        } catch (MessagingException | UnsupportedEncodingException e) {
            log.error("❌ Error enviando email {} (turno={}): {}", tipo, turnoNum, e.getMessage(), e);
        }
    }

    private boolean estaConfigurado() {
        return mailPassword != null && !mailPassword.isBlank();
    }

    // ─── Templates HTML ───────────────────────────────────────────────────────

    /**
     * Email 1: Turno asignado — llega al registrar en el kiosco.
     * Incluye número de turno, secretaría, servicio, posición en cola y tiempo estimado.
     */
    private String buildEmailTurnoAsignado(Turno turno) {
        String color      = turno.getServicio().getSecretaria().getColorPrimario();
        String secretaria = turno.getServicio().getSecretaria().getNombre();
        String servicio   = turno.getServicio().getNombre();
        String numero     = turno.getNumeroTurno();
        String nombre     = turno.getNombreCiudadano();
        String prioridad  = turno.getPrioridad().getDescripcion();
        String hora       = turno.getFechaCreacion().format(FORMATO_HORA);
        int    posicion   = 1;
        String tiempoEst  = estimarTiempo(posicion);

        return """
            <!DOCTYPE html>
            <html lang="es">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Turno Asignado</title>
            </head>
            <body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;">

              <!-- Wrapper -->
              <table width="100%%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 16px;">
                <tr><td align="center">
                  <table width="600" cellpadding="0" cellspacing="0"
                         style="background:#ffffff;border-radius:16px;overflow:hidden;
                                box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:600px;width:100%%;">

                    <!-- Header -->
                    <tr>
                      <td style="background:%s;padding:32px 40px;text-align:center;">
                        <p style="margin:0 0 4px;color:rgba(255,255,255,0.8);
                                  font-size:13px;letter-spacing:2px;text-transform:uppercase;">
                          Municipio de La Virginia — Risaralda
                        </p>
                        <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;">
                          Alcaldía de La Virginia
                        </h1>
                        <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">
                          Sistema de Turnos Municipales
                        </p>
                      </td>
                    </tr>

                    <!-- Saludo -->
                    <tr>
                      <td style="padding:32px 40px 0;">
                        <p style="margin:0;font-size:16px;color:#374151;">
                          Hola, <strong>%s</strong>
                        </p>
                        <p style="margin:8px 0 0;font-size:15px;color:#6b7280;">
                          Su turno ha sido registrado exitosamente. A continuación encontrará
                          los detalles de su atención.
                        </p>
                      </td>
                    </tr>

                    <!-- Número de turno (destacado) -->
                    <tr>
                      <td style="padding:28px 40px;">
                        <table width="100%%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="background:%s;border-radius:12px;padding:24px;text-align:center;">
                              <p style="margin:0 0 6px;color:rgba(255,255,255,0.8);
                                        font-size:12px;letter-spacing:3px;text-transform:uppercase;">
                                Su número de turno
                              </p>
                              <p style="margin:0;color:#ffffff;font-size:52px;
                                        font-weight:900;letter-spacing:4px;line-height:1;">
                                %s
                              </p>
                              <p style="margin:8px 0 0;color:rgba(255,255,255,0.75);font-size:13px;">
                                Registrado a las %s
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>

                    <!-- Detalles -->
                    <tr>
                      <td style="padding:0 40px 28px;">
                        <table width="100%%" cellpadding="0" cellspacing="0"
                               style="border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
                          <tr style="background:#f9fafb;">
                            <td colspan="2" style="padding:12px 20px;
                                font-size:12px;font-weight:700;color:#6b7280;
                                letter-spacing:1px;text-transform:uppercase;
                                border-bottom:1px solid #e5e7eb;">
                              Información de la atención
                            </td>
                          </tr>
                          %s
                          %s
                          %s
                          %s
                        </table>
                      </td>
                    </tr>

                    <!-- Cola y tiempo -->
                    <tr>
                      <td style="padding:0 40px 28px;">
                        <table width="100%%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td width="48%%" style="background:#fef3c7;border-radius:10px;
                                                   padding:16px;text-align:center;
                                                   margin-right:4%%;">
                              <p style="margin:0 0 4px;font-size:28px;font-weight:800;color:#d97706;">
                                %s
                              </p>
                              <p style="margin:0;font-size:12px;color:#92400e;">
                                Posición en cola
                              </p>
                            </td>
                            <td width="4%%"></td>
                            <td width="48%%" style="background:#dbeafe;border-radius:10px;
                                                   padding:16px;text-align:center;">
                              <p style="margin:0 0 4px;font-size:28px;font-weight:800;color:#1d4ed8;">
                                %s
                              </p>
                              <p style="margin:0;font-size:12px;color:#1e40af;">
                                Tiempo estimado
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>

                    <!-- Aviso -->
                    <tr>
                      <td style="padding:0 40px 28px;">
                        <table width="100%%" cellpadding="0" cellspacing="0"
                               style="background:#f0fdf4;border-left:4px solid %s;
                                      border-radius:0 8px 8px 0;padding:16px;">
                          <tr>
                            <td>
                              <p style="margin:0;font-size:14px;color:#166534;font-weight:600;">
                                ✅ Le avisaremos cuando sea llamado
                              </p>
                              <p style="margin:4px 0 0;font-size:13px;color:#15803d;">
                                Recibirá otro correo electrónico en esta dirección en el momento
                                en que el operador lo llame a ventanilla. Por favor permanezca
                                atento a sus notificaciones.
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background:#1f2937;padding:24px 40px;text-align:center;">
                        <p style="margin:0 0 6px;color:#9ca3af;font-size:12px;">
                          Alcaldía de La Virginia &nbsp;·&nbsp; Risaralda, Colombia
                        </p>
                        <p style="margin:0;color:#6b7280;font-size:11px;">
                          Este es un mensaje automático, por favor no responda a este correo.
                        </p>
                      </td>
                    </tr>

                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """.formatted(
                color, nombre, color, numero, hora,
                fila("Dependencia", secretaria, color),
                fila("Servicio",    servicio,   color),
                fila("Prioridad",   prioridad,  color),
                fila("Estado",      "⏳ Esperando turno", color),
                posicion,
                tiempoEst,
                color
            );
    }

    /**
     * Email 2: Turno llamado — llega cuando el operador presiona "Llamar siguiente".
     * Diseño urgente con llamado a la acción inmediato.
     */
    private String buildEmailTurnoLlamado(Turno turno) {
        String colorUrgente = "#d97706"; // ámbar urgente
        String secretaria   = turno.getServicio().getSecretaria().getNombre();
        String servicio     = turno.getServicio().getNombre();
        String numero       = turno.getNumeroTurno();
        String nombre       = turno.getNombreCiudadano();
        String horaLlamado  = turno.getFechaLlamado() != null
                              ? turno.getFechaLlamado().format(FORMATO_HORA)
                              : "ahora";

        return """
            <!DOCTYPE html>
            <html lang="es">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>¡Es su turno!</title>
            </head>
            <body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;">

              <table width="100%%" cellpadding="0" cellspacing="0"
                     style="background:#f3f4f6;padding:32px 16px;">
                <tr><td align="center">
                  <table width="600" cellpadding="0" cellspacing="0"
                         style="background:#ffffff;border-radius:16px;overflow:hidden;
                                box-shadow:0 4px 24px rgba(0,0,0,0.10);max-width:600px;width:100%%;">

                    <!-- Header urgente -->
                    <tr>
                      <td style="background:linear-gradient(135deg,#d97706,#f59e0b);
                                 padding:36px 40px;text-align:center;">
                        <!-- Ícono de alerta -->
                        <div style="width:72px;height:72px;background:rgba(255,255,255,0.2);
                                    border-radius:50%%;margin:0 auto 16px;display:inline-block;
                                    line-height:72px;font-size:36px;">
                          📢
                        </div>
                        <h1 style="margin:0;color:#ffffff;font-size:36px;
                                   font-weight:900;letter-spacing:-0.5px;">
                          ¡ES SU TURNO!
                        </h1>
                        <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:16px;">
                          Por favor acérquese a ventanilla <strong>ahora</strong>
                        </p>
                      </td>
                    </tr>

                    <!-- Número grande -->
                    <tr>
                      <td style="padding:32px 40px 20px;text-align:center;">
                        <p style="margin:0 0 8px;font-size:14px;color:#6b7280;
                                  letter-spacing:2px;text-transform:uppercase;">
                          Su número de turno
                        </p>
                        <p style="margin:0;font-size:72px;font-weight:900;
                                  color:#d97706;letter-spacing:6px;line-height:1;">
                          %s
                        </p>
                        <p style="margin:8px 0 0;font-size:13px;color:#9ca3af;">
                          Llamado a las %s
                        </p>
                      </td>
                    </tr>

                    <!-- Datos de atención -->
                    <tr>
                      <td style="padding:0 40px 28px;">
                        <table width="100%%" cellpadding="0" cellspacing="0"
                               style="border:2px solid #fde68a;border-radius:12px;overflow:hidden;">
                          <tr style="background:#fffbeb;">
                            <td colspan="2"
                                style="padding:12px 20px;font-size:12px;font-weight:700;
                                       color:#92400e;letter-spacing:1px;text-transform:uppercase;
                                       border-bottom:1px solid #fde68a;">
                              Dónde dirigirse
                            </td>
                          </tr>
                          %s
                          %s
                        </table>
                      </td>
                    </tr>

                    <!-- Mensaje de urgencia -->
                    <tr>
                      <td style="padding:0 40px 28px;">
                        <table width="100%%" cellpadding="0" cellspacing="0"
                               style="background:#fef2f2;border-left:4px solid #ef4444;
                                      border-radius:0 8px 8px 0;padding:16px;">
                          <tr>
                            <td>
                              <p style="margin:0;font-size:14px;color:#991b1b;font-weight:700;">
                                ⚠️ Atención importante
                              </p>
                              <p style="margin:6px 0 0;font-size:13px;color:#b91c1c;">
                                Si no se presenta en los próximos <strong>5 minutos</strong>,
                                su turno podrá ser reasignado y deberá solicitar uno nuevo en el kiosco.
                              </p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>

                    <!-- Saludo al ciudadano -->
                    <tr>
                      <td style="padding:0 40px 32px;text-align:center;">
                        <p style="margin:0;font-size:15px;color:#374151;">
                          Esperamos brindarle la mejor atención, <strong>%s</strong>.
                        </p>
                        <p style="margin:6px 0 0;font-size:13px;color:#6b7280;">
                          Gracias por elegirnos. Municipio de La Virginia.
                        </p>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background:#1f2937;padding:24px 40px;text-align:center;">
                        <p style="margin:0 0 6px;color:#9ca3af;font-size:12px;">
                          Alcaldía de La Virginia &nbsp;·&nbsp; Risaralda, Colombia
                        </p>
                        <p style="margin:0;color:#6b7280;font-size:11px;">
                          Este es un mensaje automático, por favor no responda a este correo.
                        </p>
                      </td>
                    </tr>

                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """.formatted(
                numero, horaLlamado,
                fila("Dependencia", secretaria, colorUrgente),
                fila("Servicio",    servicio,   colorUrgente),
                nombre
            );
    }

    /**
     * Email 3: Turno cancelado — diseño sobrio/neutro.
     */
    private String buildEmailTurnoCancelado(Turno turno) {
        return """
            <!DOCTYPE html>
            <html lang="es">
            <head><meta charset="UTF-8"><title>Turno cancelado</title></head>
            <body style="margin:0;padding:0;background:#f3f4f6;
                         font-family:'Segoe UI',Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0"
                     style="background:#f3f4f6;padding:32px 16px;">
                <tr><td align="center">
                  <table width="600" cellpadding="0" cellspacing="0"
                         style="background:#fff;border-radius:16px;overflow:hidden;
                                box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:600px;width:100%%;">
                    <tr>
                      <td style="background:#6b7280;padding:28px 40px;text-align:center;">
                        <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">
                          Turno Cancelado
                        </h1>
                        <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">
                          Alcaldía de La Virginia — Sistema de Turnos
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:32px 40px;text-align:center;">
                        <p style="margin:0 0 16px;font-size:40px;font-weight:900;
                                  color:#6b7280;letter-spacing:3px;">
                          %s
                        </p>
                        <p style="margin:0;font-size:15px;color:#374151;">
                          Hola <strong>%s</strong>, su turno fue cancelado.<br>
                          Si lo necesita, puede solicitar un nuevo turno en el kiosco de atención.
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="background:#1f2937;padding:20px 40px;text-align:center;">
                        <p style="margin:0;color:#6b7280;font-size:11px;">
                          Alcaldía de La Virginia · Risaralda, Colombia ·
                          Mensaje automático, no responder.
                        </p>
                      </td>
                    </tr>
                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """.formatted(turno.getNumeroTurno(), turno.getNombreCiudadano());
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    /** Genera una fila <tr> de la tabla de detalles con borde de color */
    private String fila(String etiqueta, String valor, String color) {
        return """
            <tr>
              <td style="padding:12px 20px;font-size:13px;color:#6b7280;
                         border-bottom:1px solid #f3f4f6;width:40%%;">%s</td>
              <td style="padding:12px 20px;font-size:14px;font-weight:600;
                         color:#111827;border-bottom:1px solid #f3f4f6;">%s</td>
            </tr>
            """.formatted(etiqueta, valor);
    }

    /** Estima el tiempo de espera en base a la posición de la cola (~3 min por turno) */
    private String estimarTiempo(int posicion) {
        if (posicion <= 0) return "~3 min";
        int minutos = posicion * 3;
        if (minutos < 60) return "~" + minutos + " min";
        return "~" + (minutos / 60) + " h " + (minutos % 60) + " min";
    }
}
