# Microservicio encargado de envíar comprobantes electrónicos a sunat

## ¿Qué es esto?

Este microservicio que se encarga de enviar comprobantes electrónicos al ente encargado de regitrar electronicamente facturas, boletas, guis, notas de crédito y consultas.

## ¿Cómo funciona?

El servicio se encarga de recibir los datos de la API REST, contruyer el xml, forma y enviar atraves de soap o api de sunat.

## ¿Cómo se integra?

El microservicio se integra con otros microservicios como el de almacenamiento de datos y la API REST. El proceso de integración se realiza utilizando servicios de integración continua y entrega de software.

## ¿Cómo se despliega?

El proceso de despliegue se realiza utilizando herramientas como Docker Compose y Kubernetes.

## Herramientas utilizadas

- [Node](https://nodejs.org/en/) Es un entorno de ejecución de JavaScript que permite ejecutar código JavaScript en servidores, desde entornos de desarrollo hasta aplicaciones en producción.

- [Docker](https://www.docker.com/) Es una plataforma de contenedores que permite ejecutar aplicaciones en contenedores.

- [Visual Studio Code](https://code.visualstudio.com/) Es un editor de código abierto diseñado para desarrolladores.

- [Docker Compose](https://docs.docker.com/compose/) Es una herramienta de línea de comandos para crear y administrar aplicaciones y servicios de Docker.

- [Git](https://git-scm.com/) Es un sistema de control de versiones distribuido que permite rastrear cambios en archivos y directorios.

- [Git Hub](https://github.com/) Es un sitio web que permite alojar repositorios de código en línea y colaborar en proyectos.

## ¿Cómo contribuir?

Si deseas contribuir al proyecto, puedes seguir los siguientes pasos:

1.  Clona el proyecto o agrague el ssh al repositorio para contribuir en nuevos cambios [Git Hub - Generador de Resportes](https://github.com/luissince/syssoft-integra-sunat)

    1. Agregue por ssh para la integración

        Generar tu clave ssh para poder contribuir al proyecto.

        ```bash
        ssh-keygen -t rsa -b 4096 -C "tu email"
        ```

        Configuración global del nombre.

        ```bash
        git config --global user.name "John Doe"
        ```

        Configuración global del email.

        ```bash
        git config --global user.email johndoe@example.com
        ```

        Crea una carpeta.

        ```bash
        mkdir syssoft-integra-sunat
        ```

        Moverse a la carpeta.

        ```bash
        cd syssoft-integra-sunat
        ```

        Comando para inicia git.

        ```bash
        git init
        ```

        Comando que agrega la referencia de la rama.

        ```bash
        git remote add origin git@github.com:luissince/syssoft-integra-sunat.git
        ```

        Comando que descarga los archivos al working directory.

        ```bash
        git fetch origin master
        ```

        Comando que une los cambios al staging area.

        ```bash
        git merge origin/master
        ```

    2. Clonar al proyecto

        Al clonar un proyecto no necesitas crear ninguna carpeta.

        ```bash
        git clone https://github.com/luissince/syssoft-integra-sunat.git
        ```

2. Instale las dependencias

    ```bash
    nvm use
    npm install
    ```

3. Configurar las variables de entorno  en el archivo .env

    ```bash
    NODE_ENV=development
    PORT=9000
    APP_URL=http://localhost:9000
    CORS_ORIGIN=*
    ```

4. Ejecutar el servico en modo desarrollo 

    ```bash
    npm run dev   
    ```

5. Desplegar en un contenedor Docker en modo desarrollo

    ```bash
    # Desplegar el contenedor
    docker-compose -f docker-compose.dev.yml up --build -d

    # Detener el contenedor
    docker-compose -f docker-compose.dev.yml down
    ```

6. Ejecutar los tests unitarios
    
    ```bash
    npm run test  
    ```

## Configuración para Ejecutar GitHub Actions para el CI/CD:

Para ejecutar los workflows de GitHub Actions, asegúrate de que tu usuario tenga los privilegios de ejecución necesarios. A continuación, te proporcionamos algunos pasos para empezar:


1. Crea un grupo de Docker:

    ```bash
    sudo groupadd docker
    ```

2. Agrega tu Usuario al Grupo de Docker:

    ```bash
    sudo usermod -aG docker $USER
    ```

3. Aplica los Cambios en el Grupo de Docker:

    ```bash
    newgrp docker
    ```

4. Verifica que tu Usuario esté en el Grupo de Docker:

    ```bash
    groups
    ```

    Asegúrate de que "docker" esté en la lista de grupos.

5. Configuración y Uso del Runner:

    Para iniciar la creación del runner, ve a Settings del proyecto, luego a Actions, Runners, y selecciona "New self-hosted runner".

    Si deseas ejecutar en segundo plano, utiliza los siguientes comandos de configuración:

    ```bash
    sudo ./svc.sh status
    sudo ./svc.sh install
    sudo ./svc.sh start
    sudo ./svc.sh stop
    sudo ./svc.sh uninstall
    ```

    Estos comandos te permiten controlar el runner según sea necesario.