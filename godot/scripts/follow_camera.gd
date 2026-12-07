extends Camera3D

@export var sensitivity := 0.003
@export var distance := 6.5
@export var height := 1.7
@export var follow_speed := 10.0
var yaw := 0.0
var pitch := -0.18
var target: Node3D

func _ready() -> void:
	target = get_tree().get_first_node_in_group("player")
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		yaw -= event.relative.x * sensitivity
		pitch = clampf(pitch - event.relative.y * sensitivity, -0.95, 0.35)
	if event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	if event is InputEventMouseButton and event.pressed:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _physics_process(delta: float) -> void:
	if target == null:
		target = get_tree().get_first_node_in_group("player")
		if target == null: return
	target.camera_yaw = yaw
	var offset := Vector3(sin(yaw) * cos(pitch), -sin(pitch), cos(yaw) * cos(pitch)) * distance
	var desired := target.global_position + offset + Vector3.UP * height
	global_position = global_position.lerp(desired, clampf(follow_speed * delta, 0, 1))
	look_at(target.global_position + Vector3.UP * 1.25)
