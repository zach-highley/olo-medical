"""Olo's exterior palette, studio and conceptual example displays. Units are mm."""
import math
from mathutils import Vector
import bpy


def material(name, rgb, rough=.38, metal=0, coat=0, light=0):
    surface = bpy.data.materials.new(name)
    surface.use_nodes = True
    shader = surface.node_tree.nodes.get("Principled BSDF").inputs
    shader['Base Color'].default_value = (*rgb, 1)
    shader['Metallic'].default_value = metal
    shader['Roughness'].default_value = rough
    shader['Coat Weight'].default_value = coat
    shader['Coat Roughness'].default_value = .14
    shader['Emission Color'].default_value = (*rgb, 1)
    shader['Emission Strength'].default_value = light
    return surface


def set_finish(code, parts):
    ink = material("Graphite", (.003, .006, .010), .16, .08, .32)
    cloud = material("Porcelain", (.78, .80, .79), .33, .03, .18)
    palette = {
        'case_top': material("Marine", (.023, .042, .083), .30, .22, .2),
        'back_cover': material("Marine back", (.012, .020, .035), .41),
        'lens': ink, 'glass': material("Basalt", (.029, .041, .054), .19, .25, .30),
        'strap_12': material("Slate", (.115, .142, .175), .54),
        'help_cap': material("Vermilion", (.92, .083, .018), .34, .04, .15),
        'display': ink, 'take_button': material("Blue", (.016, .118, .56), .33, .04, .20),
        'window': material("Smoked mirror", (.04, .057, .073), .105, .65, .20),
        'base_bottom': material("Pearl gray", (.22, .26, .29), .41, .28, .10),
    }
    mirror = palette["window"].node_tree.nodes.get("Principled BSDF").inputs
    mirror['Metallic'].default_value = .05
    mirror['Alpha'].default_value = .32
    if code == 'scale':
        palette["glass"].node_tree.nodes.get("Principled BSDF").inputs['Roughness'].default_value = .265
    for surface, scale, depth in [(palette['strap_12'], 120, .000018),
                                  (palette['case_top'], 190, .000004),
                                  (cloud, 210, .000005)]:
        tree = surface.node_tree
        grain = tree.nodes.new('ShaderNodeTexNoise')
        grain.inputs['Scale'].default_value = scale
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .12
        bump.inputs['Distance'].default_value = depth
        tree.links.new(grain.outputs['Fac'], bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'], tree.nodes.get('Principled BSDF').inputs['Normal'])
    palette['strap_6'] = palette['strap_12']
    for part in parts:
        key = part.name.split('.')[0]
        if key in palette:
            part.active_material = palette[key]
        elif part.active_material.name.startswith('matte_white'):
            part.active_material = cloud


def studio(center, radius):
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("Gallery")
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = (.76, .81, .92, 1)
    background.inputs["Strength"].default_value = .27

    def softbox(name, at, width, height, power, color):
        light = bpy.data.lights.new(name, type="AREA")
        light.color = color
        light.shape = "RECTANGLE"
        light.size, light.size_y = radius*width, radius*height
        light.energy = power * radius**2
        ob = bpy.data.objects.new(name, light)
        scene.collection.objects.link(ob)
        ob.location = center + radius*Vector(at)
        ob.rotation_euler = (center - ob.location).to_track_quat("-Z", "Y").to_euler()

    softbox("Key", (-3.7, -2.1, 4.3), 3.3, 4.2, 119, (1, .945, .87))
    softbox("Silk", (3, .7, 2.6), .66, 4.9, 42, (.73, .88, 1))
    softbox("Rear strip", (-.45, 4.6, 1.7), 4.6, .35, 43, (.84, .95, 1))
    softbox("Edge", (1.9, 2.15, 4.6), .84, 5.4, 11, (.73, .89, 1))
    softbox("Bounce", (-2.8, -.5, -.1), .73, 3.6, 9, (.70, .94, .96))


def displays(code, parts, font):
    mint = material("Mint light", (.14, .88, .64), light=2.5)
    white = material("Warm light", (.86, .96, 1), light=2.7)
    anchor = {ob.name.split('.')[0]: ob for ob in parts}

    def attach(ob, holder, surface):
        ob.data.materials.append(surface)
        ob.parent = anchor[holder].parent
        ob.matrix_parent_inverse = ob.parent.matrix_world.inverted()
        return ob

    def lettering(holder, word, pos, width, surface):
        bpy.ops.object.text_add(location=Vector(pos)*.001)
        obj = bpy.context.object
        obj.data.body = word
        obj.data.font = bpy.data.fonts.load(font, check_existing=True)
        obj.data.align_x = "CENTER"
        obj.data.align_y = "CENTER"
        obj.data.size = .015
        bpy.context.view_layer.update()
        obj.scale *= width*.001/obj.dimensions.x
        return attach(obj, holder, surface)

    def line(holder, points, r, surface, smooth=True):
        curve = bpy.data.curves.new("Stroke", "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = r*.001
        curve.bevel_resolution = 5
        curve.use_fill_caps = True
        segment = curve.splines.new("BEZIER")
        segment.bezier_points.add(len(points)-1)
        for knot, xyz in zip(segment.bezier_points, points):
            knot.co = Vector(xyz)*.001
            knot.handle_left_type = knot.handle_right_type = "AUTO" if smooth else "VECTOR"
        obj = bpy.data.objects.new("Mark", curve)
        bpy.context.scene.collection.objects.link(obj)
        return attach(obj, holder, surface)

    if code == "band":
        # An illuminated handset, not an actual call or working system UI.
        phone = line('lens', [(-4.8, 9.6, 57.33), (-5.1, 7.4, 57.33), (-1.8, 2.5, 57.33),
                      (2.9, -.2, 57.33), (4.7, .1, 57.33)], .93, mint)
        phone.scale.z = .16
        phone.location.z += .05733 * .84
        for x, y, angle in [(-4.7, 9, .43), (4.15, .18, 1.13)]:
            bpy.ops.mesh.primitive_cube_add(size=.002, location=Vector((x, y, 57.33))*.001)
            obj = bpy.context.object
            obj.scale = (1.55, 2.25, .08)
            obj.rotation_euler.z = angle
            bevel = obj.modifiers.new("Soft edge", 'BEVEL')
            bevel.width, bevel.segments = .00048, 6
            attach(obj, 'lens', mint)
        bars = []
        for i in range(5):
            bpy.ops.mesh.primitive_cube_add(size=.001, location=((i-2)*.00165, -.0058, .05731))
            bars.append(attach(bpy.context.object, "lens", mint))

        def animate(u):
            for i, bar in enumerate(bars):
                amp = .72 + 2.1 * math.sin(math.pi*u*5+i*1.3)**2
                bar.scale = (.79, amp, .081)
        return animate
    if code == "scale":
        lettering("glass", "163.5", (-12, -216, 38.1), 127, white)
        lettering("glass", "lb", (73, -221, 38.1), 18, mint)
    if code == "pillbox":
        lettering("display", "8:00", (0, -9, 103.68), 37, white)
        lettering("display", "AM", (0, -25, 103.68), 8, mint)
    if code == "mirror":
        bpy.ops.mesh.primitive_torus_add(major_segments=192, minor_segments=20,
            major_radius=.092, minor_radius=.0037,
            location=(0, -.111, .3300), rotation=(math.pi/2, 0, 0))
        attach(bpy.context.object, "window", white)
        # Corner guides on the sloping display.
        for sx in (-1, 1):
            for sy in (-1, 1):
                marks = [(x*sx, -22.3 + .268*y*sy, 89+y*sy) for x, y in [(17, 25), (28, 25), (28, 14)]]
                line("display", marks, 1.18, mint, False)
    return lambda u: None
