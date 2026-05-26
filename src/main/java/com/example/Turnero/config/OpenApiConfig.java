package com.example.Turnero.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Value("${server.port:8080}")
    private String port;

    @Bean
    public OpenAPI turnerOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Turnero Municipal La Virginia — API")
                .description("""
                    API REST para el sistema de gestión de turnos del Centro de Servicios
                    Municipales de La Virginia, Risaralda.

                    ## Reglas de negocio
                    - **Prioridades**: Discapacidad > Embarazada > Adulto Mayor > Regular
                    - **Aging PQRS**: turnos Regular en servicios PQRS con más de 10 min
                      de espera suben automáticamente a prioridad Adulto Mayor
                    - **Fairness 3:1**: por cada 3 turnos prioritarios (Discapacidad/Embarazada)
                      se intercala 1 turno Regular
                    - **Notificaciones**: el ciudadano recibe SMS/WhatsApp al registrar
                      y al ser llamado
                    """)
                .version("1.0.0")
                .contact(new Contact()
                    .name("Alcaldía de La Virginia")
                    .email("sistemas@lavirginia-risaralda.gov.co"))
                .license(new License()
                    .name("MIT")
                    .url("https://opensource.org/licenses/MIT")))
            .servers(List.of(
                new Server()
                    .url("http://localhost:" + port)
                    .description("Desarrollo local")));
    }
}
