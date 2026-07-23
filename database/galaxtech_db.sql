-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: galaxtech_db
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `ingenieros`
--

DROP TABLE IF EXISTS `ingenieros`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ingenieros` (
  `id_ingeniero` varchar(50) NOT NULL,
  `nombre` varchar(225) NOT NULL,
  `nivel` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  PRIMARY KEY (`id_ingeniero`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ingenieros`
--

LOCK TABLES `ingenieros` WRITE;
/*!40000 ALTER TABLE `ingenieros` DISABLE KEYS */;
INSERT INTO `ingenieros` VALUES ('ma28694','miguel','admin','1234'),('ny55223','nelly','campo','1234'),('zm54223','zayda','inventarios','1234');
/*!40000 ALTER TABLE `ingenieros` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventario_total`
--

DROP TABLE IF EXISTS `inventario_total`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventario_total` (
  `id_inventario` int NOT NULL AUTO_INCREMENT,
  `id_producto` int NOT NULL,
  `serie` varchar(50) NOT NULL,
  `fecha_recepcion` date NOT NULL,
  `categoria_reporte` varchar(50) NOT NULL,
  `id_proveedor` int NOT NULL,
  `estado` enum('Buen estado','Mal estado','Nuevo','Rehuso') NOT NULL,
  `hostname` varchar(50) DEFAULT NULL,
  `ticket_asignacion` varchar(50) DEFAULT NULL,
  `ticket_bodega` varchar(50) DEFAULT NULL,
  `entregado_a_usuario` varchar(50) DEFAULT NULL,
  `fecha_asignacion` date DEFAULT NULL,
  `id_user` varchar(50) DEFAULT NULL,
  `id_ingeniero` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id_inventario`),
  UNIQUE KEY `serie` (`serie`),
  KEY `id_producto` (`id_producto`),
  KEY `id_user` (`id_user`),
  KEY `id_proveedor` (`id_proveedor`),
  KEY `id_ingeniero` (`id_ingeniero`),
  CONSTRAINT `inventario_total_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  CONSTRAINT `inventario_total_ibfk_2` FOREIGN KEY (`id_user`) REFERENCES `usuarios` (`id_user`),
  CONSTRAINT `inventario_total_ibfk_3` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`),
  CONSTRAINT `inventario_total_ibfk_4` FOREIGN KEY (`id_ingeniero`) REFERENCES `ingenieros` (`id_ingeniero`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventario_total`
--

LOCK TABLES `inventario_total` WRITE;
/*!40000 ALTER TABLE `inventario_total` DISABLE KEYS */;
INSERT INTO `inventario_total` VALUES (1,3,'Holaquehace','2026-05-22','Monitor',1,'Nuevo',NULL,'1234','','Orlando Fonseca','2026-06-23','OF12345','ny55223');
/*!40000 ALTER TABLE `inventario_total` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id_producto` int NOT NULL,
  `tipo_activo` varchar(250) DEFAULT NULL,
  `marca` varchar(250) DEFAULT NULL,
  `modelo` varchar(250) DEFAULT NULL,
  `capacidad_ram` varchar(250) DEFAULT NULL,
  `capacidad_disco` varchar(250) DEFAULT NULL,
  `fecha_recepcion` date DEFAULT NULL,
  PRIMARY KEY (`id_producto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES (1,'Laptop','Lenovo','Yoga g3','8','516','2026-05-12'),(2,'Monitor','LG','Ultragear 24 Ips','NA','NA','2026-05-14'),(3,'Monitor','LG','Ultragear 24 Ips','NA','NA','2026-05-22'),(4,'Laptop','Lenovo','Yoga g3','8','516','2026-07-23');
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proveedores`
--

DROP TABLE IF EXISTS `proveedores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proveedores` (
  `id_proveedor` int NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `direccion` varchar(50) NOT NULL,
  `contacto` varchar(50) NOT NULL,
  PRIMARY KEY (`id_proveedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proveedores`
--

LOCK TABLES `proveedores` WRITE;
/*!40000 ALTER TABLE `proveedores` DISABLE KEYS */;
INSERT INTO `proveedores` VALUES (1,'LENOVO','CENTRO','312312132');
/*!40000 ALTER TABLE `proveedores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `registro_solicitudes`
--

DROP TABLE IF EXISTS `registro_solicitudes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `registro_solicitudes` (
  `id_registro` int NOT NULL AUTO_INCREMENT,
  `fecha_registro` date NOT NULL,
  `tipo_solicitud` varchar(150) NOT NULL,
  `orden_de_compra` int DEFAULT NULL,
  `descripcion_solicitud` varchar(255) DEFAULT NULL,
  `id_solicitante` varchar(50) NOT NULL,
  `id_user` varchar(50) DEFAULT NULL,
  `id_ingeniero` varchar(50) DEFAULT NULL,
  `id_inventario` int NOT NULL,
  `ticket_entrega` varchar(50) DEFAULT NULL,
  `ticket_bodega` varchar(50) DEFAULT NULL,
  `estado_solicitud` enum('pendiente','aprobado','rechazado','entregado','bodega') NOT NULL,
  `observacion` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`id_registro`),
  KEY `id_solicitante` (`id_solicitante`),
  KEY `id_user` (`id_user`),
  KEY `id_ingeniero` (`id_ingeniero`),
  KEY `id_inventario` (`id_inventario`),
  CONSTRAINT `registro_solicitudes_ibfk_1` FOREIGN KEY (`id_solicitante`) REFERENCES `usuarios` (`id_user`),
  CONSTRAINT `registro_solicitudes_ibfk_2` FOREIGN KEY (`id_user`) REFERENCES `usuarios` (`id_user`),
  CONSTRAINT `registro_solicitudes_ibfk_3` FOREIGN KEY (`id_ingeniero`) REFERENCES `ingenieros` (`id_ingeniero`),
  CONSTRAINT `registro_solicitudes_ibfk_4` FOREIGN KEY (`id_inventario`) REFERENCES `inventario_total` (`id_inventario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `registro_solicitudes`
--

LOCK TABLES `registro_solicitudes` WRITE;
/*!40000 ALTER TABLE `registro_solicitudes` DISABLE KEYS */;
INSERT INTO `registro_solicitudes` VALUES (1,'2026-06-23','Alistamiento',0,'Alistamiento','OF12345','OF12345','ny55223',1,'1234','','pendiente','Pendiente Alistamiento');
/*!40000 ALTER TABLE `registro_solicitudes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_user` varchar(50) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `apellido` varchar(255) NOT NULL,
  `direccion` varchar(100) NOT NULL,
  PRIMARY KEY (`id_user`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES ('OF12345','Orlando','Fonseca','Cra Bosa');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'galaxtech_db'
--

--
-- Dumping routines for database 'galaxtech_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-23 17:34:07
