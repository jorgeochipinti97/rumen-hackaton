"""Renders de producto de los tres equipos, con Blender (Cycles).

    blender -b --python renders/escena.py -- <equipo> <salida.png> <muestras> <porcentaje>

equipo: caravana | sonda | cabezal | bolsa | metano.  Medidas en centímetros.
"""
import math
import sys

import bpy
from mathutils import Vector

equipo, salida, muestras, porcentaje = sys.argv[sys.argv.index("--") + 1:]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
creados = []


# ---------- materiales ----------
def mat(nombre, color, rough=0.5, metal=0.0, coat=0.0, emision=0.0, relieve=None):
    m = bpy.data.materials.new(nombre)
    try:
        m.use_nodes = True
    except Exception:
        pass
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emision:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = emision
    if relieve:                       # (escala, fuerza): arrugas o trama, con ruido
        nodos, lazos = m.node_tree.nodes, m.node_tree.links
        coord, ruido, bulto = nodos.new("ShaderNodeTexCoord"), nodos.new("ShaderNodeTexNoise"), nodos.new("ShaderNodeBump")
        ruido.inputs["Scale"].default_value = relieve[0]
        ruido.inputs["Detail"].default_value = 6
        bulto.inputs["Strength"].default_value = relieve[1]
        bulto.inputs["Distance"].default_value = 0.15 / relieve[0]
        lazos.new(coord.outputs["Object"], ruido.inputs["Vector"])
        lazos.new(ruido.outputs[0], bulto.inputs["Height"])
        lazos.new(bulto.outputs["Normal"], b.inputs["Normal"])
    return m


BLANCO = mat("polimero blanco", (0.86, 0.86, 0.83), 0.38)
GRAFITO = mat("grafito", (0.035, 0.038, 0.042), 0.42)
AMARILLO = mat("poliuretano amarillo", (0.95, 0.47, 0.0), 0.5)
ACERO = mat("acero", (0.62, 0.63, 0.64), 0.28, metal=1)
ACERO_MATE = mat("acero mate", (0.42, 0.43, 0.44), 0.5, metal=1)
GOMA = mat("goma", (0.02, 0.02, 0.022), 0.75)
CELDA = mat("celda solar", (0.012, 0.02, 0.06), 0.3, coat=0.4)
PLATA = mat("barras de la celda", (0.75, 0.76, 0.78), 0.3, metal=1)
CINCHA = mat("cincha", (0.03, 0.075, 0.06), 0.9, relieve=(60, 0.35))
BOLSA = mat("polietileno de la bolsa", (0.86, 0.86, 0.84), 0.33, relieve=(0.07, 0.7))
RANURA = mat("ranura", (0.012, 0.012, 0.014), 0.9)
LED = mat("led", (0.25, 1.0, 0.35), 0.3, emision=6)
FONDO = mat("fondo", (0.5, 0.49, 0.45), 0.95)


# ---------- piezas ----------
def terminar(o, m, bisel=0.0):
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    if bisel:
        b = o.modifiers.new("bisel", "BEVEL")
        b.width, b.segments = bisel, 5
        b.limit_method, b.angle_limit = "ANGLE", math.radians(40)
    n = o.modifiers.new("normales", "WEIGHTED_NORMAL")
    n.keep_sharp = True
    creados.append(o)
    return o


def caja(tam, pos, m, bisel=0.1, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos, rotation=rot)
    o = bpy.context.object
    o.scale = tam
    bpy.ops.object.transform_apply(scale=True)
    return terminar(o, m, bisel)


def cilindro(radio, alto, pos, m, bisel=0.05, rot=(0, 0, 0), radio2=None):
    if radio2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=72, radius=radio, depth=alto, location=pos, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=72, radius1=radio, radius2=radio2, depth=alto, location=pos, rotation=rot)
    return terminar(bpy.context.object, m, bisel)


def toro(radio, grosor, pos, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=radio, minor_radius=grosor, major_segments=64,
                                     minor_segments=20, location=pos, rotation=rot)
    return terminar(bpy.context.object, m)


def malla(verts, caras, m, bisel=0.0, grosor=0.0):
    me = bpy.data.meshes.new("malla")
    me.from_pydata(verts, [], caras)
    o = bpy.data.objects.new("malla", me)
    sc.collection.objects.link(o)
    if grosor:
        s = o.modifiers.new("grosor", "SOLIDIFY")
        s.thickness, s.offset = grosor, 0
    return terminar(o, m, bisel)


def redondear(pts, r, n=10):
    """Polígono 2D con las esquinas redondeadas."""
    out = []
    for i in range(len(pts)):
        p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % len(pts)])
        a, b = (p0 - p1).normalized(), (p2 - p1).normalized()
        ang = a.angle(b)
        d = min(r / math.tan(ang / 2), (p0 - p1).length / 2.01, (p2 - p1).length / 2.01)
        rr = d * math.tan(ang / 2)
        c = p1 + (a + b).normalized() * (rr / math.sin(ang / 2))
        s, e = p1 + a * d - c, p1 + b * d - c
        a0 = math.atan2(s.y, s.x)
        da = math.atan2(e.y, e.x) - a0
        da = (da + math.pi) % (2 * math.pi) - math.pi
        out += [(c.x + rr * math.cos(a0 + da * k / n), c.y + rr * math.sin(a0 + da * k / n)) for k in range(n + 1)]
    return out


def agrupar(desde, pos=(0, 0, 0), rot=(0, 0, 0)):
    """Cuelga de un vacío las piezas creadas desde el índice `desde` y lo ubica."""
    vacio = bpy.data.objects.new("grupo", None)
    sc.collection.objects.link(vacio)
    for o in creados[desde:]:
        if o.parent is None:
            o.parent = vacio
    vacio.location, vacio.rotation_euler = pos, rot
    creados.append(vacio)
    return vacio


def celda_solar(ancho, alto):
    """Celda acostada en XY, mirando hacia +Z, centrada en el origen."""
    caja((ancho, alto, 0.08), (0, 0, 0.04), CELDA, 0.02)
    columnas = max(2, round(ancho / 1.1))
    for i in range(1, columnas):
        caja((0.035, alto - 0.2, 0.02), (-ancho / 2 + ancho * i / columnas, 0, 0.09), PLATA, 0)
    for y in (-alto / 4, alto / 4):
        caja((ancho - 0.2, 0.07, 0.022), (0, y, 0.09), PLATA, 0)


# ---------- equipos ----------
def caravana():
    """Caravana de oreja: paleta amarilla, botón, y módulo con celda solar."""
    i = len(creados)
    paleta = redondear([(-3.9, 0), (3.9, 0), (3.9, 6.4), (1.55, 8.4), (1.55, 10.8), (-1.55, 10.8), (-1.55, 8.4), (-3.9, 6.4)], 1.0)
    malla([(x, 0, z) for x, z in paleta], [list(range(len(paleta)))], AMARILLO, bisel=0.09, grosor=0.3)
    # botón: frente, perno y hembra atrás
    cilindro(1.05, 0.45, (0, -0.3, 9.45), AMARILLO, 0.15, rot=(math.pi / 2, 0, 0))
    cilindro(0.42, 0.2, (0, -0.56, 9.45), ACERO, 0.05, rot=(math.pi / 2, 0, 0))
    cilindro(1.3, 0.9, (0, 0.6, 9.45), AMARILLO, 0.3, rot=(math.pi / 2, 0, 0))
    # módulo electrónico
    caja((6.0, 1.35, 5.0), (0, -0.8, 3.15), GRAFITO, 0.42)
    caja((6.3, 1.0, 5.3), (0, -0.45, 3.15), GOMA, 0.5)          # junta contra la paleta
    j = len(creados)
    celda_solar(4.5, 2.7)
    agrupar(j, (0, -1.48, 3.75), (math.pi / 2, 0, 0))
    cilindro(0.16, 0.08, (2.25, -1.48, 1.35), LED, 0.02, rot=(math.pi / 2, 0, 0))
    caja((2.6, 0.04, 0.12), (-1.2, -1.48, 1.35), ACERO_MATE, 0.02)  # marca grabada
    return agrupar(i, (0, 0, 0.06), (math.radians(-7), 0, math.radians(27)))


def sonda():
    """Sonda de silobolsa: lanza de acero con punta, tramo de medición y cabezal con panel."""
    i = len(creados)
    cilindro(0.06, 7, (0, 0, 3.5), ACERO, 0, radio2=1.1)                 # punta
    cilindro(1.28, 12, (0, 0, 13), ACERO_MATE, 0.08)                     # tramo de medición
    for z in (9.6, 13, 16.4):
        for k in range(10):
            t = 2 * math.pi * k / 10
            caja((0.24, 0.1, 2.3), (1.28 * math.sin(t), -1.28 * math.cos(t), z), RANURA, 0.04, rot=(0, 0, t))
    cilindro(1.1, 69, (0, 0, 53.5), ACERO, 0.03)                         # lanza
    cilindro(3.3, 0.5, (0, 0, 87.6), GOMA, 0.12)                         # junta contra la bolsa
    cilindro(3.7, 0.6, (0, 0, 88.15), BLANCO, 0.15)                      # brida
    caja((9.2, 7.2, 6.2), (0, 0, 91.5), BLANCO, 0.9)                     # cabezal
    caja((9.3, 7.3, 1.1), (0, 0, 89.6), GRAFITO, 0.3)
    cilindro(0.17, 0.08, (-3.2, -3.62, 92.6), LED, 0.02, rot=(math.pi / 2, 0, 0))
    caja((2.6, 0.04, 0.12), (2.4, -3.61, 92.6), ACERO_MATE, 0.02)
    # antena
    cilindro(0.55, 1.0, (5.0, 1.6, 93.4), ACERO, 0.08, rot=(0, math.pi / 2, 0))
    cilindro(0.5, 1.4, (5.75, 1.6, 93.9), GRAFITO, 0.15)
    cilindro(0.36, 9.5, (5.75, 1.6, 99.2), GRAFITO, 0.3)
    # panel solar inclinado
    j = len(creados)
    caja((10.6, 8.4, 0.55), (0, 0, 0), GRAFITO, 0.2)
    k = len(creados)
    celda_solar(9.6, 7.4)
    agrupar(k, (0, 0, 0.27))
    agrupar(j, (0, -0.3, 96.4), (math.radians(18), 0, 0))
    return agrupar(i)


def metano():
    """Medidor de metano: módulo con sensor MQ-4 sobre la cincha de la nariz de un bozal."""
    i = len(creados)
    a, b, grosor, alto, n = 7.6, 6.1, 0.32, 2.7, 160
    verts, caras = [], []
    for k in range(n):
        t = 2 * math.pi * k / n
        p = Vector((a * math.cos(t), b * math.sin(t), 0))
        nrm = Vector((math.cos(t) / a, math.sin(t) / b, 0)).normalized() * grosor / 2
        verts += [(*(p - nrm).xy, 0), (*(p + nrm).xy, 0), (*(p + nrm).xy, alto), (*(p - nrm).xy, alto)]
        q, s = 4 * k, 4 * ((k + 1) % n)
        caras += [(q + j, s + j, s + (j + 1) % 4, q + (j + 1) % 4) for j in range(4)]
    malla(verts, caras, CINCHA, bisel=0.06)
    # argollas laterales y hebilla
    for x in (-1, 1):
        toro(1.05, 0.17, (x * (a + 0.75), 0, 1.35), ACERO, rot=(math.pi / 2, 0, 0))
        caja((0.55, 1.5, 2.9), (x * (a + 0.05), 0, 1.35), CINCHA, 0.1)
    caja((3.4, 0.5, 3.3), (0, b + 0.15, 1.35), ACERO, 0.18)
    caja((2.2, 0.6, 2.1), (0, b + 0.15, 1.35), CINCHA, 0.1)
    # módulo
    y = -b - 1.55
    caja((6.6, 2.7, 4.4), (0, y, 2.35), BLANCO, 0.6)
    caja((6.7, 2.8, 0.9), (0, y, 0.75), GRAFITO, 0.25)
    caja((5.0, 0.1, 1.7), (0, y - 1.34, 2.9), GRAFITO, 0.04)                # rejilla de entrada
    for k in range(8):
        caja((0.3, 0.12, 1.2), (-1.925 + 0.55 * k, y - 1.37, 2.9), RANURA, 0.03)
    cilindro(0.16, 0.08, (2.7, y - 1.35, 1.6), LED, 0.02, rot=(math.pi / 2, 0, 0))
    # sensor MQ-4: cápsula de acero con malla, mirando hacia la nariz
    cilindro(1.15, 0.5, (-1.5, y + 0.1, 4.7), GRAFITO, 0.1)
    cilindro(0.98, 1.0, (-1.5, y + 0.1, 5.2), ACERO, 0.12)
    cilindro(0.72, 0.06, (-1.5, y + 0.1, 5.71), ACERO_MATE, 0)
    for k in range(-3, 4):
        largo = 2 * math.sqrt(0.72 ** 2 - (0.2 * k) ** 2) - 0.1
        caja((largo, 0.06, 0.03), (-1.5, y + 0.1 + 0.2 * k, 5.75), RANURA, 0)
        caja((0.06, largo, 0.03), (-1.5 + 0.2 * k, y + 0.1, 5.75), RANURA, 0)
    return agrupar(i, (0, 0, 0.02), (0, 0, math.radians(-24)))


def bolsa():
    """La sonda clavada en un tramo de silobolsa de 9 pies (2,74 m de diámetro)."""
    radio, ang = 137, math.radians(40)
    cilindro(radio, 1400, (0, 0, radio), BOLSA, 0, rot=(0, math.pi / 2, 0))
    creados[-1].data.polygons.foreach_set("use_smooth", [True] * len(creados[-1].data.polygons))
    normal = Vector((0, -math.sin(ang), math.cos(ang)))
    punto = Vector((0, 0, radio)) + normal * radio
    g = sonda()
    g.location, g.rotation_euler = punto - normal * 87.3, (ang, 0, 0)
    return punto + normal * 5


# ---------- estudio ----------
def estudio(centro, s, camara, lente=70):
    """Fondo curvo, tres luces de área y cámara. `s` es el tamaño del equipo en cm."""
    centro = Vector(centro)
    perfil = [(-40 * s, 0)]
    for k in range(25):
        t = math.pi / 2 * k / 24
        perfil.append((5 * s + 5 * s * math.sin(t), 5 * s - 5 * s * math.cos(t)))
    perfil.append((10 * s, 60 * s))
    verts = [(x, y, z) for y, z in perfil for x in (-60 * s, 60 * s)]
    malla(verts, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(perfil) - 1)], FONDO)

    def luz(pos, potencia, tam, color=(1, 1, 1)):
        d = bpy.data.lights.new("luz", "AREA")
        d.energy, d.size, d.color = potencia * s * s, tam * s, color
        o = bpy.data.objects.new("luz", d)
        sc.collection.objects.link(o)
        o.location = centro + Vector(pos) * s
        o.rotation_euler = (centro - o.location).to_track_quat("-Z", "Y").to_euler()

    luz((-1.6, -2.0, 2.4), 230, 2.2, (1, 0.97, 0.93))     # principal
    luz((2.4, -1.4, 0.9), 45, 2.5, (0.93, 0.96, 1))      # relleno
    luz((0.8, 2.2, 2.6), 260, 1.4)                        # contraluz

    mundo = bpy.data.worlds.new("mundo")
    try:
        mundo.use_nodes = True
    except Exception:
        pass
    fondo = next(n for n in mundo.node_tree.nodes if n.type == "BACKGROUND")
    fondo.inputs[0].default_value = (0.75, 0.76, 0.78, 1)
    fondo.inputs[1].default_value = 0.3
    sc.world = mundo

    cam = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    sc.collection.objects.link(cam)
    cam.data.lens = lente
    cam.data.clip_end = 100000
    cam.location = centro + Vector(camara) * s
    cam.rotation_euler = (centro - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam


ancho, alto = 1600, 1200
if equipo == "caravana":
    caravana()
    estudio((0, 0, 5.2), 11, (-0.9, -3.6, 1.0))
elif equipo == "sonda":
    sonda()
    ancho, alto = 1200, 1800
    estudio((0, 0, 52), 100, (-0.6, -1.95, 0.2))
elif equipo == "cabezal":
    sonda()
    estudio((0, 0, 92.5), 20, (-1.5, -3.0, 1.3))
elif equipo == "bolsa":
    estudio(bolsa(), 22, (-2.3, -3.0, -0.1), lente=50)
elif equipo == "metano":
    metano()
    estudio((0, -1.5, 2.6), 18, (-0.5, -3.0, 1.75))
else:
    raise SystemExit("equipo desconocido: " + equipo)

sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"      # con la placa gráfica, Blender compila sus núcleos varios minutos antes de empezar
sc.cycles.samples = int(muestras)
sc.cycles.use_denoising = True
try:
    sc.view_settings.look = "AgX - Punchy"
except Exception as e:
    print("sin look:", e)
sc.render.resolution_x, sc.render.resolution_y = ancho, alto
sc.render.resolution_percentage = int(porcentaje)
sc.render.filepath = salida
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
