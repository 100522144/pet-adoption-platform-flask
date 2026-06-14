from datetime import datetime
from sqlalchemy.dialects.mysql import ENUM
from sqlalchemy.orm import relationship
from .db import db

#Definir las tablas que vamos a usar para luego consutaelas con Flask


#Tabla región
class Region(db.Model):
    __tablename__ = "region"
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(200), nullable=False)


#Tabla comuna

class Comuna(db.Model):
    __tablename__ = "comuna"
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(200), nullable=False)
    #Región es clave foranea
    region_id = db.Column(db.Integer, db.ForeignKey("region.id"), nullable=False)
    region = db.relationship("Region")


#Tabla donde se guardan los avisos
class AvisoAdopcion(db.Model):
    __tablename__ = "aviso_adopcion"
    id = db.Column(db.Integer, primary_key=True)
    #Hora actual
    fecha_ingreso = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    #clave foranea
    comuna_id = db.Column(db.Integer, db.ForeignKey("comuna.id"), nullable=False)
    sector = db.Column(db.String(100))
    nombre = db.Column(db.String(200), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    celular = db.Column(db.String(15))
    #Solo perro o gato
    tipo = db.Column(ENUM('gato', 'perro'), nullable=False)
    cantidad = db.Column(db.Integer, nullable=False)
    edad = db.Column(db.Integer, nullable=False)
    #a=año y m = meses
    unidad_medida = db.Column(ENUM('a', 'm'), nullable=False)
    fecha_entrega = db.Column(db.DateTime, nullable=False)
    descripcion = db.Column(db.Text(500))
    #Permte obtener la comuna
    comuna = db.relationship("Comuna")

    fotos = relationship("Foto", backref="aviso", lazy="selectin", order_by="Foto.id")
    contactos = relationship("ContactarPor", backref="aviso", lazy="selectin")

#Tabla para las fotos
class Foto(db.Model):
    __tablename__ = "foto"
    id = db.Column(db.Integer, primary_key=True)
    ruta_archivo = db.Column(db.String(300), nullable=False)
    nombre_archivo = db.Column(db.String(300), nullable=False)
    #Aviso al que perrtenece
    aviso_id = db.Column(db.Integer, db.ForeignKey("aviso_adopcion.id"), nullable=False)

#Tabla para el contacto
class ContactarPor(db.Model):
    __tablename__ = "contactar_por"
    id = db.Column(db.Integer, primary_key=True)
    #Tipo de medio para contactar 
    nombre = db.Column(ENUM('whatsapp','telegram','X','instagram','tiktok','otra'), nullable=False)
    #Numero telefono, id_usuario...
    identificador = db.Column(db.String(150), nullable=False)
    #Aviso al que pertenece
    aviso_id = db.Column(db.Integer, db.ForeignKey("aviso_adopcion.id"), nullable=False)