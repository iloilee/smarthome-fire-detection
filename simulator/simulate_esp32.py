import argparse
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

MQTT_BROKER = "broker.emqx.io"
MQTT_PORT = 1883
TOPICS = ["ANUBIS_IOT/PHONGKHACH", "ANUBIS_IOT/PHONGNGU", "ANUBIS_IOT/PHONGBEP"]
BASE_URL = "https://iot.anubis.id.vn"
TRIGGER_GAS_FILE = os.path.join(os.path.dirname(__file__), "trigger_gas.txt")

PUBLISH_INTERVAL = 3.0
HTTP_INTERVAL = 10.0

device_states = {
    "ANUBIS_IOT/PHONGKHACH": {"den": "OFF", "maylanh": "OFF", "quat": "OFF", "rem": "CLOSE", "auto": False},
    "ANUBIS_IOT/PHONGNGU": {"den": "OFF", "maylanh": "OFF", "quat": "OFF", "rem": "CLOSE"},
    "ANUBIS_IOT/PHONGBEP": {"den": "OFF", "maylanh": "OFF", "quat": "OFF"},
}


def handle_command(topic: str, cmd: str) -> None:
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


def generate_readings():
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
    bep = {
        "temp": round(random.uniform(29.0, 34.5), 1),
        "humi": round(random.uniform(55.0, 68.0), 1),
        "gas": 750 if gas_alert else random.randint(220, 320),
    }
    return khach, ngu, bep


def push_http(khach, ngu, bep):
    endpoints = [
        (f"{BASE_URL}/GetPhongKhach.php", {"temp": khach["temp"], "humi": khach["humi"]}),
        (f"{BASE_URL}/GetPhongNgu.php", {"temp": ngu["temp"], "humi": ngu["humi"]}),
        (f"{BASE_URL}/GetPhongBep.php", {"temp": bep["temp"], "humi": bep["humi"], "gas": bep["gas"]}),
    ]
    for url, params in endpoints:
        try:
            resp = requests.get(url, params=params, timeout=5)
            if resp.status_code != 200:
                print(f"[HTTP WARN] {url} -> {resp.status_code}", flush=True)
        except Exception as exc:
            print(f"[HTTP ERR] {url} -> {exc}", flush=True)


def main():
    global BASE_URL
    parser = argparse.ArgumentParser(description="ESP32 3-room SmartHome MQTT & HTTP Simulator")
    parser.add_argument("--local", action="store_true", help="Send HTTP telemetry to http://localhost/webIOT instead of https://iot.anubis.id.vn")
    args = parser.parse_args()
    if args.local:
        BASE_URL = "http://localhost/webIOT"
    print(f"[SIM] Target HTTP API: {BASE_URL}", flush=True)

    client_id = f"sim-smarthome-{uuid.uuid4().hex[:8]}"
    if hasattr(mqtt, "CallbackAPIVersion"):
        client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id)
    else:
        client = mqtt.Client(client_id=client_id)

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
                khach, ngu, bep = generate_readings()
                if client.is_connected():
                    client.publish("ANUBIS_IOT/PHONGKHACH", json.dumps(khach))
                    client.publish("ANUBIS_IOT/PHONGNGU", json.dumps(ngu))
                    client.publish("ANUBIS_IOT/PHONGBEP", json.dumps(bep))
                    print(
                        f"[PUB] Khach={khach} | Ngu={ngu} | Bep={bep}",
                        flush=True,
                    )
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
