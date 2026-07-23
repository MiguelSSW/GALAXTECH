# Documentación paso a paso del proyecto F1 NoSQL 2024

## 1. Propósito del documento

Este documento explica todo el proceso realizado para construir el proyecto de bases de datos NoSQL sobre la temporada 2024 de Fórmula 1. Se describe qué se hizo, por qué se hizo, qué contiene cada archivo, cómo funciona cada bloque de código y cómo se ejecuta el proyecto en MongoDB y Neo4j.

El trabajo final combina dos enfoques NoSQL:

- MongoDB, usado como base de datos documental.
- Neo4j, usado como base de datos orientada a grafos.

La idea principal fue tomar información de Fórmula 1, organizarla primero como documentos JSON y luego transformarla en nodos y relaciones para poder analizar el mismo dominio desde dos modelos diferentes.

## 2. Cambio importante sobre los datos

Inicialmente se generó una versión con datos realistas pero simulados. Después se reemplazaron esos datos por información oficial disponible públicamente de la temporada 2024.

Al usar datos oficiales, el resultado cambió frente a la consigna inicial:

- La temporada contiene 10 escuderías.
- El dataset oficial contiene 24 pilotos con participación en carrera.
- La colección de estadísticas contiene 479 registros.
- No quedan 480 registros porque en el Gran Premio de Australia 2024 hubo 19 participantes oficiales en carrera.

Esto ocurre porque la temporada real tuvo reemplazos de pilotos. Por ejemplo, participaron Oliver Bearman, Franco Colapinto, Liam Lawson y Jack Doohan. Por esa razón, mantener exactamente 20 pilotos y 480 registros ya no sería totalmente fiel a la realidad deportiva.

## 3. Estructura final del proyecto

La carpeta principal creada fue:

```text
Proyecto_F1_NoSQL/
├── insert_f1.js
├── consultas_mongodb.js
├── importacion_f1.cql
├── consultas_neo4j.cql
├── apoc.conf
├── README.md
├── Informe_NoSQL.md
├── DOCUMENTACION_PASO_A_PASO.md
└── export/
    ├── escuderias.json
    ├── pilotos.json
    └── estadisticas_gp.json
```

Cada archivo cumple una función específica dentro del flujo del proyecto.

## 4. Fuente de información utilizada

Para construir la versión oficial se usó Jolpica F1 API, una API pública compatible con el formato histórico de Ergast. Desde allí se tomaron datos de:

- Resultados de carrera.
- Pilotos.
- Constructores o escuderías.
- Posición de salida.
- Posición final.
- Puntos obtenidos.
- Vuelta rápida.
- Tiempos de clasificación Q1, Q2 y Q3 cuando estaban disponibles.

Los datos fueron convertidos a documentos JSON compatibles con MongoDB y luego reutilizados para la importación en Neo4j.

## 5. Base de datos MongoDB

La base de datos usada en el servidor local fue:

```javascript
F1_Temporada2024
```

Se usó este nombre porque en el servidor local ya existía una base con ese nombre. MongoDB en Windows no permitió crear otra base llamada igual pero con diferente combinación de mayúsculas y minúsculas.

Las colecciones creadas fueron:

```text
escuderias
pilotos
estadisticas_gp
```

## 6. Explicación del archivo insert_f1.js

El archivo `insert_f1.js` es el script principal de carga en MongoDB. Su función es crear o reemplazar las colecciones del proyecto e insertar los datos oficiales.

### 6.1 Selección de la base de datos

```javascript
use("F1_Temporada2024");
```

Esta instrucción indica a MongoDB que todas las operaciones siguientes se ejecutarán sobre la base de datos `F1_Temporada2024`.

### 6.2 Limpieza de colecciones

```javascript
db.escuderias.drop();
db.pilotos.drop();
db.estadisticas_gp.drop();
```

Estas líneas eliminan las colecciones si ya existían. Esto permite ejecutar el archivo varias veces sin duplicar datos. Es útil durante pruebas, correcciones o nuevas cargas.

### 6.3 Arreglo de escuderías

```javascript
const escuderias = [ ... ];
```

Este arreglo contiene las 10 escuderías de la temporada 2024. Cada documento tiene:

```javascript
{
  "_id": "RBR",
  "nombre": "Red Bull",
  "pais": "Austria"
}
```

El campo `_id` funciona como identificador corto de la escudería. Por ejemplo:

- `RBR` para Red Bull.
- `FER` para Ferrari.
- `MER` para Mercedes.
- `MCL` para McLaren.

### 6.4 Arreglo de pilotos

```javascript
const pilotos = [ ... ];
```

Este arreglo contiene los pilotos que participaron oficialmente en carreras de la temporada 2024. Cada piloto tiene:

```javascript
{
  "_id": "VER",
  "nombre": "Max Verstappen",
  "nacionalidad": "Dutch",
  "codigo_escuderia": "RBR"
}
```

El campo `codigo_escuderia` conecta al piloto con su escudería. Por ejemplo, Max Verstappen tiene `codigo_escuderia: "RBR"`, por lo tanto pertenece a Red Bull.

### 6.5 Arreglo de estadísticas

```javascript
const estadisticasGp = [ ... ];
```

Este arreglo contiene los resultados oficiales por piloto y Gran Premio. Cada documento representa la participación de un piloto en una carrera.

La estructura usada es:

```javascript
{
  "_id": "01_bahrain_grand_prix_VER",
  "grand_prix": "Bahrain Grand Prix",
  "anio": 2024,
  "piloto_id": "VER",
  "escuderia_id": "RBR",
  "posicion_inicio": 1,
  "posicion_final": 1,
  "tiempo_q1": "1:29.179",
  "tiempo_q2": "1:29.374",
  "tiempo_q3": "1:29.179",
  "vuelta_rapida": "1:32.608",
  "puntos": 26
}
```

Los campos principales son:

- `_id`: identificador único del registro.
- `grand_prix`: nombre del Gran Premio.
- `anio`: año de la temporada.
- `piloto_id`: piloto que participó.
- `escuderia_id`: escudería con la que participó.
- `posicion_inicio`: posición de salida.
- `posicion_final`: posición final oficial.
- `tiempo_q1`, `tiempo_q2`, `tiempo_q3`: tiempos de clasificación.
- `vuelta_rapida`: mejor vuelta del piloto en carrera.
- `puntos`: puntos oficiales obtenidos en esa carrera.

Cuando un piloto no llegó a Q2 o Q3, esos campos pueden quedar vacíos porque oficialmente no existe tiempo en esa sesión.

### 6.6 Inserción de datos

```javascript
db.escuderias.insertMany(escuderias);
db.pilotos.insertMany(pilotos);
db.estadisticas_gp.insertMany(estadisticasGp);
```

Estas instrucciones insertan todos los documentos en sus colecciones correspondientes.

### 6.7 Creación de índices

```javascript
db.pilotos.createIndex({ codigo_escuderia: 1 });
db.estadisticas_gp.createIndex({ piloto_id: 1 });
db.estadisticas_gp.createIndex({ escuderia_id: 1 });
db.estadisticas_gp.createIndex({ grand_prix: 1 });
```

Los índices ayudan a que las búsquedas sean más rápidas. Se crearon índices sobre campos que se usan frecuentemente en consultas:

- `codigo_escuderia`, para encontrar pilotos por equipo.
- `piloto_id`, para consultar resultados por piloto.
- `escuderia_id`, para agrupar resultados por escudería.
- `grand_prix`, para consultar resultados por carrera.

### 6.8 Mensajes finales

```javascript
print("Base de datos F1_Temporada2024 creada correctamente.");
print("Escuderías insertadas: " + db.escuderias.countDocuments());
print("Pilotos insertados: " + db.pilotos.countDocuments());
print("Estadísticas GP insertadas: " + db.estadisticas_gp.countDocuments());
```

Estos mensajes permiten confirmar que la carga se hizo correctamente.

## 7. Ejecución en MongoDB

El script se ejecutó con `mongosh` contra el servidor local:

```bash
mongosh "mongodb://127.0.0.1:27017" Proyecto_F1_NoSQL/insert_f1.js
```

Después de ejecutarlo, se verificó la carga con conteos:

```text
Escuderías: 10
Pilotos: 24
Estadísticas GP: 479
Grandes Premios: 24
```

Esto significa que la base quedó cargada y visible desde la extensión de MongoDB en Visual Studio Code.

## 8. Explicación del archivo consultas_mongodb.js

El archivo `consultas_mongodb.js` contiene consultas para analizar los datos almacenados en MongoDB.

### 8.1 Consulta 1: total de puntos por piloto

```javascript
db.estadisticas_gp.aggregate([
  { $group: { _id: "$piloto_id", total_puntos: { $sum: "$puntos" } } },
  { $lookup: { from: "pilotos", localField: "_id", foreignField: "_id", as: "piloto" } },
  { $unwind: "$piloto" },
  { $project: { _id: 0, piloto_id: "$_id", nombre: "$piloto.nombre", total_puntos: 1 } },
  { $sort: { total_puntos: -1 } }
]);
```

Funcionamiento:

- `$group` agrupa los documentos por piloto.
- `$sum` suma los puntos obtenidos.
- `$lookup` une los resultados con la colección `pilotos`.
- `$unwind` convierte el arreglo del lookup en un objeto.
- `$project` define los campos que se muestran.
- `$sort` ordena de mayor a menor puntaje.

Esta consulta sirve para obtener una tabla de posiciones por piloto.

### 8.2 Consulta 2: pilotos por escudería

Esta consulta parte desde `escuderias` y usa `$lookup` para traer los pilotos relacionados.

```javascript
db.escuderias.aggregate([
  {
    $lookup: {
      from: "pilotos",
      localField: "_id",
      foreignField: "codigo_escuderia",
      as: "pilotos"
    }
  }
]);
```

Funcionamiento:

- `localField: "_id"` toma el código de la escudería.
- `foreignField: "codigo_escuderia"` busca pilotos con ese mismo código.
- `as: "pilotos"` guarda el resultado en un arreglo.

Esta consulta demuestra cómo relacionar documentos entre colecciones.

### 8.3 Consulta 3: mejor vuelta rápida por piloto

Esta consulta busca la mejor vuelta rápida registrada para cada piloto.

Primero filtra documentos con vuelta rápida:

```javascript
{ $match: { vuelta_rapida: { $ne: "" } } }
```

Luego separa el tiempo en minutos y segundos:

```javascript
{ $addFields: { partes_vuelta: { $split: ["$vuelta_rapida", ":"] } } }
```

Después convierte el tiempo a milisegundos para poder compararlo correctamente:

```javascript
vuelta_ms: {
  $add: [
    { $multiply: [{ $toInt: { $arrayElemAt: ["$partes_vuelta", 0] } }, 60000] },
    { $multiply: [{ $toDouble: { $arrayElemAt: ["$partes_vuelta", 1] } }, 1000] }
  ]
}
```

Esto es necesario porque un tiempo como `1:08.900` no debe compararse como texto, sino como valor numérico.

### 8.4 Consulta 4: top 5 pilotos con más puntos

```javascript
db.estadisticas_gp.aggregate([
  { $group: { _id: "$piloto_id", puntos: { $sum: "$puntos" } } },
  { $sort: { puntos: -1 } },
  { $limit: 5 }
]);
```

Esta consulta agrupa por piloto, suma los puntos, ordena de mayor a menor y limita el resultado a cinco registros.

### 8.5 Consulta 5: promedio de puntos por escudería

```javascript
db.estadisticas_gp.aggregate([
  {
    $group: {
      _id: "$escuderia_id",
      puntos_totales: { $sum: "$puntos" },
      promedio_puntos: { $avg: "$puntos" },
      participaciones: { $sum: 1 }
    }
  }
]);
```

Funcionamiento:

- Agrupa resultados por escudería.
- Suma los puntos totales.
- Calcula el promedio de puntos.
- Cuenta cuántas participaciones tuvo la escudería.

### 8.6 Consulta con find()

```javascript
db.estadisticas_gp.find(
  { puntos: { $gt: 0 }, posicion_final: { $lte: 10 } },
  { _id: 0, grand_prix: 1, piloto_id: 1, posicion_final: 1, puntos: 1 }
).sort({ puntos: -1, posicion_final: 1 });
```

Esta consulta usa operadores de comparación:

- `$gt: 0` significa mayor que cero.
- `$lte: 10` significa menor o igual que diez.

El resultado muestra pilotos que terminaron en zona de puntos.

## 9. Archivos JSON de exportación

La carpeta `export/` contiene:

```text
escuderias.json
pilotos.json
estadisticas_gp.json
```

Estos archivos representan la información en formato JSON y sirven para:

- Respaldar la información.
- Revisar los datos fuera de MongoDB.
- Importar la información a Neo4j mediante APOC.

## 10. Explicación del archivo apoc.conf

El archivo `apoc.conf` contiene:

```properties
apoc.import.file.enabled=true
apoc.export.file.enabled=true
apoc.import.file.use_neo4j_config=true
```

Estas propiedades habilitan la lectura y escritura de archivos con APOC en Neo4j.

Significado:

- `apoc.import.file.enabled=true`: permite importar archivos.
- `apoc.export.file.enabled=true`: permite exportar archivos.
- `apoc.import.file.use_neo4j_config=true`: hace que Neo4j use su carpeta `import` como ubicación base de archivos.

## 11. Explicación del archivo importacion_f1.cql

El archivo `importacion_f1.cql` importa los JSON a Neo4j y crea el modelo de grafos.

### 11.1 Restricciones de unicidad

```cypher
CREATE CONSTRAINT piloto_id_unico IF NOT EXISTS FOR (p:Piloto) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT escuderia_id_unico IF NOT EXISTS FOR (e:Escuderia) REQUIRE e.id IS UNIQUE;
CREATE CONSTRAINT gran_premio_unico IF NOT EXISTS FOR (g:GranPremio) REQUIRE (g.nombre, g.anio) IS UNIQUE;
```

Estas restricciones evitan duplicados. Por ejemplo, no puede haber dos nodos `Piloto` con el mismo `id`.

### 11.2 Creación de nodos Escuderia

```cypher
CALL apoc.load.json("file:///escuderias.json") YIELD value
MERGE (e:Escuderia {id: value._id})
SET e.nombre = value.nombre,
    e.pais = value.pais;
```

Funcionamiento:

- `apoc.load.json` lee el archivo JSON.
- `YIELD value` toma cada documento del archivo.
- `MERGE` crea el nodo si no existe.
- `SET` asigna propiedades.

### 11.3 Creación de nodos Piloto

```cypher
CALL apoc.load.json("file:///pilotos.json") YIELD value
MERGE (p:Piloto {id: value._id})
SET p.nombre = value.nombre,
    p.nacionalidad = value.nacionalidad,
    p.codigo_escuderia = value.codigo_escuderia;
```

Cada documento de `pilotos.json` se convierte en un nodo `Piloto`.

### 11.4 Relación PERTENECE_A

```cypher
MATCH (p:Piloto {id: value._id})
MATCH (e:Escuderia {id: value.codigo_escuderia})
MERGE (p)-[:PERTENECE_A]->(e);
```

Esta relación conecta un piloto con su escudería.

Ejemplo conceptual:

```text
(Max Verstappen)-[:PERTENECE_A]->(Red Bull)
```

### 11.5 Creación de nodos GranPremio

```cypher
CALL apoc.load.json("file:///estadisticas_gp.json") YIELD value
MERGE (g:GranPremio {nombre: value.grand_prix, anio: value.anio});
```

Cada Gran Premio se crea como nodo único. Aunque haya muchos pilotos por carrera, `MERGE` evita que se repita el nodo.

### 11.6 Relación PARTICIPO_EN

```cypher
MATCH (p:Piloto {id: value.piloto_id})
MATCH (g:GranPremio {nombre: value.grand_prix, anio: value.anio})
MERGE (p)-[r:PARTICIPO_EN]->(g)
SET r.posicion_inicio = value.posicion_inicio,
    r.posicion_final = value.posicion_final,
    r.tiempo_q1 = value.tiempo_q1,
    r.tiempo_q2 = value.tiempo_q2,
    r.tiempo_q3 = value.tiempo_q3,
    r.vuelta_rapida = value.vuelta_rapida,
    r.puntos = value.puntos;
```

Esta relación guarda las estadísticas del piloto en ese Gran Premio.

Ejemplo conceptual:

```text
(Max Verstappen)-[:PARTICIPO_EN {puntos: 25, posicion_final: 1}]->(Bahrain Grand Prix)
```

### 11.7 Relación CORRIO_EN

```cypher
WITH value.escuderia_id AS escuderia_id,
     value.grand_prix AS grand_prix,
     value.anio AS anio,
     sum(value.puntos) AS puntos,
     count(value) AS participaciones
```

Este bloque agrupa los resultados por escudería y carrera. Así se calcula:

- Cuántos pilotos de la escudería participaron en ese Gran Premio.
- Cuántos puntos sumó la escudería en ese Gran Premio.

Luego se crea la relación:

```cypher
MERGE (e)-[r:CORRIO_EN]->(g)
SET r.participaciones = participaciones,
    r.puntos = puntos;
```

Ejemplo conceptual:

```text
(Ferrari)-[:CORRIO_EN {puntos: 27, participaciones: 2}]->(Monaco Grand Prix)
```

## 12. Explicación del archivo consultas_neo4j.cql

Este archivo contiene consultas para analizar el grafo en Neo4j.

### 12.1 Pilotos con más Grandes Premios

```cypher
MATCH (p:Piloto)-[:PARTICIPO_EN]->(g:GranPremio)
RETURN p.nombre AS piloto, count(g) AS grandes_premios
ORDER BY grandes_premios DESC, piloto ASC;
```

Cuenta en cuántos Grandes Premios participó cada piloto.

### 12.2 Escudería con mayor participación

```cypher
MATCH (e:Escuderia)-[r:CORRIO_EN]->(:GranPremio)
RETURN e.nombre AS escuderia, sum(r.participaciones) AS participaciones
ORDER BY participaciones DESC
LIMIT 1;
```

Suma las participaciones de cada escudería en la temporada.

### 12.3 Top pilotos por puntos

```cypher
MATCH (p:Piloto)-[r:PARTICIPO_EN]->(:GranPremio)
RETURN p.nombre AS piloto, sum(r.puntos) AS puntos
ORDER BY puntos DESC
LIMIT 10;
```

Calcula los pilotos con más puntos dentro del dataset.

### 12.4 Puntos por escudería

```cypher
MATCH (p:Piloto)-[:PERTENECE_A]->(e:Escuderia)
MATCH (p)-[r:PARTICIPO_EN]->(:GranPremio)
RETURN e.nombre AS escuderia, sum(r.puntos) AS puntos
ORDER BY puntos DESC;
```

Relaciona pilotos con escuderías y suma los puntos obtenidos por todos los pilotos de cada equipo.

### 12.5 Pilotos con mejores vueltas

```cypher
MATCH (p:Piloto)-[r:PARTICIPO_EN]->(g:GranPremio)
WHERE r.vuelta_rapida <> ""
WITH p, g, r, split(r.vuelta_rapida, ":") AS partes
WITH p, g, r, toInteger(partes[0]) * 60000 + toFloat(partes[1]) * 1000 AS vuelta_ms
ORDER BY vuelta_ms ASC
RETURN p.nombre AS piloto, g.nombre AS gran_premio, r.vuelta_rapida AS vuelta_rapida
LIMIT 10;
```

Convierte la vuelta rápida a milisegundos para ordenar correctamente los tiempos.

### 12.6 Visualización completa del grafo

```cypher
MATCH grafo = (p:Piloto)-[:PERTENECE_A|PARTICIPO_EN]->()
RETURN grafo
LIMIT 300;
```

Devuelve nodos y relaciones para visualizar el grafo en Neo4j Browser.

## 13. Flujo completo del trabajo

El proceso se realizó así:

1. Se creó la carpeta `Proyecto_F1_NoSQL`.
2. Se generaron las colecciones base para MongoDB.
3. Se reemplazaron los datos simulados por datos oficiales disponibles públicamente.
4. Se crearon los JSON de exportación.
5. Se escribió `insert_f1.js` para cargar MongoDB.
6. Se ejecutó el script en el servidor local de MongoDB.
7. Se verificaron los conteos de documentos.
8. Se escribieron consultas de análisis en MongoDB.
9. Se creó la configuración `apoc.conf`.
10. Se escribió el script Cypher de importación a Neo4j.
11. Se escribieron consultas de análisis en Neo4j.
12. Se actualizaron `README.md` e `Informe_NoSQL.md`.

## 14. Cómo verificar el trabajo en MongoDB

Desde `mongosh`:

```javascript
use("F1_Temporada2024");

db.escuderias.countDocuments();
db.pilotos.countDocuments();
db.estadisticas_gp.countDocuments();
db.estadisticas_gp.distinct("grand_prix").length;
```

Resultados esperados:

```text
10 escuderías
24 pilotos
479 estadísticas
24 Grandes Premios
```

## 15. Cómo verlo en la extensión MongoDB de VS Code

1. Abrir Visual Studio Code.
2. Entrar a la extensión de MongoDB.
3. Refrescar la conexión local.
4. Abrir la base `F1_Temporada2024`.
5. Revisar las colecciones:
   - `escuderias`
   - `pilotos`
   - `estadisticas_gp`

Si no aparece inmediatamente, se debe usar la opción de refrescar en la extensión.

## 16. Cómo continuar hacia Neo4j

Para importar a Neo4j:

1. Copiar los archivos JSON de `Proyecto_F1_NoSQL/export/` a la carpeta `import/` de Neo4j.
2. Configurar APOC con el contenido de `apoc.conf`.
3. Reiniciar Neo4j.
4. Ejecutar `importacion_f1.cql` por bloques.
5. Ejecutar `consultas_neo4j.cql` para analizar el grafo.

## 17. Conclusión general

El proyecto permitió representar la temporada 2024 de Fórmula 1 en dos modelos NoSQL. En MongoDB, los datos se almacenan como documentos organizados en colecciones. En Neo4j, esos mismos datos se transforman en nodos y relaciones para analizar conexiones entre pilotos, escuderías y Grandes Premios.

La parte más importante del trabajo fue pasar de datos simulados a datos oficiales disponibles públicamente. Esto hizo que el proyecto fuera más realista y también obligó a ajustar el modelo, porque la temporada real no tuvo exactamente 20 pilotos participando en todos los Grandes Premios.

En resumen, el proyecto muestra cómo una misma información puede analizarse desde dos perspectivas: una documental, con MongoDB, y otra relacional mediante grafos, con Neo4j.
