extends CanvasLayer

func _ready() -> void:
	var label := Label.new()
	label.name = "Info"
	label.position = Vector2(24, 20)
	label.add_theme_font_size_override("font_size", 20)
	label.add_theme_color_override("font_color", Color(1,1,1))
	label.add_theme_color_override("font_shadow_color", Color(0,0,0,0.9))
	label.add_theme_constant_override("shadow_offset_x", 2)
	label.add_theme_constant_override("shadow_offset_y", 2)
	label.text = "STREET REIGN  |  WASD Moverse  |  SHIFT Correr  |  ESPACIO Saltar  |  ESC Cursor"
	add_child(label)
	var cross := Label.new()
	cross.text = "+"
	cross.position = Vector2(get_viewport().get_visible_rect().size.x * 0.5 - 5, get_viewport().get_visible_rect().size.y * 0.5 - 12)
	cross.add_theme_font_size_override("font_size", 20)
	cross.modulate = Color(1,1,1,0.65)
	add_child(cross)
