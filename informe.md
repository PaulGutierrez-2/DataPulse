# Práctica servidor web

## 1. Título

**Aplicación de la arquitectura de microservicios en el proyecto DataPulse para el procesamiento y visualización automática de datos**

## 2. Tiempo de duración

**240 minutos** (4 horas)

## 3. Fundamentos

La arquitectura de microservicios es un estilo arquitectónico que propone dividir una aplicación en múltiples servicios pequeños, independientes y autónomos, donde cada uno cumple una responsabilidad específica dentro del sistema. A diferencia de una arquitectura monolítica, los microservicios permiten desarrollar, desplegar y escalar cada componente de manera independiente, mejorando la mantenibilidad, la escalabilidad y la resiliencia del sistema.

En el proyecto **DataPulse**, esta arquitectura se aplica mediante la separación clara de responsabilidades en tres microservicios principales: **Gateway**, **Auth** y **Dataset**. Cada uno de ellos se ejecuta en su propio contenedor Docker y se comunica con los demás a través de protocolos HTTP/REST.

El **API Gateway** actúa como punto único de entrada al sistema. Su función es recibir las solicitudes del cliente (frontend o usuario), redirigirlas al microservicio correspondiente y centralizar aspectos transversales como el enrutamiento, la seguridad y el control de acceso. Esto evita que el cliente tenga que conocer la ubicación o el detalle interno de cada microservicio.

El microservicio **Auth** es responsable de la autenticación y autorización de los usuarios. Este servicio gestiona credenciales, tokens y validaciones de acceso, asegurando que solo usuarios autorizados puedan interactuar con los recursos del sistema. De esta manera, la seguridad se desacopla del resto de la lógica de negocio.

El microservicio **Dataset** se encarga del núcleo funcional de DataPulse: la carga de archivos CSV o XLSX, el procesamiento de datos, la detección automática de patrones y la generación de información estructurada para la construcción de dashboards interactivos. Este servicio puede evolucionar o escalar de forma independiente sin afectar a los demás.

Un componente clave en esta arquitectura es el **servicio descubridor**, implementado con **Eureka Server**. El descubridor permite que los microservicios se registren dinámicamente y puedan encontrarse entre sí sin necesidad de configuraciones estáticas de direcciones IP o puertos. Esto facilita el despliegue en entornos dinámicos como Docker.

Finalmente, el uso de **Docker y Docker Compose** permite orquestar todos los servicios, incluyendo la base de datos y Eureka, garantizando entornos reproducibles, aislados y fáciles de desplegar. Esta combinación de microservicios, descubrimiento de servicios y contenedores constituye una solución moderna y alineada con prácticas profesionales actuales.

*Figura 3-1. Arquitectura general de microservicios de DataPulse.*

## 4. Conocimientos previos

Para realizar esta práctica el estudiante necesita tener claros los siguientes temas:

* Conceptos básicos de arquitectura de microservicios.
* Uso de comandos Linux básicos.
* Manejo de navegador web.
* Conocimientos básicos de HTTP y REST.
* Fundamentos de Docker y contenedores.
* Nociones básicas de bases de datos.

## 5. Objetivos a alcanzar

* Aplicar el modelo de arquitectura de microservicios en un proyecto práctico.
* Implementar la separación de responsabilidades entre servicios.
* Desplegar microservicios de forma independiente usando Docker.
* Configurar un servicio descubridor con Eureka.
* Implementar un API Gateway como punto de entrada al sistema.
* Consumir servicios REST entre microservicios.

## 6. Equipo necesario

* Computador con sistema operativo Windows, Linux o macOS.
* Docker instalado (versión 20.x o superior).
* Docker Compose.
* Navegador web actualizado.
* Editor de código (VS Code, IntelliJ IDEA u otro).

## 7. Material de apoyo

* Documentación oficial de Docker.
* Documentación de Spring Boot y Spring Cloud.
* Guía de la asignatura PIENSA.
* Cheat Sheet de comandos Linux.
* Documentación de Eureka Server.

## 9. Resultados esperados

Al finalizar la práctica se espera que:

* Los microservicios se encuentren desplegados en contenedores Docker.
* Todos los servicios estén registrados correctamente en Eureka.
* El API Gateway enrute las peticiones de forma correcta.
* Sea posible autenticarse mediante el microservicio Auth.
* El microservicio Dataset permita subir archivos y procesarlos correctamente.
* El sistema funcione de forma integrada y desacoplada.

*Figura 9-1. Panel de Eureka con servicios registrados.*

*Figura 9-2. Resultado final del sistema DataPulse en ejecución.*

## 10. Bibliografía

* Newman, S. (2021). *Building Microservices*. O’Reilly Media.
* Pahl, C. (2015). Containerization and the PaaS cloud. *IEEE Cloud Computing*.
* Docker Inc. (2024). *Docker Documentation*.
* Spring. (2024). *Spring Cloud Netflix Eureka Documentation*.
