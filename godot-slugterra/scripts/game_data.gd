extends Node

const SAVE_PATH := "user://slugterra_save.cfg"
var outfit := {"name":"Explorador","skin":"#F4C542","shirt":"#2876B9","pants":"#243D65","face":0,"hair":0}
var inventory := {"Fuego":2,"Agua":1,"Energía":0,"Cristal":0,"Mineral":0,"Comida":2}
var equipped_slug := "Fuego"
var story_stage := 0
var captured_slugs: Array[String] = []
var health := 100

var quests := [
    "Habla con el guardián del bosque",
    "Captura tu primera babosa",
    "Reúne 3 cristales luminosos",
    "Llega al río subterráneo",
    "Derrota a la babosa salvaje"
]
var quest_progress := 0

func _ready() -> void:
    load_game()

func current_quest() -> String:
    if story_stage >= quests.size():
        return "Explora libremente el bosque"
    return quests[story_stage]

func add_item(item: String, amount: int = 1) -> void:
    inventory[item] = int(inventory.get(item, 0)) + amount
    save_game()

func consume_item(item: String, amount: int = 1) -> bool:
    if int(inventory.get(item, 0)) < amount:
        return false
    inventory[item] = int(inventory[item]) - amount
    save_game()
    return true

func capture_slug(kind: String) -> void:
    if not captured_slugs.has(kind):
        captured_slugs.append(kind)
    add_item(kind, 1)
    if story_stage == 1:
        complete_quest()

func complete_quest() -> void:
    story_stage = mini(story_stage + 1, quests.size())
    quest_progress = 0
    save_game()

func save_game() -> void:
    var cfg := ConfigFile.new()
    cfg.set_value("player", "outfit", outfit)
    cfg.set_value("player", "inventory", inventory)
    cfg.set_value("player", "equipped_slug", equipped_slug)
    cfg.set_value("player", "story_stage", story_stage)
    cfg.set_value("player", "captured_slugs", captured_slugs)
    cfg.set_value("player", "health", health)
    cfg.save(SAVE_PATH)

func load_game() -> void:
    var cfg := ConfigFile.new()
    if cfg.load(SAVE_PATH) != OK:
        return
    outfit = cfg.get_value("player", "outfit", outfit)
    inventory = cfg.get_value("player", "inventory", inventory)
    equipped_slug = cfg.get_value("player", "equipped_slug", equipped_slug)
    story_stage = int(cfg.get_value("player", "story_stage", 0))
    captured_slugs.assign(cfg.get_value("player", "captured_slugs", []))
    health = int(cfg.get_value("player", "health", 100))
