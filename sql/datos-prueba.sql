USE tarea2;

-- Ñuñoa
INSERT INTO aviso_adopcion
(fecha_ingreso, comuna_id, sector, nombre, email, celular, tipo, cantidad, edad, unidad_medida, fecha_entrega, descripcion)
SELECT NOW(), c.id, 'Plaza Ñuñoa', 'María López', 'maria@example.com', '987654322',
       'gato', 2, 5, 'm', NOW(), 'Gatitos sociables'
FROM comuna c
WHERE c.nombre = 'Ñuñoa'
LIMIT 1;

-- Providencia
INSERT INTO aviso_adopcion
(fecha_ingreso, comuna_id, sector, nombre, email, celular, tipo, cantidad, edad, unidad_medida, fecha_entrega, descripcion)
SELECT NOW(), c.id, 'Los Leones', 'Pedro Silva', 'pedro@example.com', '987654323',
       'perro', 1, 10, 'm', NOW(), 'Perrito juguetón'
FROM comuna c
WHERE c.nombre = 'Providencia'
LIMIT 1;

-- La Florida
INSERT INTO aviso_adopcion
(fecha_ingreso, comuna_id, sector, nombre, email, celular, tipo, cantidad, edad, unidad_medida, fecha_entrega, descripcion)
SELECT NOW(), c.id, 'Vicuña Mackenna', 'Ana Díaz', 'ana@example.com', '987654324',
       'gato', 3, 1, 'a', NOW(), 'Gatos tranquilos'
FROM comuna c
WHERE c.nombre = 'La Florida'
LIMIT 1;

-- Santiago
INSERT INTO aviso_adopcion
(fecha_ingreso, comuna_id, sector, nombre, email, celular, tipo, cantidad, edad, unidad_medida, fecha_entrega, descripcion)
SELECT NOW(), c.id, 'Centro', 'Juan Pérez', 'juan@example.com', '987654321',
       'perro', 1, 2, 'a', NOW(), 'Cachorro cariñoso'
FROM comuna c
WHERE c.nombre = 'Santiago'
LIMIT 1;

-- Maipú
INSERT INTO aviso_adopcion
(fecha_ingreso, comuna_id, sector, nombre, email, celular, tipo, cantidad, edad, unidad_medida, fecha_entrega, descripcion)
SELECT NOW(), c.id, 'Plaza Maipú', 'Luis Rojas', 'luis@example.com', '987654325',
       'perro', 1, 3, 'a', NOW(), 'Perro mediano en adopción'
FROM comuna c
WHERE c.nombre = 'Maipú'
LIMIT 1;


