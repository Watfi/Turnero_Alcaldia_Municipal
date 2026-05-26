package com.example.Turnero;

import org.junit.jupiter.api.Test;

/**
 * Tests de smoke básicos — no arrancan contexto Spring completo
 * para no requerir MySQL en tiempo de build.
 */
class TurneroApplicationTests {

	@Test
	void contextLoads() {
		// Test de smoke: verifica que el proyecto compila correctamente.
		// Para tests de integración con BD real, use un perfil de test separado.
	}

}
