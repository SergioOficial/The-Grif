extends Node3D

const CityBuilder = preload("res://scripts/city.gd")
const PlayerScript = preload("res://scripts/player.gd")
const CameraScript = preload("res://scripts/follow_camera.gd")
const HUDScript = preload("res://scripts/hud.gd")

func _ready() -> void:
	_build_environment()
	var city := Node3D.new()
	city.name = "City"
	city.set_script(CityBuilder)
	add_child(city)
	var player := CharacterBody3D.new()
	player.name = "Player"
	player.set_script(PlayerScript)
	player.position = Vector3(0, 1.0, 12)
	add_child(player)
	var camera := Camera3D.new()
	camera.name = "FollowCamera"
	camera.position = Vector3(0, 4, 7)
	camera.current = true
	camera.fov = 72.0
	camera.far = 900.0
	camera.set_script(CameraScript)
	add_child(camera)
	var hud := CanvasLayer.new()
	hud.name = "HUD"
	hud.set_script(HUDScript)
	add_child(hud)

func _build_environment() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color(0.12, 0.28, 0.48)
	sky_mat.sky_horizon_color = Color(0.66, 0.76, 0.82)
	sky.sky_material = sky_mat
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.72, 0.78, 0.86)
	env.ambient_light_energy = 0.8
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.fog_enabled = true
	env.fog_light_color = Color(0.62, 0.72, 0.80)
	env.fog_density = 0.0008
	world.environment = env
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -32, 0)
	sun.light_color = Color(1.0, 0.91, 0.78)
	sun.light_energy = 1.25
	sun.shadow_enabled = true
	add_child(sun)
