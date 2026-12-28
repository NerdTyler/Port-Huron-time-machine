# heroes-batch2-blend-mirror.py — CC0 .blend mirror of Time Machine hero
# batch 2 exteriors (simplified massing table mirroring
# site/heroes-batch2.js dims; the JS builders remain the detailed source).
# Art CC0-1.0, script MIT (the maintainer ruling 2026-12-23). Original procedural
# geometry from written notes (research-heroes-batch2.md); no traced or
# shipped imagery, plain-text names only, no logos.
#
# STATUS: NOT RUN — no Blender on the Gord VM. Run on the Steam Machine
# (argutus-assets AGENTS.md: user Flatpak org.blender.Blender, headless,
# Desktop Mode, check the maintainer is not gaming first):
#   flatpak run org.blender.Blender -b --python heroes-batch2-blend-mirror.py
# Output: ~/workspace/argutus-assets/shared/timemachine-hero-batch2/
#   src/<key>.blend  exports/<key>.glb   (metres, Y-up glTF, origin
#   ground-centre, front +Y in Blender = -Z in glTF, per library law)
# the maintainer QA gates any publish/integration. Registry entry must use real
# triangle counts from the export, not estimates.
import bpy
import math
import os

OUT = os.path.expanduser(
    "~/workspace/argutus-assets/shared/timemachine-hero-batch2")

# key: (label, [(kind, (x, y, z), (sx, sy, sz), rgb), ...])
# kind: box | cyl | cone | sphere.  z = centre height.  Front = +Y.
# Dims in metres, simplified from heroes-batch2.js META/comments.
ASSETS = {
    "imperial_theatre": ("IMPERIAL THEATRE", [
        ("box", (0, -26, 5.5), (26, 46, 11), (0.54, 0.35, 0.27)),
        ("box", (0, -2.5, 6.75), (20, 5, 13.5), (0.79, 0.73, 0.59)),
        ("box", (0, -1.8, 8.4), (8, 3.6, 16.8), (0.84, 0.78, 0.64)),
        ("box", (0, 1.9, 4.35), (15, 3.6, 1.6), (0.14, 0.31, 0.31)),
    ]),
    "sarnia_city_hall": ("SARNIA CITY HALL", [
        ("box", (0, 0, 0.55), (52, 42, 1.1), (0.42, 0.43, 0.45)),
        ("box", (-2, -4, 7.4), (46, 30, 12.6), (0.81, 0.78, 0.72)),
        ("box", (9, 10, 3.4), (30, 20, 4.6), (0.81, 0.78, 0.72)),
    ]),
    "lawrence_house": ("LAWRENCE HOUSE", [
        ("box", (-1, -1, 3.8), (15, 12, 7.6), (0.49, 0.25, 0.19)),
        ("cone", (-1, -1, 9.4), (16, 13, 3.6), (0.29, 0.31, 0.34)),
        ("cyl", (6.2, 3.6, 5.3), (4.9, 4.9, 10.6), (0.49, 0.25, 0.19)),
        ("cone", (6.2, 3.6, 12.3), (6, 6, 3.4), (0.25, 0.29, 0.26)),
    ]),
    "stones_n_bones": ("STONES N BONES", [
        ("box", (0, -27, 4.3), (15, 48, 8.6), (0.54, 0.35, 0.27)),
        ("box", (0, -2.2, 5.1), (16.5, 4.5, 10.2), (0.77, 0.70, 0.58)),
        ("box", (0, 1.7, 4.1), (13, 3.2, 1.4), (0.29, 0.22, 0.15)),
    ]),
    "federal_building": ("FEDERAL BUILDING", [
        ("box", (0, 0, 6.7), (36, 34, 13.4), (0.79, 0.66, 0.47)),
        ("cone", (0, 0, 15.5), (40, 38, 3.4), (0.37, 0.45, 0.41)),
        ("cyl", (0, 0, 20.2), (7.8, 7.8, 3.6), (0.79, 0.66, 0.47)),
        ("cone", (0, 0, 24.0), (8.7, 8.7, 3.0), (0.37, 0.45, 0.41)),
        ("box", (0, -22, 5.25), (26, 10, 10.5), (0.79, 0.66, 0.47)),
    ]),
    "birchwood_mall": ("BIRCHWOOD MALL", [
        ("box", (0, -18, 4.25), (300, 92, 8.5), (0.80, 0.75, 0.66)),
        ("box", (-168, -6, 5.5), (62, 78, 11), (0.75, 0.69, 0.60)),
        ("box", (168, -6, 5.5), (62, 78, 11), (0.75, 0.69, 0.60)),
        ("box", (0, -84, 5.5), (80, 46, 11), (0.75, 0.69, 0.60)),
    ]),
    "sc4_campus_main": ("SC4 MAIN BUILDING", [
        ("box", (0, 0, 7.25), (48, 72, 14.5), (0.54, 0.31, 0.22)),
        ("box", (-70, -18, 5.5), (44, 40, 11), (0.60, 0.42, 0.31)),
        ("box", (88, -6, 5), (52, 44, 10), (0.69, 0.54, 0.41)),
    ]),
    "sc4_fieldhouse": ("SC4 FIELDHOUSE", [
        ("box", (0, -10, 5.5), (46, 34, 11), (0.60, 0.35, 0.26)),
        ("box", (0, 7.15, 4.6), (36, 0.4, 7.6), (0.25, 0.35, 0.40)),
    ]),
    "water_tower_leg": ("PORT HURON", [
        ("cyl", (0, 0, 12.5), (2.3, 2.3, 25), (0.60, 0.63, 0.64)),
        ("cyl", (0, 0, 29.8), (12.6, 12.6, 5.6), (0.95, 0.94, 0.91)),
        ("cone", (0, 0, 33.75), (13.1, 13.1, 2.3), (0.95, 0.94, 0.91)),
    ]),
    "water_tower_pedestal": ("PORT HURON TOWNSHIP", [
        ("cyl", (0, 0, 11.3), (7.2, 7.2, 22), (0.85, 0.82, 0.76)),
        ("cyl", (0, 0, 29.0), (13, 13, 5.8), (0.95, 0.94, 0.91)),
        ("cone", (0, 0, 33.0), (13.5, 13.5, 2.2), (0.95, 0.94, 0.91)),
    ]),
    "water_tower_spheroid": ("FORT GRATIOT", [
        ("cyl", (0, 0, 11.3), (7.2, 7.2, 22), (0.85, 0.82, 0.76)),
        ("sphere", (0, 0, 28.6), (13.2, 13.2, 11.6), (0.95, 0.94, 0.91)),
    ]),
    "grace_episcopal": ("GRACE EPISCOPAL", [
        ("box", (0, -4, 4.25), (15, 30, 8.5), (0.54, 0.55, 0.56)),
        ("cone", (0, -4, 10.8), (17, 31, 4.6), (0.34, 0.35, 0.38)),
        ("box", (-8.6, -16.5, 8.8), (4.6, 4.6, 17.6), (0.54, 0.55, 0.56)),
        ("cone", (-8.6, -16.5, 19.4), (6.2, 6.2, 2.6), (0.34, 0.35, 0.38)),
    ]),
    "st_joseph_port_huron": ("ST JOSEPH", [
        ("box", (0, -8, 5.25), (19, 30, 10.5), (0.43, 0.20, 0.16)),
        ("cone", (0, -8, 12.9), (21, 31, 4.8), (0.55, 0.23, 0.16)),
        ("box", (-11.2, 7.4, 6.6), (5.2, 5.2, 13.2), (0.43, 0.20, 0.16)),
        ("box", (11.2, 7.4, 6.6), (5.2, 5.2, 13.2), (0.43, 0.20, 0.16)),
        ("cone", (-11.2, 7.4, 17.4), (7.1, 7.1, 3.6), (0.55, 0.23, 0.16)),
        ("cone", (11.2, 7.4, 17.4), (7.1, 7.1, 3.6), (0.55, 0.23, 0.16)),
    ]),
    "central_united_sarnia": ("CENTRAL UNITED", [
        ("box", (-4, -6, 4.75), (20, 32, 9.5), (0.54, 0.27, 0.21)),
        ("cone", (-4, -6, 12.1), (22, 33, 5.2), (0.29, 0.31, 0.34)),
        ("cyl", (7.5, 8.5, 7.25), (6.4, 6.4, 14.5), (0.54, 0.27, 0.21)),
        ("cone", (7.5, 8.5, 17.3), (7.6, 7.6, 4.6), (0.29, 0.31, 0.34)),
        ("box", (17, -8, 3.75), (18, 24, 7.5), (0.60, 0.35, 0.26)),
    ]),
}


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras,
                  bpy.data.lights):
        for item in list(block):
            block.remove(item)


def material(rgb):
    m = bpy.data.materials.new("mat")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.92
    return m


def add_part(name, kind, loc, size, rgb):
    if kind == "box":
        bpy.ops.mesh.primitive_cube_add(location=loc)
        ob = bpy.context.object
        ob.dimensions = size
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20, radius=size[0] / 2, depth=size[2], location=loc)
        ob = bpy.context.object
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(
            vertices=20, radius1=size[0] / 2, radius2=0.01,
            depth=size[2], location=loc)
        ob = bpy.context.object
        ob.scale.y = size[1] / size[0]
    elif kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=24, ring_count=16, radius=0.5, location=loc)
        ob = bpy.context.object
        ob.dimensions = size
    else:
        raise ValueError(kind)
    ob.name = name
    ob.data.materials.append(material(rgb))
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return ob


def build(key, label, parts):
    clear_scene()
    for i, (kind, loc, size, rgb) in enumerate(parts):
        add_part(f"{key}_{i}", kind, loc, size, rgb)
    # plain-text label plate on +Y front (no logos, canvas-free mirror)
    bpy.ops.object.text_add(location=(0, max(p[1][1] for p in parts) + 0.3, 4))
    txt = bpy.context.object
    txt.name = f"{key}_label"
    txt.data.body = label
    txt.data.align_x = "CENTER"
    txt.rotation_euler = (math.radians(90), 0, 0)
    txt.data.size = 1.6
    scene = bpy.context.scene
    scene["license"] = "CC0-1.0"
    scene["source"] = "heroes-batch2.js written-notes massing mirror"
    src = os.path.join(OUT, "src")
    exp = os.path.join(OUT, "exports")
    os.makedirs(src, exist_ok=True)
    os.makedirs(exp, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(src, key + ".blend"))
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(exp, key + ".glb"), export_format="GLB")
    tris = sum(len(o.data.polygons) for o in bpy.data.objects
               if o.type == "MESH")
    print(f"{key}: {tris} polys -> src/{key}.blend exports/{key}.glb")


if __name__ == "__main__":
    only = os.environ.get("HB2_ONLY", "")
    for key, (label, parts) in ASSETS.items():
        if only and key not in only.split(","):
            continue
        build(key, label, parts)
