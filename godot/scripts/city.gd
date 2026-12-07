extends Node3D

# Compact city footprint and capped detail keep the first build usable on phones.
const BLOCK := 46.0
const ROAD := 14.0
const GRID := 5
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	rng.seed = 20261207
	_build_ground()
	for x in range(GRID):
		for z in range(GRID):
			_build_block(x, z)
	_build_street_lights()
	_build_park()

func _mat(color: Color, rough := 0.86, metal := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rough
	m.metallic = metal
	return m

func _box(parent: Node3D, pos: Vector3, size: Vector3, color: Color, collision := false) -> void:
	var mesh := MeshInstance3D.new()
	var shape := BoxMesh.new()
	shape.size = size
	mesh.mesh = shape
	mesh.material_override = _mat(color, 0.88)
	mesh.position = pos
	parent.add_child(mesh)
	if collision:
		var body := StaticBody3D.new()
		body.position = pos
		var col := CollisionShape3D.new()
		var box := BoxShape3D.new()
		box.size = size
		col.shape = box
		body.add_child(col)
		add_child(body)

func _build_ground() -> void:
	var extent := GRID * BLOCK
	_box(self, Vector3(0, -0.55, 0), Vector3(extent + 80, 1, extent + 80), Color(0.16, 0.25, 0.19), true)
	_box(self, Vector3(0, -0.03, 0), Vector3(extent, 0.12, extent), Color(0.105, 0.115, 0.13))
	for i in range(GRID + 1):
		var line := -extent * 0.5 + i * BLOCK
		_box(self, Vector3(line, 0.035, 0), Vector3(ROAD, 0.08, extent), Color(0.12, 0.13, 0.14))
		_box(self, Vector3(0, 0.035, line), Vector3(extent, 0.08, ROAD), Color(0.12, 0.13, 0.14))
		for s in range(0, int(extent / 12.0)):
			var along := -extent * 0.5 + s * 12.0 + 4.0
			_box(self, Vector3(line, 0.09, along), Vector3(0.16, 0.025, 4.0), Color(0.82, 0.81, 0.72))
			_box(self, Vector3(along, 0.09, line), Vector3(4.0, 0.025, 0.16), Color(0.82, 0.81, 0.72))

func _build_block(gx: int, gz: int) -> void:
	var extent := GRID * BLOCK
	var centre := Vector3(-extent * 0.5 + gx * BLOCK + BLOCK * 0.5, 0, -extent * 0.5 + gz * BLOCK + BLOCK * 0.5)
	var inner := BLOCK - ROAD
	_box(self, centre + Vector3(0, 0.13, 0), Vector3(inner, 0.24, inner), Color(0.34, 0.34, 0.33))
	if gx == 2 and gz == 1:
		return
	for bx in range(2):
		for bz in range(2):
			if rng.randf() < 0.18:
				_build_tree(centre + Vector3((bx - 0.5) * 13.0, 0.25, (bz - 0.5) * 13.0))
				continue
			var h := rng.randf_range(9.0, 25.0)
			var downtown := 1.0 - Vector2(gx - 2, gz - 2).length() / 4.0
			h += maxf(0, downtown) * rng.randf_range(10.0, 32.0)
			var w := rng.randf_range(10.0, 14.0)
			var d := rng.randf_range(10.0, 14.0)
			var p := centre + Vector3((bx - 0.5) * 15.0, 0.25 + h * 0.5, (bz - 0.5) * 15.0)
			var facades := [Color(0.52,0.49,0.43), Color(0.36,0.40,0.44), Color(0.58,0.52,0.43), Color(0.31,0.34,0.38), Color(0.66,0.62,0.54)]
			_box(self, p, Vector3(w, h, d), facades[rng.randi_range(0,4)], true)
			var glass := Color(0.07, 0.15, 0.22)
			# A few rows of windows, rather than thousands of individual details.
			for floor_index in range(1, mini(4, int(h / 3.2))):
				for window_index in range(2):
					_box(self, p + Vector3(-w * 0.25 + window_index * w * 0.5, -h * 0.5 + floor_index * 3.2, -d * 0.501), Vector3(1.8, 1.45, 0.05), glass)
					_box(self, p + Vector3(w * 0.501, -h * 0.5 + floor_index * 3.2, -d * 0.25 + window_index * d * 0.5), Vector3(0.05, 1.45, 1.8), glass)

func _build_tree(pos: Vector3) -> void:
	var trunk := MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.22
	cyl.bottom_radius = 0.32
	cyl.height = 2.2
	trunk.mesh = cyl
	trunk.material_override = _mat(Color(0.28, 0.18, 0.11))
	trunk.position = pos + Vector3(0, 1.1, 0)
	add_child(trunk)
	var crown := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 1.25
	sphere.height = 2.4
	crown.mesh = sphere
	crown.material_override = _mat(Color(0.13, rng.randf_range(0.27,0.39), 0.17))
	crown.position = pos + Vector3(0, 2.7, 0)
	add_child(crown)

func _build_street_lights() -> void:
	for x in range(GRID + 1):
		for z in range(GRID + 1):
			var p := Vector3(-GRID * BLOCK * 0.5 + x * BLOCK + 6.0, 0, -GRID * BLOCK * 0.5 + z * BLOCK + 6.0)
			_box(self, p + Vector3(0, 2.2, 0), Vector3(0.16, 4.4, 0.16), Color(0.10,0.11,0.13))
			_box(self, p + Vector3(0.65, 4.3, 0), Vector3(1.35, 0.12, 0.24), Color(0.93,0.78,0.48))

func _build_park() -> void:
	var p := Vector3(0, 0.27, -BLOCK)
	_box(self, p, Vector3(28, 0.18, 28), Color(0.18,0.34,0.20))
	for i in range(8):
		_build_tree(p + Vector3(rng.randf_range(-11,11), 0.2, rng.randf_range(-11,11)))
