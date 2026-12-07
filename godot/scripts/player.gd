extends CharacterBody3D

@export var walk_speed := 5.0
@export var run_speed := 9.0
@export var jump_velocity := 6.0
@export var acceleration := 18.0
@export var turn_speed := 12.0

var camera_yaw := 0.0
var _gravity := 18.0
var _visual: Node3D

func _ready() -> void:
	add_to_group("player")
	_build_character()

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= _gravity * delta
	elif Input.is_action_just_pressed("ui_accept") or Input.is_key_pressed(KEY_SPACE):
		velocity.y = jump_velocity
	var input := Vector2.ZERO
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP): input.y -= 1.0
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN): input.y += 1.0
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT): input.x -= 1.0
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT): input.x += 1.0
	input = input.limit_length()
	var forward := Vector3(-sin(camera_yaw), 0, -cos(camera_yaw))
	var right := Vector3(cos(camera_yaw), 0, -sin(camera_yaw))
	var direction := (right * input.x + forward * -input.y).normalized()
	var speed := run_speed if Input.is_key_pressed(KEY_SHIFT) else walk_speed
	velocity.x = move_toward(velocity.x, direction.x * speed, acceleration * delta)
	velocity.z = move_toward(velocity.z, direction.z * speed, acceleration * delta)
	if direction.length_squared() > 0.01:
		rotation.y = lerp_angle(rotation.y, atan2(direction.x, direction.z), turn_speed * delta)
	move_and_slide()
	if global_position.y < -20.0:
		global_position = Vector3(0, 2, 12)
		velocity = Vector3.ZERO

func _build_character() -> void:
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.38
	capsule.height = 1.8
	var collision := CollisionShape3D.new()
	collision.shape = capsule
	collision.position.y = 0.9
	add_child(collision)
	_visual = Node3D.new()
	_visual.name = "CharacterVisual"
	add_child(_visual)
	_add_part("Torso", Vector3(0, 1.05, 0), Vector3(0.72, 0.82, 0.38), Color(0.16, 0.24, 0.42))
	_add_part("Head", Vector3(0, 1.72, 0), Vector3(0.42, 0.46, 0.42), Color(0.72, 0.49, 0.34), true)
	_add_part("LeftArm", Vector3(-0.48, 1.05, 0), Vector3(0.22, 0.78, 0.24), Color(0.72, 0.49, 0.34))
	_add_part("RightArm", Vector3(0.48, 1.05, 0), Vector3(0.22, 0.78, 0.24), Color(0.72, 0.49, 0.34))
	_add_part("LeftLeg", Vector3(-0.19, 0.43, 0), Vector3(0.27, 0.72, 0.30), Color(0.10, 0.12, 0.16))
	_add_part("RightLeg", Vector3(0.19, 0.43, 0), Vector3(0.27, 0.72, 0.30), Color(0.10, 0.12, 0.16))

func _add_part(part_name: String, at: Vector3, dimensions: Vector3, tint: Color, round := false) -> void:
	var mesh := MeshInstance3D.new()
	mesh.name = part_name
	if round:
		var shape := SphereMesh.new()
		shape.radius = dimensions.x * 0.5
		shape.height = dimensions.y
		mesh.mesh = shape
	else:
		var shape := BoxMesh.new()
		shape.size = dimensions
		mesh.mesh = shape
	var mat := StandardMaterial3D.new()
	mat.albedo_color = tint
	mat.roughness = 0.82
	mesh.material_override = mat
	mesh.position = at
	_visual.add_child(mesh)
