// Consultas MongoDB para la base de datos F1_Temporada2024.
// Ejecutar después de cargar insert_f1.js en Mongo Shell, MongoDB Compass o la extensión MongoDB de VS Code.

use("F1_Temporada2024");

// Consulta 1: total de puntos por piloto.
db.estadisticas_gp.aggregate([
  { $group: { _id: "$piloto_id", total_puntos: { $sum: "$puntos" } } },
  { $lookup: { from: "pilotos", localField: "_id", foreignField: "_id", as: "piloto" } },
  { $unwind: "$piloto" },
  { $project: { _id: 0, piloto_id: "$_id", nombre: "$piloto.nombre", total_puntos: 1 } },
  { $sort: { total_puntos: -1 } }
]);

// Consulta 2: pilotos por escudería usando lookup.
db.escuderias.aggregate([
  {
    $lookup: {
      from: "pilotos",
      localField: "_id",
      foreignField: "codigo_escuderia",
      as: "pilotos"
    }
  },
  {
    $project: {
      _id: 0,
      escuderia_id: "$_id",
      escuderia: "$nombre",
      pais: 1,
      pilotos: "$pilotos.nombre"
    }
  },
  { $sort: { escuderia: 1 } }
]);

// Consulta 3: mejor vuelta rápida por piloto.
db.estadisticas_gp.aggregate([
  { $match: { vuelta_rapida: { $ne: "" } } },
  { $addFields: { partes_vuelta: { $split: ["$vuelta_rapida", ":"] } } },
  {
    $addFields: {
      vuelta_ms: {
        $add: [
          { $multiply: [{ $toInt: { $arrayElemAt: ["$partes_vuelta", 0] } }, 60000] },
          { $multiply: [{ $toDouble: { $arrayElemAt: ["$partes_vuelta", 1] } }, 1000] }
        ]
      }
    }
  },
  { $sort: { piloto_id: 1, vuelta_ms: 1 } },
  {
    $group: {
      _id: "$piloto_id",
      mejor_vuelta: { $first: "$vuelta_rapida" },
      grand_prix: { $first: "$grand_prix" },
      vuelta_ms: { $first: "$vuelta_ms" }
    }
  },
  { $lookup: { from: "pilotos", localField: "_id", foreignField: "_id", as: "piloto" } },
  { $unwind: "$piloto" },
  { $sort: { vuelta_ms: 1 } },
  { $project: { _id: 0, piloto: "$piloto.nombre", grand_prix: 1, mejor_vuelta: 1 } }
]);

// Consulta 4: top 5 pilotos con más puntos.
db.estadisticas_gp.aggregate([
  { $group: { _id: "$piloto_id", puntos: { $sum: "$puntos" } } },
  { $sort: { puntos: -1 } },
  { $limit: 5 },
  { $lookup: { from: "pilotos", localField: "_id", foreignField: "_id", as: "piloto" } },
  { $unwind: "$piloto" },
  { $project: { _id: 0, piloto: "$piloto.nombre", puntos: 1 } }
]);

// Consulta 5: promedio de puntos por escudería.
db.estadisticas_gp.aggregate([
  {
    $group: {
      _id: "$escuderia_id",
      puntos_totales: { $sum: "$puntos" },
      promedio_puntos: { $avg: "$puntos" },
      participaciones: { $sum: 1 }
    }
  },
  { $lookup: { from: "escuderias", localField: "_id", foreignField: "_id", as: "escuderia" } },
  { $unwind: "$escuderia" },
  {
    $project: {
      _id: 0,
      escuderia: "$escuderia.nombre",
      puntos_totales: 1,
      promedio_puntos: { $round: ["$promedio_puntos", 2] },
      participaciones: 1
    }
  },
  { $sort: { puntos_totales: -1 } }
]);

// Consulta con find() y operadores de comparación.
db.estadisticas_gp.find(
  { puntos: { $gt: 0 }, posicion_final: { $lte: 10 } },
  { _id: 0, grand_prix: 1, piloto_id: 1, posicion_final: 1, puntos: 1 }
).sort({ puntos: -1, posicion_final: 1 });
