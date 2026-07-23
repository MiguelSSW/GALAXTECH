// Consultas Cypher para el grafo de Fórmula 1 temporada 2024.
// Ejecutar después de importar los JSON con importacion_f1.cql.

// 1. Pilotos con más Grandes Premios disputados.
MATCH (p:Piloto)-[:PARTICIPO_EN]->(g:GranPremio)
RETURN p.nombre AS piloto, count(g) AS grandes_premios
ORDER BY grandes_premios DESC, piloto ASC;

// 2. Escudería con mayor participación total.
MATCH (e:Escuderia)-[r:CORRIO_EN]->(:GranPremio)
RETURN e.nombre AS escuderia, sum(r.participaciones) AS participaciones
ORDER BY participaciones DESC
LIMIT 1;

// 3. Top pilotos por puntos.
MATCH (p:Piloto)-[r:PARTICIPO_EN]->(:GranPremio)
RETURN p.nombre AS piloto, sum(r.puntos) AS puntos
ORDER BY puntos DESC
LIMIT 10;

// 4. Puntos por escudería.
MATCH (p:Piloto)-[:PERTENECE_A]->(e:Escuderia)
MATCH (p)-[r:PARTICIPO_EN]->(:GranPremio)
RETURN e.nombre AS escuderia, sum(r.puntos) AS puntos
ORDER BY puntos DESC;

// 5. Pilotos con mejores vueltas.
MATCH (p:Piloto)-[r:PARTICIPO_EN]->(g:GranPremio)
WHERE r.vuelta_rapida <> ""
WITH p, g, r, split(r.vuelta_rapida, ":") AS partes
WITH p, g, r, toInteger(partes[0]) * 60000 + toFloat(partes[1]) * 1000 AS vuelta_ms
ORDER BY vuelta_ms ASC
RETURN p.nombre AS piloto, g.nombre AS gran_premio, r.vuelta_rapida AS vuelta_rapida
LIMIT 10;

// 6. Visualización completa del grafo.
MATCH grafo = (p:Piloto)-[:PERTENECE_A|PARTICIPO_EN]->()
RETURN grafo
LIMIT 300;
