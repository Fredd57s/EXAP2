**Título: API RESTful - Sistema de Alquiler Sakila**

**Nombre del estudiante:** Freddy Jiménez 

**Nombre del proyecto:** API RESTful Segura para Sistema de Alquiler Sakila

**Stack Tecnológico:**

- Node.js
- Express.js
- JSON Web Tokens (JWT)
- Google Auth Library (OAuth 2.0)
- MySQL2 (Driver para conexión con promesas)

**Base de Datos Seleccionada:**

- MySQL (Utilizando la base de datos de prueba Sakila)

**Instrucciones Básicas de Ejecución:**

1. Abrir una terminal en la carpeta raíz del proyecto.
1. Instalar las dependencias necesarias ejecutando el comando: npm install
1. Crear un archivo llamado .env en la raíz del proyecto y configurarlo con las variables requeridas.
1. Levantar el servidor ejecutando el comando: node server.js
1. El servidor indicará por consola el puerto en uso y confirmará la conexión exitosa a la base de datos.

**Variables de Entorno Requeridas:** El archivo .env debe contener estrictamente las siguientes variables para que el sistema funcione correctamente:

PORT=4000 

DB\_HOST=localhost 

DB\_USER=root 

DB\_PASSWORD= 

DB\_NAME=sakila 

JWT\_SECRET=clave\_secreta

GOOGLE\_CLIENT\_ID=id\_de\_google

