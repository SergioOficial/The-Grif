extends CharacterBody3D

const SPEED := 6.0
const RUN_SPEED := 10.0
const JUMP_VELOCITY := 5.2
const GRAVITY := 18.0

var peer_id := 1
var avatar: Dictionary = {}
var is_local := false
var remote_target := Vector3.ZERO
var remote_yaw := 0.0
var camera_pivot: Node3D
var visual: Node3D
var name_label: Label3D
var sync_timer := 0.0

func _ready() -> void:
	is_local = peer_id == multiplayer.get_unique_id()
	remote_target = global_position
	_build_avatar()
	if is_local:
		_build_camera()
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _material(hex_color: String) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = Color.from_string(hex_color, Color.WHITE)
	material.roughness = 0.78
	return material

func _part(parent: Node3D, size: Vector3, pos: Vector3, material: Material, part_name: String) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = size
	var instance := MeshInstance3D.new()
	instance.name = part_name
	instance.mesh = mesh
	instance.material_override = material
	instance.position = pos
	parent.add_child(instance)
	return instance

func _build_avatar() -> void:
	visual = Node3D.new()
	visual.name = "BlockyAvatar"
	add_child(visual)
	var skin := _material(str(avatar.get("skin", "#D69A70")))
	var shirt := _material(str(avatar.get("shirt", "#6C54D9")))
	var pants := _material(str(avatar.get("pants", "#26354B")))
	var dark := _material("#20242C")
	var body_type := str(avatar.get("body", "Classic"))
	var scale_y := 1.0 if body_type == "Classic" else (1.12 if body_type == "Tall" else 0.86)
	visual.scale.y = scale_y
	_part(visual, Vector3(0.92, 1.05, 0.48), Vector3(0, 1.65, 0), shirt, "Torso")
	_part(visual, Vector3(0.72, 0.72, 0.7), Vector3(0, 2.55, 0), skin, "Head")
	_part(visual, Vector3(0.36, 0.9, 0.42), Vector3(-0.65, 1.68, 0), shirt, "LeftArm")
	_part(visual, Vector3(0.36, 0.9, 0.42), Vector3(0.65, 1.68, 0), shirt, "RightArm")
	_part(visual, Vector3(0.4, 0.9, 0.44), Vector3(-0.24, 0.68, 0), pants, "LeftLeg")
	_part(visual, Vector3(0.4, 0.9, 0.44), Vector3(0.24, 0.68, 0), pants, "RightLeg")
	_part(visual, Vector3(0.44, 0.16, 0.5), Vector3(-0.24, 0.17, 0.06), dark, "LeftShoe")
	_part(visual, Vector3(0.44, 0.16, 0.5), Vector3(0.24, 0.17, 0.06), dark, "RightShoe")
	var hat := str(avatar.get("hat", "None"))
	if hat != "None":
		var hat_mat := _material("#252A35" if hat == "Cap" else "#C8FF38")
		_part(visual, Vector3(0.82, 0.16, 0.82), Vector3(0, 2.98, 0), hat_mat, "Hat")
		if hat == "Cap":
			_part(visual, Vector3(0.6, 0.08, 0.38), Vector3(0, 2.91, -0.42), hat_mat, "CapBrim")
	name_label = Label3D.new()
	name_label.text = str(avatar.get("name", "Player"))
	name_label.position.y = 3.45
	name_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	name_label.font_size = 30
	name_label.outline_size = 6
	visual.add_child(name_label)
	var collision := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.48
	capsule.height = 2.8
	collision.shape = capsule
	collision.position.y = 1.42
	add_child(collision)

func _build_camera() -> void:
	camera_pivot = Node3D.new()
	camera_pivot.position = Vector3(0, 2.4, 0)
	add_child(camera_pivot)
	var spring := SpringArm3D.new()
	spring.spring_length = 5.2
	spring.margin = 0.25
	camera_pivot.add_child(spring)
	var camera := Camera3D.new()
	camera.current = true
	camera.fov = 72
	spring.add_child(camera)

func _unhandled_input(event: InputEvent) -> void:
	if not is_local:
		return
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		camera_pivot.rotation.y -= event.relative.x * 0.003
		camera_pivot.rotation.x = clamp(camera_pivot.rotation.x - event.relative.y * 0.003, -0.65, 0.45)
	if event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

func _physics_process(delta: float) -> void:
	if is_local:
		_local_movement(delta)
	else:
		global_position = global_position.lerp(remote_target, min(delta * 12.0, 1.0))
		rotation.y = lerp_angle(rotation.y, remote_yaw, min(delta * 12.0, 1.0))

func _local_movement(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= GRAVITY * delta
	else:
		if Input.is_action_just_pressed("jump"):
			velocity.y = JUMP_VELOCITY
	var input_dir := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := (camera_pivot.global_transform.basis * Vector3(input_dir.x, 0, input_dir.y)).normalized()
	direction.y = 0
	var speed := RUN_SPEED if Input.is_action_pressed("run") else SPEED
	if direction.length() > 0.05:
		velocity.x = direction.x * speed
		velocity.z = direction.z * speed
		visual.rotation.y = lerp_angle(visual.rotation.y, atan2(direction.x, direction.z), delta * 10.0)
	else:
		velocity.x = move_toward(velocity.x, 0, speed * delta * 5.0)
		velocity.z = move_toward(velocity.z, 0, speed * delta * 5.0)
	move_and_slide()
	sync_timer += delta
	if sync_timer >= 0.05 and multiplayer.multiplayer_peer != null:
		sync_timer = 0.0
		rpc_unreliable("receive_transform", global_position, rotation.y, visual.rotation.y)

@rpc("any_peer", "unreliable")
func receive_transform(pos: Vector3, root_yaw: float, visual_yaw: float) -> void:
	if multiplayer.get_remote_sender_id() != peer_id:
		return
	if is_local:
		return
	remote_target = pos
	remote_yaw = root_yaw
	visual.rotation.y = visual_yaw
