# Proyecto F1 NoSQL - Temporada 2024

## Objetivo

Desarrollar una base de datos documental en MongoDB con datos oficiales de la temporada 2024 de Fórmula 1 y migrar esa información a Neo4j para construir un modelo de grafos entre pilotos, escuderías y Grandes Premios.

## Tecnologías utilizadas

- MongoDB y Mongo Shell.
- Extensión MongoDB para Visual Studio Code.
- MongoDB Compass.
- Neo4j.
- APOC.
- Cypher.
- Jolpica F1 API como fuente pública compatible con Ergast.

## Estructura del proyecto

```text
Proyecto_F1_NoSQL/
├── insert_f1.js
├── consultas_mongodb.js
├── importacion_f1.cql
├── consultas_neo4j.cql
├── apoc.conf
├── README.md
├── Informe_NoSQL.md
└── export/
    ├── escuderias.json
    ├── pilotos.json
    └── estadisticas_gp.json
```

## Datos oficiales incluidos

El proyecto contiene 10 escuderías, 24 pilotos con participación oficial en carrera y 479 registros de resultados. No son 480 registros porque en el Gran Premio de Australia 2024 Williams participó oficialmente con un solo monoplaza en carrera.

Los campos de estadísticas se basan en resultados oficiales disponibles: posición de salida, posición final, puntos, vuelta rápida y tiempos Q1/Q2/Q3 cuando existen para el piloto.

## Cómo importar MongoDB

Ejecutar:

```bash
mongosh "mongodb://127.0.0.1:27017/F1_Temporada2024" insert_f1.js
```

También puede ejecutarse desde la extensión MongoDB de Visual Studio Code abriendo `insert_f1.js` y enviándolo al playground conectado al servidor local.

## Cómo exportar JSON

### Desde MongoDB Compass

1. Abrir la base `F1_Temporada2024`.
2. Entrar a cada colección.
3. Seleccionar **Export Collection**.
4. Elegir formato JSON.
5. Guardar los archivos como `escuderias.json`, `pilotos.json` y `estadisticas_gp.json`.

### Con mongoexport

```bash
mongoexport --db=F1_Temporada2024 --collection=escuderias --out=export/escuderias.json --jsonArray
mongoexport --db=F1_Temporada2024 --collection=pilotos --out=export/pilotos.json --jsonArray
mongoexport --db=F1_Temporada2024 --collection=estadisticas_gp --out=export/estadisticas_gp.json --jsonArray
```

## Cómo configurar APOC

Copiar el contenido de `apoc.conf` en la configuración de Neo4j y reiniciar el servicio:

```properties
apoc.import.file.enabled=true
apoc.export.file.enabled=true
apoc.import.file.use_neo4j_config=true
```

Después, copiar los tres archivos JSON de `export/` a la carpeta `import/` de Neo4j.

## Cómo importar Neo4j

Ejecutar `importacion_f1.cql` por bloques en Neo4j Browser. El script crea nodos `Piloto`, `Escuderia` y `GranPremio`, además de las relaciones `PERTENECE_A`, `PARTICIPO_EN` y `CORRIO_EN`.

## Cómo ejecutar consultas

- MongoDB: ejecutar `consultas_mongodb.js`.
- Neo4j: ejecutar `consultas_neo4j.cql`.

## Conclusiones

MongoDB permite almacenar los resultados oficiales como documentos flexibles, mientras que Neo4j facilita analizar relaciones entre pilotos, equipos y carreras. El uso de datos oficiales mejora la calidad académica del proyecto y muestra con más claridad las diferencias entre el modelo documental y el modelo de grafos.
