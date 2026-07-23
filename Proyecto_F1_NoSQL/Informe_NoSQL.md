# Informe NoSQL - Fórmula 1 Temporada 2024

## Introducción

Este informe presenta el desarrollo de una solución NoSQL aplicada a la temporada 2024 de Fórmula 1. El proyecto integra MongoDB para el almacenamiento documental y Neo4j para el análisis basado en grafos. A diferencia de una versión simulada, los resultados deportivos usados en esta entrega fueron reemplazados por datos oficiales disponibles públicamente.

## Objetivos

- Crear una base de datos documental para la temporada 2024 de Fórmula 1.
- Registrar escuderías, pilotos y resultados oficiales por Gran Premio.
- Consultar la información mediante agregaciones en MongoDB.
- Exportar los datos en formato JSON.
- Importar la información a Neo4j mediante APOC.
- Analizar relaciones entre pilotos, escuderías y Grandes Premios con Cypher.

## Paso 1. Preparación de los datos oficiales

La información fue obtenida desde Jolpica F1 API, una fuente pública compatible con el formato histórico de Ergast. Se usaron resultados de carrera y clasificación para construir los documentos de la colección `estadisticas_gp`.

El dataset oficial contiene 10 escuderías, 24 pilotos que participaron en al menos una carrera y 479 registros de resultados. La cifra no llega a 480 porque en Australia 2024 no participaron 20 autos en carrera.

## Paso 2. Creación de la base en MongoDB

Se creó la base `F1_Temporada2024` con las colecciones `escuderias`, `pilotos` y `estadisticas_gp`. El archivo `insert_f1.js` elimina colecciones anteriores, inserta los datos oficiales y crea índices para consultar por piloto, escudería y Gran Premio.

## Paso 3. Consultas en MongoDB

El archivo `consultas_mongodb.js` incluye consultas con `aggregate()`, `$lookup`, `find()` y operadores de comparación. Estas consultas permiten obtener puntos por piloto, pilotos por escudería, mejores vueltas, top de pilotos y promedio de puntos por escudería.

## Paso 4. Exportación e importación hacia Neo4j

Los archivos JSON ubicados en la carpeta `export/` pueden cargarse en Neo4j mediante APOC. La configuración necesaria se encuentra en `apoc.conf`. El archivo `importacion_f1.cql` usa `MERGE` para crear nodos y relaciones sin duplicar información.

## Paso 5. Consultas en Neo4j

Las consultas Cypher permiten ver pilotos con más participaciones, escuderías con mayor participación, puntos por piloto, puntos por escudería, mejores vueltas y una visualización general del grafo.

## Conclusiones

El proyecto evidencia cómo MongoDB y Neo4j pueden trabajar con el mismo dominio desde perspectivas diferentes. MongoDB resulta adecuado para almacenar resultados deportivos detallados como documentos, mientras que Neo4j permite explorar relaciones entre entidades de forma más visual y conectada. Usar datos oficiales mejora la confiabilidad del análisis y hace que el modelo represente mejor la temporada real.

## Referencias APA 7

Jolpica. (2024). *Jolpica F1 API*. https://api.jolpi.ca/ergast/f1/

MongoDB. (2024). *MongoDB Manual*. https://www.mongodb.com/docs/manual/

Neo4j. (2024). *Neo4j Cypher Manual*. https://neo4j.com/docs/cypher-manual/current/

Neo4j. (2024). *APOC User Guide*. https://neo4j.com/docs/apoc/current/

Formula 1. (2024). *2024 FIA Formula One World Championship race calendar*. https://www.formula1.com/
