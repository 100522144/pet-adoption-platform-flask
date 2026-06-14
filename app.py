from flask import Flask, render_template, request, redirect, url_for, flash, send_from_directory, request
from werkzeug.utils import secure_filename
from sqlalchemy.orm import selectinload
from datetime import datetime
import os
import config
from modelos.db import db
from modelos.entities import AvisoAdopcion, Comuna, Foto, ContactarPor, Region

#Crear la app flask con la configuración definida en config.py
app = Flask(__name__)
app.config.from_object(config)     
#Definir que se use esta app para conectarse a mysql 
db.init_app(app)                   


#Verifica si el file es valido
def allowed_file(filename:str) -> bool:
    if "." not in filename:
        return False
    ext = filename.rsplit(".",1)[1].lower()
    return ext in app.config.get("ALLOWED_EXTENSIONS", {"png","jpg","jpeg","webp"})

#Ruta de los archivos subidos
@app.route("/uploads/<path:filename>")
def uploaded_file(filename):
    return  send_from_directory(app.config["UPLOAD_FOLDER"], filename)



#Ruta de la portada
@app.route("/")
def index():
    #Consulta para obtner los 5 ultimos avisos
    ultimos = (AvisoAdopcion.query
               .order_by(AvisoAdopcion.fecha_ingreso.desc())
               .limit(5).all())
    #Enviar estos objetos al template
    return render_template("index.html", ultimos=ultimos)

if __name__ == "__main__":
    app.run(debug=True)

@app.route("/nuevo", methods=["GET"])
def nuevo():
    regiones = Region.query.order_by(Region.nombre.asc()).all()  
    comunas = Comuna.query.order_by(Comuna.nombre.asc()).all()   
    return render_template("nuevo.html", regiones=regiones, comunas=comunas)


#Crear aviso
@app.route("/nuevo", methods=["POST"])
def crear_aviso():
    #Para guardar los posibles errores
    errors = {}

    #Recibir todos los datos del formulario
    comuna_id = request.form.get("comuna_id", "").strip()
    sector = request.form.get("sector", "").strip()
    nombre = request.form.get("nombre", "").strip()
    email = request.form.get("email", "").strip()
    celular = request.form.get("celular", "").strip()
    tipo = request.form.get("tipo", "").strip() 
    cantidad = request.form.get("cantidad", "").strip()
    edad = request.form.get("edad", "").strip()
    unidad_medida = request.form.get("unidad_medida", "").strip()
    fecha_entrega = request.form.get("fecha_entrega", "").strip()
    descripcion = request.form.get("descripcion", "").strip()
    contactar_nombres = request.form.getlist("contactar_nombre[]")
    contactar_identificadores = request.form.getlist("contactar_identificador[]")
    files = request.files.getlist("fotos[]")

    #Validaciones del servidor

    #Comuna
    if not comuna_id.isdigit() or Comuna.query.get(int(comuna_id)) is None:
        errors["comuna_id"] = "Comuna inválida."
    
    #Tipo
    if tipo not in ("gato", "perro"):
        errors["tipo"] = "Tipo inválido."

    #Cantidda
    try:
        cantidad_val = int(cantidad); assert cantidad_val > 0
    except Exception:
        errors["cantidad"] = "Cantidad debe mayor que 0 y entero"

    #Edad
    try:
        edad_val = int(edad); assert edad_val >= 0
    except Exception:
        errors["edad"] = "Edad debe ser un entero y mayor a 0."

    #Unidad de medida
    if unidad_medida not in ("a","m"):
        errors["unidad_medida"] = "Unidad inválida."

    #Fecha
    try:
        fecha_entrega_dt = datetime.strptime(fecha_entrega, "%Y-%m-%d")
    except Exception:
        errors["fecha_entrega"] = "Fecha de entrega inválida (YYYY-MM-DD)."
    
    #Nombre
    if not nombre:
        errors["nombre"] = "Nombre es requerido."
    
    #Email
    if not email or "@" not in email:
        errors["email"] = "Email inválido."
    
    #Contactar
    ALLOWED_CONTACTOS = {"whatsapp","telegram","X","instagram","tiktok","otra"}
    contactos_validos = []
    for n, ident in zip(contactar_nombres, contactar_identificadores):
        n = (n or "").strip()
        ident = (ident or "").strip()
        if not n and not ident:
            continue  # fila vacía, la ignoramos
        if n not in ALLOWED_CONTACTOS:
            errors["contactos"] = "Medio de contacto inválido."
            break
        if not ident:
            errors["contactos"] = "Falta identificador en un medio de contacto."
            break
        contactos_validos.append((n, ident))
    
    #Fotos
    fotos_validas = []
    for f in files:
        if not f or not f.filename:
            continue
        if not allowed_file(f.filename):
            errors["fotos"] = f"Archivo no permitido: {f.filename}"
            break
        fotos_validas.append(f)
    
    #En caso de errores
    if errors:
        comunas = Comuna.query.order_by(Comuna.nombre.asc()).all()
        return render_template("nuevo.html", comunas=comunas, errors=errors, data=request.form), 400

    #Si no hay errores, insertar todo en la base de datos
    try:
        aviso = AvisoAdopcion(
            comuna_id=int(comuna_id),
            sector=sector or None,
            nombre=nombre,
            email=email,
            celular=celular or None,
            tipo=tipo,
            cantidad=cantidad_val,
            edad=edad_val,
            unidad_medida=unidad_medida,
            fecha_entrega=fecha_entrega_dt,
            descripcion=descripcion or None,
        )
        db.session.add(aviso)
        db.session.flush()

        #Metodo de contacto
        for n, ident in contactos_validos:
            db.session.add(ContactarPor(nombre=n, identificador=ident, aviso_id=aviso.id))

        #Guaradr fotos 
        subdir = f"aviso_{aviso.id}"
        save_dir = os.path.join(app.config["UPLOAD_FOLDER"], subdir)
        os.makedirs(save_dir, exist_ok=True)

        for f in fotos_validas:
            fname = secure_filename(f.filename)
            f.save(os.path.join(save_dir, fname))
            db.session.add(Foto(ruta_archivo=subdir, nombre_archivo=fname, aviso_id=aviso.id))
        
        db.session.commit()
        flash("el aviso se ha agregado correctamente", "success")
        return redirect(url_for("index"))
    
    except Exception as e:
        db.session.rollback()
        comunas = Comuna.query.order_by(Comuna.nombre.asc()).all()
        return render_template("nuevo.html", comunas=comunas, errors={"general":"ha ocurrido un error "}, data=request.form), 500

#Listado
@app.route("/listado")
def listado():
    page = int(request.args.get("page", 1))  
    per_page = 5                         
    avisos = (AvisoAdopcion.query
              .options(selectinload(AvisoAdopcion.comuna))
              .order_by(AvisoAdopcion.fecha_ingreso.desc())
              .paginate(page=page, per_page=per_page, error_out=False))

    return render_template("listado.html", avisos=avisos.items, pag=avisos)



@app.route("/aviso/<int:aviso_id>")
def detalle_aviso(aviso_id):
    aviso = (AvisoAdopcion.query
             .options(
                 selectinload(AvisoAdopcion.comuna).selectinload(Comuna.region),
                 selectinload(AvisoAdopcion.fotos),
                 selectinload(AvisoAdopcion.contactos)
             )
             .get_or_404(aviso_id))
    return render_template("detalle.html", a=aviso)

#Formulario
@app.route("/nuevo")
def enlace_nuevo():
    return render_template("nuevo.html", regiones=regiones, comunas=comunas)

#Listado
@app.route("/listado")
def enlace_listado():
    return render_template("listado.html", avisos=avisos)

#Estadísticas
@app.route("/estadisticas")
def enlace_estadisticas():
    return render_template("estadisticas.html")


if __name__ == "__main__":
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    app.run(debug=True)





