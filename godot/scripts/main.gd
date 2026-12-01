extends Node3D

const PORT := 2456
const MAX_PLAYERS := 12
const PLAYER_SCENE := preload("res://scenes/player.tscn")

var players: Dictionary = {}
var avatars: Dictionary = {}
var avatar_data: Dictionary = {"name": "Player", "body": "Classic", "skin": "#D69A70", "shirt": "#6C54D9", "pants": "#26354B", "hat": "None"}
var menu_layer: CanvasLayer
var status_label: Label
var ip_input: LineEdit
var name_input: LineEdit
var body_select: OptionButton
var hat_select: OptionButton
var skin_picker: ColorPickerButton
var shirt_picker: ColorPickerButton
var menu_panel: PanelContainer

func _ready() -> void:
	_build_city()
	_build_menu()
	multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	multiplayer.connected_to_server.connect(_on_connected_to_server)
	multiplayer.connection_failed.connect(_on_connection_failed)

func _build_city() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	env.sky.sky_material = ProceduralSkyMaterial.new()
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.62, 0.72, 0.8)
	env.ambient_light_energy = 0.7
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	world.environment = env
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -32, 0)
	sun.light_energy = 1.4
	sun.shadow_enabled = true
	add_child(sun)
	_box(self, Vector3(500, 1, 500), Vector3(0, -0.55, 0), Color("#627B59"), "Grass")
	# City grid, roads, pavements and low-poly blocks.
	for i in range(-3, 4):
		_box(self, Vector3(18, 0.12, 450), Vector3(i * 82, 0.02, 0), Color("#30373D"), "RoadNS")
		_box(self, Vector3(450, 0.12, 18), Vector3(0, 0.03, i * 82), Color("#30373D"), "RoadEW")
		_box(self, Vector3(22, 0.2, 450), Vector3(i * 82, 0.12, 0), Color("#A69F8F"), "SidewalkNS")
		_box(self, Vector3(450, 0.2, 22), Vector3(0, 0.13, i * 82), Color("#A69F8F"), "SidewalkEW")
	for x in range(-2, 3):
		for z in range(-2, 3):
			var center := Vector3(x * 82 + 40, 0, z * 82 + 40)
			var height := 12.0 + float((abs(x * 7 + z * 11) % 5) * 5)
			var color := [Color("#8B9695"), Color("#B0A38F"), Color("#777F80"), Color("#A4A69C")][abs(x * 3 + z * 5) % 4]
			_box(self, Vector3(48, height, 48), center + Vector3(0, height * 0.5, 0), color, "Building")
			_box(self, Vector3(50, 0.7, 50), center + Vector3(0, height + 0.35, 0), Color("#59666A"), "Roof")
	# A visible spawn plaza.
	_box(self, Vector3(38, 0.25, 38), Vector3(0, 0.18, 0), Color("#8D918B"), "SpawnPlaza")

func _box(parent: Node3D, size: Vector3, pos: Vector3, color: Color, node_name: String) -> void:
	var body := StaticBody3D.new()
	body.name = node_name
	body.position = pos
	var mesh := MeshInstance3D.new()
	var box_mesh := BoxMesh.new()
	box_mesh.size = size
	mesh.mesh = box_mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.9
	mesh.material_override = material
	body.add_child(mesh)
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	collision.shape = shape
	body.add_child(collision)
	parent.add_child(body)

func _build_menu() -> void:
	menu_layer = CanvasLayer.new()
	add_child(menu_layer)
	var root := Control.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	menu_layer.add_child(root)
	var backdrop := ColorRect.new()
	backdrop.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backdrop.color = Color(0.025, 0.04, 0.055, 0.86)
	root.add_child(backdrop)
	menu_panel = PanelContainer.new()
	menu_panel.custom_minimum_size = Vector2(440, 0)
	menu_panel.set_anchors_preset(Control.PRESET_CENTER)
	menu_panel.position = Vector2(-220, -300)
	root.add_child(menu_panel)
	var style := StyleBoxFlat.new()
	style.bg_color = Color("#101A23")
	style.border_color = Color("#C8FF38")
	style.set_border_width_all(2)
	style.set_corner_radius_all(14)
	style.content_margin_left = 24
	style.content_margin_right = 24
	style.content_margin_top = 20
	style.content_margin_bottom = 20
	menu_panel.add_theme_stylebox_override("panel", style)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 10)
	menu_panel.add_child(column)
	var title := Label.new()
	title.text = "STREET REIGN"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 34)
	title.add_theme_color_override("font_color", Color("#C8FF38"))
	column.add_child(title)
	var subtitle := Label.new()
	subtitle.text = "OPEN WORLD • CREATE YOUR AVATAR • PLAY TOGETHER"
	subtitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	subtitle.add_theme_font_size_override("font_size", 11)
	column.add_child(subtitle)
	_add_label(column, "CHARACTER NAME")
	name_input = LineEdit.new()
	name_input.text = "Player"
	name_input.max_length = 16
	name_input.placeholder_text = "Your nickname"
	column.add_child(name_input)
	_add_label(column, "BODY STYLE")
	body_select = OptionButton.new()
	body_select.add_item("Classic")
	body_select.add_item("Tall")
	body_select.add_item("Mini")
	column.add_child(body_select)
	_add_label(column, "HAT / ACCESSORY")
	hat_select = OptionButton.new()
	hat_select.add_item("None")
	hat_select.add_item("Cap")
	hat_select.add_item("Crown")
	column.add_child(hat_select)
	_add_label(column, "SKIN COLOR")
	skin_picker = ColorPickerButton.new()
	skin_picker.color = Color("#D69A70")
	column.add_child(skin_picker)
	_add_label(column, "SHIRT COLOR")
	shirt_picker = ColorPickerButton.new()
	shirt_picker.color = Color("#6C54D9")
	column.add_child(shirt_picker)
	_add_label(column, "JOIN A LAN GAME")
	ip_input = LineEdit.new()
	ip_input.text = "192.168.1.10"
	ip_input.placeholder_text = "Host local IP address"
	column.add_child(ip_input)
	_add_button(column, "PLAY SOLO", _play_solo, true)
	_add_button(column, "HOST LAN GAME", _host_lan, false)
	_add_button(column, "JOIN LAN GAME", _join_lan, false)
	status_label = Label.new()
	status_label.text = "12 PLAYERS MAX • SAME WI-FI NETWORK"
	status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	column.add_child(status_label)

func _add_label(parent: VBoxContainer, text_value: String) -> void:
	var label := Label.new()
	label.text = text_value
	label.add_theme_color_override("font_color", Color("#C8FF38"))
	parent.add_child(label)

func _add_button(parent: VBoxContainer, text_value: String, callback: Callable, primary: bool) -> void:
	var button := Button.new()
	button.text = text_value
	button.custom_minimum_size.y = 42
	button.pressed.connect(callback)
	if primary:
		button.add_theme_color_override("font_color", Color("#111811"))
		var normal := StyleBoxFlat.new()
		normal.bg_color = Color("#C8FF38")
		normal.set_corner_radius_all(7)
		button.add_theme_stylebox_override("normal", normal)
	parent.add_child(button)

func _read_avatar() -> Dictionary:
	var nickname := name_input.text.strip_edges()
	if nickname.is_empty():
		nickname = "Player"
	avatar_data = {
		"name": nickname,
		"body": body_select.get_item_text(body_select.selected),
		"hat": hat_select.get_item_text(hat_select.selected),
		"skin": skin_picker.color.to_html(false),
		"shirt": shirt_picker.color.to_html(false),
		"pants": "#26354B"
	}
	return avatar_data.duplicate(true)

func _play_solo() -> void:
	_read_avatar()
	menu_panel.visible = false
	_spawn_player(1, avatar_data)

func _host_lan() -> void:
	_read_avatar()
	var peer := ENetMultiplayerPeer.new()
	var error := peer.create_server(PORT, MAX_PLAYERS)
	if error != OK:
		status_label.text = "COULD NOT HOST: " + error_string(error)
		return
	multiplayer.multiplayer_peer = peer
	menu_panel.visible = false
	_spawn_player(1, avatar_data)
	status_label.text = "LAN SERVER READY • PORT " + str(PORT)

func _join_lan() -> void:
	_read_avatar()
	var peer := ENetMultiplayerPeer.new()
	var error := peer.create_client(ip_input.text.strip_edges(), PORT)
	if error != OK:
		status_label.text = "COULD NOT CONNECT: " + error_string(error)
		return
	multiplayer.multiplayer_peer = peer
	status_label.text = "CONNECTING TO " + ip_input.text + "..."

func _on_connected_to_server() -> void:
	rpc_id(1, "request_join", avatar_data)

func _on_connection_failed() -> void:
	status_label.text = "CONNECTION FAILED • CHECK IP AND WI-FI"

@rpc("any_peer", "reliable")
func request_join(data: Dictionary) -> void:
	if not multiplayer.is_server():
		return
	var sender := multiplayer.get_remote_sender_id()
	# Send the existing lobby to the newcomer first.
	for existing_id in avatars.keys():
		rpc_id(sender, "spawn_player", int(existing_id), avatars[existing_id])
	avatars[sender] = data
	# Then announce the newcomer to everyone, including the host.
	spawn_player.rpc(sender, data)

@rpc("authority", "call_local", "reliable")
func spawn_player(peer_id: int, data: Dictionary) -> void:
	_spawn_player(peer_id, data)

func _spawn_player(peer_id: int, data: Dictionary) -> void:
	if players.has(peer_id):
		return
	var player := PLAYER_SCENE.instantiate()
	player.name = "Player_" + str(peer_id)
	player.peer_id = peer_id
	player.avatar = data
	player.position = Vector3(float((peer_id % 4) * 3 - 5), 0.2, float((peer_id / 4) * 3 - 5))
	add_child(player)
	players[peer_id] = player
	avatars[peer_id] = data

func _on_peer_disconnected(peer_id: int) -> void:
	if players.has(peer_id):
		players[peer_id].queue_free()
		players.erase(peer_id)
	avatars.erase(peer_id)
