-- Datos de prueba para OficiosYa
-- Correr en Supabase > SQL Editor

INSERT INTO profiles (id, nombre_completo, oficio, descripcion, telefono, ciudad, provincia, latitud, longitud, foto_url, disponible)
VALUES
  (gen_random_uuid(), 'Carlos Rodríguez', 'Electricista', '15 años de experiencia en instalaciones eléctricas residenciales e industriales. Habilitado y matriculado.', '1145678901', 'Buenos Aires', 'CABA', -34.6037, -58.3816, null, true),
  (gen_random_uuid(), 'Miguel Fernández', 'Plomero', 'Especialista en reparación de cañerías, instalación de calefones y termotanques. Atención urgencias 24hs.', '1156789012', 'Palermo', 'CABA', -34.5885, -58.4315, null, true),
  (gen_random_uuid(), 'Roberto Sánchez', 'Albañil', 'Construcción, refacción y terminaciones. Más de 20 años en el rubro. Trabajos garantizados.', '1167890123', 'Lomas de Zamora', 'Buenos Aires', -34.7575, -58.4039, null, false),
  (gen_random_uuid(), 'Diego López', 'Carpintero', 'Muebles a medida, placard, cocinas. Trabajo artesanal con maderas nobles.', '3514567890', 'Córdoba', 'Córdoba', -31.4201, -64.1888, null, true),
  (gen_random_uuid(), 'Juan García', 'Pintor', 'Pintura interior y exterior, enduído, texturas. Presupuesto sin cargo.', '3415678901', 'Rosario', 'Santa Fe', -32.9442, -60.6505, null, true),
  (gen_random_uuid(), 'Pablo Martínez', 'Gasista', 'Matriculado. Instalación y reparación de gas natural y envasado. Certificados habilitantes.', '1178901234', 'San Isidro', 'Buenos Aires', -34.4717, -58.5232, null, true),
  (gen_random_uuid(), 'Héctor Gómez', 'Herrero', 'Rejas, portones, escaleras, estructuras metálicas. Soldadura MIG y TIG.', '2614789012', 'Mendoza', 'Mendoza', -32.8908, -68.8272, null, true),
  (gen_random_uuid(), 'Marcelo Torres', 'Techista', 'Techos de chapa, teja, membrana y pizarra. Impermeabilizaciones. Trabajo en altura.', '1189012345', 'Quilmes', 'Buenos Aires', -34.7226, -58.2538, null, false),
  (gen_random_uuid(), 'Sergio Díaz', 'Jardinero', 'Diseño y mantenimiento de jardines, poda, riego automático, césped.', '2216789012', 'La Plata', 'Buenos Aires', -34.9215, -57.9545, null, true),
  (gen_random_uuid(), 'Eduardo Ruiz', 'Cerrajero', 'Urgencias 24hs. Apertura de puertas, cambio de cerraduras, cajas de seguridad.', '1190123456', 'Floresta', 'CABA', -34.6284, -58.4881, null, true),
  (gen_random_uuid(), 'Alejandro Pérez', 'Electricista', 'Instalaciones domiciliarias, tableros, automatizaciones y domótica.', '3516789012', 'Villa Carlos Paz', 'Córdoba', -31.4240, -64.4977, null, true),
  (gen_random_uuid(), 'Ramón Acosta', 'Plomero', 'Destapaciones, instalaciones sanitarias, pozos de agua. Zona norte GBA.', '1101234567', 'Tigre', 'Buenos Aires', -34.4261, -58.5796, null, true);

-- Reseñas de prueba (asociadas por posición en el INSERT anterior, usamos subquery)
INSERT INTO reviews (worker_id, cliente_nombre, comentario, estrellas)
SELECT id, 'Ana Gómez', 'Excelente trabajo, muy prolijo y puntual. Lo recomiendo 100%.', 5
FROM profiles WHERE nombre_completo = 'Carlos Rodríguez';

INSERT INTO reviews (worker_id, cliente_nombre, comentario, estrellas)
SELECT id, 'Luis Vera', 'Solucionó el problema rápido y a buen precio. Volvería a llamarlo.', 4
FROM profiles WHERE nombre_completo = 'Carlos Rodríguez';

INSERT INTO reviews (worker_id, cliente_nombre, comentario, estrellas)
SELECT id, 'María López', 'Muy buen servicio, llegó en menos de una hora a la emergencia.', 5
FROM profiles WHERE nombre_completo = 'Miguel Fernández';

INSERT INTO reviews (worker_id, cliente_nombre, comentario, estrellas)
SELECT id, 'Pedro Ruiz', 'Buena calidad de trabajo, cumplió con los tiempos prometidos.', 4
FROM profiles WHERE nombre_completo = 'Diego López';

INSERT INTO reviews (worker_id, cliente_nombre, comentario, estrellas)
SELECT id, 'Carolina Méndez', 'Muy profesional, quedó impecable la pintura.', 5
FROM profiles WHERE nombre_completo = 'Juan García';

INSERT INTO reviews (worker_id, cliente_nombre, comentario, estrellas)
SELECT id, 'Tomás Ibáñez', 'Resolvió la fuga rápido y con garantía escrita.', 5
FROM profiles WHERE nombre_completo = 'Pablo Martínez';
