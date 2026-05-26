package com.example.Turnero.service;

import com.example.Turnero.entity.Turno;

/**
 * Contrato para envío de notificaciones al celular del ciudadano.
 *
 * <p>La implementación por defecto ({@link impl.NotificacionServiceImpl}) registra
 * los mensajes en el log. Para producción, reemplazarla con una integración real
 * a Twilio SMS, WhatsApp Business API o Firebase Cloud Messaging.</p>
 */
public interface NotificacionService {

    /**
     * Notifica al ciudadano que su turno fue generado exitosamente.
     *
     * @param turno turno recién creado
     */
    void notificarTurnoGenerado(Turno turno);

    /**
     * Notifica al ciudadano que su turno está siendo llamado.
     *
     * @param turno turno en estado EN_ATENCION
     */
    void notificarTurnoLlamado(Turno turno);

    /**
     * Notifica al ciudadano que su turno fue cancelado.
     *
     * @param turno turno cancelado
     */
    void notificarTurnoCancelado(Turno turno);
}
