import argparse
from collections import deque
import json
import os
import random
import sys
import time
import uuid
import requests
import paho.mqtt.client as mqtt

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

MQTT_BROKER = os.getenv("MQTT_BROKER", "broker.emqx.io").strip() or "broker.emqx.io"
MQTT_USE_TLS = os.getenv("MQTT_USE_TLS", "false").strip().lower() in ("1", "true", "yes")
MQTT_PORT = int(os.getenv("MQTT_PORT", "8883" if MQTT_USE_TLS else "1883"))
MQTT_USERNAME = os.getenv("MQTT_USERNAME", "").strip()
MQTT_PASSWORD = os.getenv("MQTT_PASSWORD", "")
MQTT_TOPIC_PREFIX = os.getenv("MQTT_TOPIC_PREFIX", "ANUBIS_IOT").strip("/") or "ANUBIS_IOT"

TOPIC_KHACH = f"{MQTT_TOPIC_PREFIX}/PHONGKHACH"
TOPIC_NGU = f"{MQTT_TOPIC_PREFIX}/PHONGNGU"
TOPIC_BEP = f"{MQTT_TOPIC_PREFIX}/PHONGBEP"
TOPIC_EMERGENCY = f"{MQTT_TOPIC_PREFIX}/EMERGENCY"
TOPICS = [TOPIC_KHACH, TOPIC_NGU, TOPIC_BEP, TOPIC_EMERGENCY]

BASE_URL = os.getenv("SMARTHOME_BASE_URL", "https://iot.anubis.id.vn").rstrip("/")
DEVICE_INGEST_TOKEN = os.getenv("DEVICE_INGEST_TOKEN", "").strip()
TRIGGER_GAS_FILE = os.path.join(os.path.dirname(__file__), "trigger_gas.txt")
TRIGGER_FLAME_FILE = os.path.join(os.path.dirname(__file__), "trigger_flame.txt")

PUBLISH_INTERVAL = 3.0
HTTP_INTERVAL = 10.0

device_states = {
    TOPIC_KHACH: {"den": "OFF", "maylanh": "OFF", "quat": "OFF", "rem": "CLOSE", "cua": "CLOSE", "auto": False},
    TOPIC_NGU: {"den": "OFF", "maylanh": "OFF", "quat": "OFF", "rem": "CLOSE"},
    TOPIC_BEP: {"den": "OFF", "maylanh": "OFF", "quat": "OFF", "buzzer": "OFF", "level": "normal"},
}

kitchen_window = deque(maxlen=6)
fusion_state = {"level": "normal", "consecutive_high": 0, "silenced": False}


def handle_command(topic: str, cmd: str) -> None:
    if topic == TOPIC_EMERGENCY:
        if cmd == "EVACUATE":
            device_states[TOPIC_BEP]["quat"] = "ON"
            device_states[TOPIC_BEP]["maylanh"] = "OFF"
            device_states[TOPIC_BEP]["buzzer"] = "ON"
            device_states[TOPIC_KHACH]["maylanh"] = "OFF"
            device_states[TOPIC_KHACH]["cua"] = "OPEN"
            device_states[TOPIC_KHACH]["rem"] = "OPEN"
            device_states[TOPIC_NGU]["maylanh"] = "OFF"
            device_states[TOPIC_NGU]["rem"] = "OPEN"
            fusion_state["silenced"] = False
            print("[EMERGENCY PLAYBOOK] Cross-room EVACUATE active!", flush=True)
        elif cmd == "CLEAR":
            device_states[TOPIC_BEP]["buzzer"] = "OFF"
            fusion_state["silenced"] = True
            print("[EMERGENCY PLAYBOOK] CLEAR received, buzzer silenced.", flush=True)
        return

    st = device_states.get(topic)
    if st is None:
        return

    if cmd.startswith("BATDEN"):
        st["den"] = "ON"
    elif cmd.startswith("TATDEN"):
        st["den"] = "OFF"
    elif cmd.startswith("BATMAYLANH"):
        st["maylanh"] = "ON"
    elif cmd.startswith("TATMAYLANH"):
        st["maylanh"] = "OFF"
    elif cmd.startswith("BATQUAT"):
        st["quat"] = "ON"
    elif cmd.startswith("TATQUAT"):
        st["quat"] = "OFF"
    elif cmd.startswith("MOREM"):
        st["rem"] = "OPEN"
    elif cmd.startswith("DONGREM"):
        st["rem"] = "CLOSE"
    elif cmd.startswith("MOCUA"):
        st["cua"] = "OPEN"
    elif cmd.startswith("DONGCUA"):
        st["cua"] = "CLOSE"
    elif cmd == "TATCOIPHONGBEP":
        st["buzzer"] = "OFF"
        fusion_state["silenced"] = True
    elif cmd == "AutoMode_ON":
        st["auto"] = True
    elif cmd == "AutoMode_OFF":
        st["auto"] = False

    print(f"[CMD] {topic} <- {cmd} | state={st}", flush=True)


def on_connect(client, userdata, flags, reason_code, properties=None):
    print(f"[MQTT] Connected to {MQTT_BROKER}:{MQTT_PORT} (rc={reason_code})", flush=True)
    for t in TOPICS:
        client.subscribe(t)
        print(f"[MQTT] Subscribed {t}", flush=True)


def on_message(client, userdata, msg):
    payload = msg.payload.decode("utf-8", errors="replace").strip()
    if payload.startswith("{"):
        return
    handle_command(msg.topic, payload)


def evaluate_fusion(temp: float, gas: int, flame: int, now: float):
    kitchen_window.append((now, temp, gas))
    gas_avg = sum(item[2] for item in kitchen_window) / len(kitchen_window)
    if len(kitchen_window) >= 2:
        dt = max(3.0, now - kitchen_window[0][0])
        temp_rate = ((temp - kitchen_window[0][1]) * 60.0) / dt
    else:
        temp_rate = 0.0

    consec = fusion_state["consecutive_high"] + 1 if gas_avg > 600 else 0
    prev_level = fusion_state["level"]

    if flame == 1:
        level, reason = "critical", "Phat hien tia lua quang hoc (KY-026)"
    elif gas_avg > 450 and temp > 45.0:
        level, reason = "critical", "Hop nhat Gas > 450 ppm + Nhiet > 45C"
    elif consec >= 3:
        level, reason = "critical", "Gas TB > 600 ppm lien tiep 3 chu ky (9s)"
    elif prev_level == "critical" and not (flame == 0 and gas_avg < 450 and temp < 42.0):
        level, reason = "critical", "Giu canh bao Hysteresis (cho Gas < 450 & Nhiet < 42C)"
    elif gas_avg > 600:
        level, reason = "warning", f"Dang loc nhieu Gas > 600 ppm ({consec}/3)"
    elif temp_rate >= 3.0:
        level, reason = "warning", f"Nhiet do tang nhanh +{temp_rate:.1f}C/phut"
    elif gas_avg >= 350:
        level, reason = "warning", f"Canh bao som: Gas TB {round(gas_avg)} ppm"
    elif temp >= 38.0:
        level, reason = "warning", f"Canh bao som: Nhiet do {temp:.1f}C"
    else:
        level, reason = "normal", "Moi truong on dinh"
        fusion_state["silenced"] = False

    fusion_state["level"] = level
    fusion_state["consecutive_high"] = min(10, consec)
    device_states[TOPIC_BEP]["level"] = level
    return round(gas_avg, 1), round(temp_rate, 2), level, reason, prev_level


def generate_readings(now: float):
    khach = {
        "temp": round(random.uniform(27.0, 31.5), 1),
        "humi": round(random.uniform(60.0, 72.0), 1),
        "pir": random.choice(["CoNguoi", "KoCo"]),
    }
    ngu = {
        "temp": round(random.uniform(25.5, 29.0), 1),
        "humi": round(random.uniform(62.0, 74.0), 1),
    }
    gas_alert = os.path.exists(TRIGGER_GAS_FILE)
    flame = 1 if os.path.exists(TRIGGER_FLAME_FILE) else 0
    bep_temp = round(random.uniform(45.5, 49.0), 1) if gas_alert else round(random.uniform(29.0, 34.5), 1)
    bep_gas = random.randint(720, 860) if gas_alert else random.randint(220, 320)

    gas_avg, temp_rate, level, reason, prev_level = evaluate_fusion(bep_temp, bep_gas, flame, now)
    bep = {
        "temp": bep_temp,
        "humi": round(random.uniform(55.0, 68.0), 1),
        "gas": bep_gas,
        "gas_avg": gas_avg,
        "temp_rate": temp_rate,
        "flame": flame,
        "level": level,
        "reason": reason,
    }
    return khach, ngu, bep, prev_level


def publish_cross_room_playbook(client):
    # Offline-safe local protection
    device_states[TOPIC_BEP]["quat"] = "ON"
    device_states[TOPIC_BEP]["maylanh"] = "OFF"
    if not fusion_state["silenced"]:
        device_states[TOPIC_BEP]["buzzer"] = "ON"

    if client.is_connected():
        cmds = [
            (TOPIC_BEP, "BATQUATPHONGBEP"),
            (TOPIC_BEP, "TATMAYLANHPHONGBEP"),
            (TOPIC_KHACH, "TATMAYLANHPHONGKHACH"),
            (TOPIC_NGU, "TATMAYLANHPHONGNGU"),
            (TOPIC_KHACH, "MOCUAPHONGKHACH"),
            (TOPIC_KHACH, "MOREMPHONGKHACH"),
            (TOPIC_NGU, "MOREMPHONGNGU"),
            (TOPIC_EMERGENCY, "EVACUATE"),
        ]
        for topic, cmd in cmds:
            client.publish(topic, cmd)


def push_http(khach, ngu, bep):
    endpoints = [
        (f"{BASE_URL}/GetPhongKhach.php", {"temp": khach["temp"], "humi": khach["humi"]}),
        (f"{BASE_URL}/GetPhongNgu.php", {"temp": ngu["temp"], "humi": ngu["humi"]}),
        (
            f"{BASE_URL}/GetPhongBep.php",
            {
                "temp": bep["temp"],
                "humi": bep["humi"],
                "gas": bep["gas"],
                "gas_avg": bep["gas_avg"],
                "temp_rate": bep["temp_rate"],
                "flame": bep["flame"],
            },
        ),
    ]
    headers = {"X-Device-Token": DEVICE_INGEST_TOKEN} if DEVICE_INGEST_TOKEN else {}
    for url, params in endpoints:
        try:
            resp = requests.get(url, params=params, headers=headers, timeout=5)
            if resp.status_code != 200:
                print(f"[HTTP WARN] {url} -> {resp.status_code} ({resp.text[:120]})", flush=True)
        except Exception as exc:
            print(f"[HTTP ERR] {url} -> {exc}", flush=True)


def main():
    global BASE_URL
    parser = argparse.ArgumentParser(description="ESP32 3-room SmartHome MQTT & HTTP Simulator (Sensor Fusion + Playbook)")
    parser.add_argument("--local", action="store_true", help="Send HTTP telemetry to http://localhost:8787 instead of https://iot.anubis.id.vn")
    parser.add_argument("--base-url", help="Override target HTTP base URL (default: env SMARTHOME_BASE_URL)")
    args = parser.parse_args()
    if args.local:
        BASE_URL = "http://localhost:8787"
    if args.base_url:
        BASE_URL = args.base_url.rstrip("/")
    print(f"[SIM] Target HTTP API: {BASE_URL} | MQTT: {MQTT_BROKER}:{MQTT_PORT} (TLS={MQTT_USE_TLS}) | Prefix: {MQTT_TOPIC_PREFIX}", flush=True)

    if MQTT_BROKER == "broker.emqx.io" and (not MQTT_USE_TLS or not MQTT_USERNAME):
        print("[SECURITY WARN] Using public broker.emqx.io without TLS/auth. Configure MQTT_BROKER, MQTT_USE_TLS=true, MQTT_USERNAME/PASSWORD and a private MQTT_TOPIC_PREFIX for production.", flush=True)
    if not DEVICE_INGEST_TOKEN:
        print("[SECURITY WARN] DEVICE_INGEST_TOKEN is not set; HTTP legacy ingest requests will be rejected (401/503).", flush=True)

    client_id = f"sim-smarthome-{uuid.uuid4().hex[:8]}"
    if hasattr(mqtt, "CallbackAPIVersion"):
        client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id)
    else:
        client = mqtt.Client(client_id=client_id)

    if MQTT_USE_TLS:
        client.tls_set()
    if MQTT_USERNAME:
        client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

    client.on_connect = on_connect
    client.on_message = on_message
    client.reconnect_delay_set(min_delay=2, max_delay=15)
    client.connect(MQTT_BROKER, MQTT_PORT, keepalive=60)
    client.loop_start()

    last_pub = 0.0
    last_http = 0.0

    try:
        while True:
            now = time.time()
            if now - last_pub >= PUBLISH_INTERVAL:
                khach, ngu, bep, prev_level = generate_readings(now)
                if bep["level"] == "critical" and prev_level != "critical":
                    publish_cross_room_playbook(client)
                elif bep["level"] == "normal" and prev_level == "critical":
                    device_states[TOPIC_BEP]["buzzer"] = "OFF"
                    if client.is_connected():
                        client.publish(TOPIC_EMERGENCY, "CLEAR")

                if client.is_connected():
                    client.publish(TOPIC_KHACH, json.dumps(khach))
                    client.publish(TOPIC_NGU, json.dumps(ngu))
                    client.publish(TOPIC_BEP, json.dumps(bep))
                    print(f"[PUB] Khach={khach} | Ngu={ngu} | Bep={bep}", flush=True)
                last_pub = now

                if now - last_http >= HTTP_INTERVAL:
                    push_http(khach, ngu, bep)
                    print(f"[HTTP] Saved sensor snapshots to {BASE_URL}", flush=True)
                    last_http = now

            time.sleep(0.5)
    except KeyboardInterrupt:
        print("[SIM] Stopping simulator...", flush=True)
    finally:
        client.loop_stop()
        client.disconnect()


if __name__ == "__main__":
    main()
