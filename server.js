// server.js
// Importa Express para crear la aplicación web
import express from "express";

// Importa CORS para permitir solicitudes desde otros dominios (por ejemplo, desde el frontend)
import cors from "cors";

// Importa los modelos y configuración de Sequelize (ORM para la base de datos)
import db from "./app/models/index.js";

// Importa las rutas de autenticación (signup, signin)
import authRoutes from "./app/routes/auth.routes.js";

// Importa las rutas protegidas por roles de usuario
import userRoutes from "./app/routes/user.routes.js";

// Crea una instancia de la aplicación Express
const app = express();

// Configura las opciones de CORS para permitir acceso desde el frontend en el puerto 8081
const corsOptions = {
  origin: "http://localhost:8081",
};

// Aplica el middleware de CORS a la aplicación
app.use(cors(corsOptions));

// Middleware para analizar solicitudes con cuerpo en formato JSON
app.use(express.json());

// Middleware para analizar solicitudes con cuerpo en formato URL-encoded (formularios)
app.use(express.urlencoded({ extended: true }));

// Ruta simple para probar que el servidor está funcionando
app.get("/", (req, res) => {
  res.json({ message: "Welcome to the Node.js JWT Authentication API." });
});

// Define la ruta base para autenticación: /api/auth/signup y /api/auth/signin
app.use("/api/auth", authRoutes);

// Define la ruta base para pruebas de acceso según el rol del usuario: /api/test/*
app.use("/api/test", userRoutes);

// Define el puerto en el que se ejecutará el servidor. Usa 3000 por defecto si no hay una variable de entorno
const PORT = process.env.PORT || 3000;

// Sincroniza los modelos con la base de datos
db.sequelize.sync({ force: false }).then(async () => {
  console.log("Database synchronized");
  await initial(); // Esperamos a que los roles se creen

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
  }).on('error', (err) => {
    console.error("Error al iniciar el servidor:", err);
  });
}).catch(err => {
  console.error("No se pudo sincronizar la base de datos:", err);
  process.exit(1); // Cerramos con error si la DB falla
});

/**
 * Función para inicializar los roles en la base de datos si no existen.
 * Esto corresponde al paso 18 del procedimiento.
 */
async function initial() {
  try {
    const Role = db.role;
    const count = await Role.count();
    
    if (count === 0) {
      await Role.create({
        id: 1,
        name: "user",
      });

      await Role.create({
        id: 2,
        name: "moderator",
      });

      await Role.create({
        id: 3,
        name: "admin",
      });

      console.log("Roles inicializados correctamente.");
    }
  } catch (error) {
    console.error("Error al inicializar los roles:", error);
  }
}
