// Importación de la temporada F1 2024 desde archivos JSON hacia Neo4j.
// Copiar los JSON a la carpeta import de Neo4j y verificar que APOC esté habilitado.

// Restricciones útiles para evitar duplicados al ejecutar el script varias veces.
CREATE CONSTRAINT piloto_id_unico IF NOT EXISTS FOR (p:Piloto) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT escuderia_id_unico IF NOT EXISTS FOR (e:Escuderia) REQUIRE e.id IS UNIQUE;
CREATE CONSTRAINT gran_premio_unico IF NOT EXISTS FOR (g:GranPremio) REQUIRE (g.nombre, g.anio) IS UNIQUE;

// Crear nodos Escuderia desde escuderias.json.
CALL apoc.load.json("file:///escuderias.json") YIELD value
MERGE (e:Escuderia {id: value._id})
SET e.nombre = value.nombre,
    e.pais = value.pais;

// Crear nodos Piloto desde pilotos.json.
CALL apoc.load.json("file:///pilotos.json") YIELD value
MERGE (p:Piloto {id: value._id})
SET p.nombre = value.nombre,
    p.nacionalidad = value.nacionalidad,
    p.codigo_escuderia = value.codigo_escuderia;

// Crear relación Piloto - PERTENECE_A - Escuderia.
CALL apoc.load.json("file:///pilotos.json") YIELD value
MATCH (p:Piloto {id: value._id})
MATCH (e:Escuderia {id: value.codigo_escuderia})
MERGE (p)-[:PERTENECE_A]->(e);

// Crear nodos GranPremio desde las estadísticas oficiales.
CALL apoc.load.json("file:///estadisticas_gp.json") YIELD value
MERGE (g:GranPremio {nombre: value.grand_prix, anio: value.anio});

// Crear relación Piloto - PARTICIPO_EN - GranPremio con propiedades deportivas oficiales.
CALL apoc.load.json("file:///estadisticas_gp.json") YIELD value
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

// Crear relación Escuderia - CORRIO_EN - GranPremio agregando puntos por carrera.
CALL apoc.load.json("file:///estadisticas_gp.json") YIELD value
WITH value.escuderia_id AS escuderia_id,
     value.grand_prix AS grand_prix,
     value.anio AS anio,
     sum(value.puntos) AS puntos,
     count(value) AS participaciones
MATCH (e:Escuderia {id: escuderia_id})
MATCH (g:GranPremio {nombre: grand_prix, anio: anio})
MERGE (e)-[r:CORRIO_EN]->(g)
SET r.participaciones = participaciones,
    r.puntos = puntos;
