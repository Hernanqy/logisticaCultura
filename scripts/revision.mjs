import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src");

const extensiones = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
]);

const problemas = [];

function recorrer(carpeta) {
  for (
    const nombre
    of fs.readdirSync(carpeta)
  ) {
    const ruta =
      path.join(carpeta, nombre);

    const stats =
      fs.statSync(ruta);

    if (stats.isDirectory()) {
      recorrer(ruta);
      continue;
    }

    if (
      !extensiones.has(
        path.extname(ruta)
      )
    ) {
      continue;
    }

    const contenido =
      fs.readFileSync(
        ruta,
        "utf8"
      );

    const lineas =
      contenido.split(/\r?\n/);

    lineas.forEach(
      (linea, index) => {
        if (
          linea.includes(
            'href="#"'
          )
        ) {
          problemas.push({
            archivo:
              path.relative(
                process.cwd(),
                ruta
              ),
            linea:
              index + 1,
            tipo:
              "Enlace href=\"#\"",
          });
        }

        if (
          linea.includes("TODO")
        ) {
          problemas.push({
            archivo:
              path.relative(
                process.cwd(),
                ruta
              ),
            linea:
              index + 1,
            tipo: "TODO",
          });
        }

        if (
          linea.includes(
            "Próxima etapa"
          )
        ) {
          problemas.push({
            archivo:
              path.relative(
                process.cwd(),
                ruta
              ),
            linea:
              index + 1,
            tipo:
              "Texto placeholder",
          });
        }
      }
    );
  }
}

console.log("");
console.log(
  "=== REVISION LOGISTICA CULTURA ==="
);
console.log("");

if (!fs.existsSync(root)) {
  console.error(
    "No existe la carpeta src."
  );

  process.exit(1);
}

recorrer(root);

if (
  problemas.length === 0
) {
  console.log(
    "OK: no se encontraron enlaces muertos, TODO ni placeholders conocidos."
  );
} else {
  console.log(
    `Se encontraron ${problemas.length} elemento(s) para revisar:`
  );

  console.log("");

  for (
    const problema
    of problemas
  ) {
    console.log(
      `- ${problema.archivo}:${problema.linea} -> ${problema.tipo}`
    );
  }
}

console.log("");
console.log(
  "Revision de archivos finalizada."
);
console.log("");
