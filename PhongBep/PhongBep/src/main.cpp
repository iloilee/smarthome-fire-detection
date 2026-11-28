#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "RTClib.h"
#include <ESP32Servo.h>

#define DHTPIN 15
#define DHTTYPE DHT22
#define GAS_SENSOR_PIN 32
#define FLAME_SENSOR_PIN 33 // Cam bien lua quang hoc KY-026 (active-LOW)
#define LED_WARN_PIN 25     // Den vang Pre-Alarm
#define BUZZER_PIN 14

#define GAS_PRE_THRESHOLD 350
#define GAS_THRESHOLD 600
#define GAS_RELEASE_THRESHOLD 450
#define WINDOW_SIZE 6

RTC_DS1307 rtc;
const float TEMP_PRE_THRESHOLD = 38.0;
const float TEMP_THRESHOLD = 45.0;
const float TEMP_RELEASE_THRESHOLD = 42.0;
const float TEMP_RATE_THRESHOLD = 3.0; // +3.0 C/phut

Servo quat;
bool quatBat = false;
int servoGoc = 0;
bool servoHuong = true;
unsigned long lastServoMove = 0;
const long servoInterval = 15;

LiquidCrystal_I2C lcd(0x27, 20, 4);
unsigned long lastLCD = 0;
const long lcdInterval = 1000;

const char *ssid = "Wokwi-GUEST";
const char *password = "";
const char *mqttServer = "broker.emqx.io";
const int mqttPort = 1883;
const char *mqttTopic = "ANUBIS_IOT/PHONGBEP";
const char *mqttTopicKhach = "ANUBIS_IOT/PHONGKHACH";
const char *mqttTopicNgu = "ANUBIS_IOT/PHONGNGU";
const char *mqttEmergencyTopic = "ANUBIS_IOT/EMERGENCY";
const char *mqttID = "bep-1f031b96-28db-4600-bebe-12e4f76a223f";
String baseURL = "https://iot.anubis.id.vn/GetPhongBep.php";

const int led1 = 27;
const int led2 = 0; // Relay may lanh / tai cong suat cao

float lastTemp = NAN;
float lastHumi = NAN;
int lastGas = -1;
unsigned long lastPublishTime = 0;
const long publishInterval = 3000;

enum SafetyLevel { SAFETY_NORMAL = 0, SAFETY_PRE_ALARM = 1, SAFETY_EMERGENCY = 2 };
SafetyLevel currentLevel = SAFETY_NORMAL;
SafetyLevel lastPublishedLevel = SAFETY_NORMAL;
String safetyReason = "Moi truong on dinh";

int gasBuf[WINDOW_SIZE] = {0};
float tempBuf[WINDOW_SIZE] = {0};
unsigned long timeBuf[WINDOW_SIZE] = {0};
int sampleCount = 0;
int sampleIdx = 0;
int consecutiveHigh = 0;
bool alarmSilenced = false;

float currentGasAvg = 0;
float currentTempRate = 0;
int currentFlame = 0;

DHT dht(DHTPIN, DHTTYPE);
WiFiClient espClient;
PubSubClient mqttClient(espClient);
unsigned long lastHttpTime = 0;
const long httpInterval = 10000;

void publishEmergencyPlaybook() {
  if (!mqttClient.connected()) return;
  mqttClient.publish(mqttTopic, "BATQUATPHONGBEP");
  mqttClient.publish(mqttTopic, "TATMAYLANHPHONGBEP");
  mqttClient.publish(mqttTopicKhach, "TATMAYLANHPHONGKHACH");
  mqttClient.publish(mqttTopicNgu, "TATMAYLANHPHONGNGU");
  mqttClient.publish(mqttTopicKhach, "MOCUAPHONGKHACH");
  mqttClient.publish(mqttTopicKhach, "MOREMPHONGKHACH");
  mqttClient.publish(mqttTopicNgu, "MOREMPHONGNGU");
  mqttClient.publish(mqttEmergencyTopic, "EVACUATE");
}

void callback(char *topic, byte *message, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) { msg += (char)message[i]; }
  msg.trim();

  if (msg == "BATDENPHONGBEP") { digitalWrite(led1, HIGH); }
  else if (msg == "TATDENPHONGBEP") { digitalWrite(led1, LOW); }
  else if (msg == "BATMAYLANHPHONGBEP") { digitalWrite(led2, HIGH); }
  else if (msg == "TATMAYLANHPHONGBEP") { digitalWrite(led2, LOW); }
  else if (msg == "BATQUATPHONGBEP") { quatBat = true; }
  else if (msg == "TATQUATPHONGBEP") { quatBat = false; quat.write(90); }
  else if (msg == "TATCOIPHONGBEP" || msg == "CLEAR") {
    alarmSilenced = true;
    digitalWrite(BUZZER_PIN, LOW);
  }
}

void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  int tries = 0;
  while (WiFi.status() != WL_CONNECTED && tries < 20) {
    delay(500);
    Serial.print(".");
    tries++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected! " + WiFi.localIP().toString());
  } else {
    Serial.println("\nWiFi offline - running Offline-safe local mode!");
  }
}

void reconnectMQTT() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (!mqttClient.connected()) {
    Serial.print("Connecting to MQTT...");
    if (mqttClient.connect(mqttID)) {
      Serial.println("connected!");
      mqttClient.subscribe(mqttTopic);
      mqttClient.subscribe(mqttEmergencyTopic);
    } else {
      Serial.print("Failed, rc=");
      Serial.println(mqttClient.state());
    }
  }
}

void updateSensorFusion(float temp, int gas, int flame) {
  gasBuf[sampleIdx] = gas;
  tempBuf[sampleIdx] = temp;
  timeBuf[sampleIdx] = millis();
  sampleIdx = (sampleIdx + 1) % WINDOW_SIZE;
  if (sampleCount < WINDOW_SIZE) sampleCount++;

  long sumGas = 0;
  for (int i = 0; i < sampleCount; i++) sumGas += gasBuf[i];
  currentGasAvg = (float)sumGas / (float)sampleCount;

  if (sampleCount >= 2) {
    int oldestIdx = (sampleCount < WINDOW_SIZE) ? 0 : sampleIdx;
    unsigned long dtMs = millis() - timeBuf[oldestIdx];
    if (dtMs < 3000) dtMs = 3000;
    currentTempRate = ((temp - tempBuf[oldestIdx]) * 60000.0) / (float)dtMs;
  } else {
    currentTempRate = 0.0;
  }
  currentFlame = flame;

  if (currentGasAvg > GAS_THRESHOLD) {
    if (consecutiveHigh < 10) consecutiveHigh++;
  } else {
    consecutiveHigh = 0;
  }

  SafetyLevel prev = currentLevel;
  if (flame == 1) {
    currentLevel = SAFETY_EMERGENCY;
    safetyReason = "Phat hien tia lua quang hoc (KY-026)";
  } else if (currentGasAvg > GAS_RELEASE_THRESHOLD && temp > TEMP_THRESHOLD) {
    currentLevel = SAFETY_EMERGENCY;
    safetyReason = "Hop nhat Gas > 450 ppm + Nhiet > 45C";
  } else if (consecutiveHigh >= 3) {
    currentLevel = SAFETY_EMERGENCY;
    safetyReason = "Gas TB > 600 ppm lien tiep 3 chu ky (9s)";
  } else if (prev == SAFETY_EMERGENCY && !(flame == 0 && currentGasAvg < GAS_RELEASE_THRESHOLD && temp < TEMP_RELEASE_THRESHOLD)) {
    currentLevel = SAFETY_EMERGENCY;
    safetyReason = "Giu canh bao Hysteresis (cho Gas < 450 & Nhiet < 42C)";
  } else if (currentGasAvg > GAS_THRESHOLD) {
    currentLevel = SAFETY_PRE_ALARM;
    safetyReason = "Dang loc nhieu Gas > 600 ppm";
  } else if (currentTempRate >= TEMP_RATE_THRESHOLD) {
    currentLevel = SAFETY_PRE_ALARM;
    safetyReason = "Nhiet do tang nhanh dT/dt";
  } else if (currentGasAvg >= GAS_PRE_THRESHOLD) {
    currentLevel = SAFETY_PRE_ALARM;
    safetyReason = "Canh bao som: Gas TB 350-600 ppm";
  } else if (temp >= TEMP_PRE_THRESHOLD) {
    currentLevel = SAFETY_PRE_ALARM;
    safetyReason = "Canh bao som: Nhiet do bep >= 38C";
  } else {
    currentLevel = SAFETY_NORMAL;
    safetyReason = "Moi truong on dinh";
    alarmSilenced = false;
  }

  // Offline-safe local protection (always works even without Wi-Fi/MQTT)
  if (currentLevel == SAFETY_EMERGENCY) {
    quatBat = true;
    digitalWrite(led2, LOW); // Ngat may lanh / tai cao
    digitalWrite(LED_WARN_PIN, HIGH);
    digitalWrite(BUZZER_PIN, alarmSilenced ? LOW : HIGH);
    if (prev != SAFETY_EMERGENCY) {
      publishEmergencyPlaybook();
    }
  } else if (currentLevel == SAFETY_PRE_ALARM) {
    digitalWrite(BUZZER_PIN, LOW);
    digitalWrite(LED_WARN_PIN, (millis() / 400) % 2); // Nhay den vang
  } else {
    digitalWrite(BUZZER_PIN, LOW);
    digitalWrite(LED_WARN_PIN, LOW);
    if (prev == SAFETY_EMERGENCY && mqttClient.connected()) {
      mqttClient.publish(mqttEmergencyTopic, "CLEAR");
    }
  }
}

String levelName(SafetyLevel lv) {
  if (lv == SAFETY_EMERGENCY) return "critical";
  if (lv == SAFETY_PRE_ALARM) return "warning";
  return "normal";
}

void handleSensorAndPublish() {
  float humi = dht.readHumidity();
  float temp = dht.readTemperature();
  int raw = analogRead(GAS_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  int gas = (voltage - 0.3) * (1000.0 / (2.8 - 0.3));
  gas = constrain(gas, 0, 1000);
  int flame = (digitalRead(FLAME_SENSOR_PIN) == LOW) ? 1 : 0;

  if (isnan(temp) || isnan(humi)) {
    Serial.println("Loi cam bien!");
    lcd.clear();
    lcd.setCursor(2, 0); lcd.print("LOI CAM BIEN");
    lcd.setCursor(1, 1); lcd.print("KIEM TRA CAM BIEN");
    return;
  }

  if (millis() - lastPublishTime >= publishInterval) {
    updateSensorFusion(temp, gas, flame);
  }

  if (millis() - lastLCD >= lcdInterval) {
    lastLCD = millis();
    if (currentLevel == SAFETY_EMERGENCY) {
      lcd.setCursor(0, 1); lcd.print("!! KHAN CAP CHAY !! ");
      lcd.setCursor(0, 2); lcd.print("GasTB:" + String((int)currentGasAvg) + " T:" + String(temp, 1) + "C  ");
      lcd.setCursor(0, 3); lcd.print("QUAT:BAT | CUA:MO   ");
    } else if (currentLevel == SAFETY_PRE_ALARM) {
      lcd.setCursor(0, 1); lcd.print("! CANH BAO SOM !    ");
      lcd.setCursor(0, 2); lcd.print("GasTB:" + String((int)currentGasAvg) + " dT:" + String(currentTempRate, 1) + " ");
      lcd.setCursor(0, 3); lcd.print("-Do am:    " + String(humi, 1) + " % ");
    } else {
      lcd.setCursor(0, 1); lcd.print("-Nhiet do: " + String(temp, 1) + " C   ");
      lcd.setCursor(0, 2); lcd.print("-Do am:    " + String(humi, 1) + " %   ");
      lcd.setCursor(0, 3); lcd.print("-Khi gas:  " + String(gas) + " ppm ");
    }
  }

  if (millis() - lastPublishTime >= publishInterval) {
    lastTemp = temp;
    lastHumi = humi;
    lastGas = gas;
    lastPublishTime = millis();
    lastPublishedLevel = currentLevel;

    String payload = "{";
    payload += "\"temp\":" + String(temp, 1) + ",";
    payload += "\"humi\":" + String(humi, 1) + ",";
    payload += "\"gas\":" + String(gas) + ",";
    payload += "\"gas_avg\":" + String(currentGasAvg, 1) + ",";
    payload += "\"temp_rate\":" + String(currentTempRate, 2) + ",";
    payload += "\"flame\":" + String(currentFlame) + ",";
    payload += "\"level\":\"" + levelName(currentLevel) + "\",";
    payload += "\"reason\":\"" + safetyReason + "\"";
    payload += "}";

    if (mqttClient.connected()) {
      mqttClient.publish(mqttTopic, payload.c_str());
      Serial.println("Published: " + payload);
    }
  }

  DateTime now = rtc.now();
  lcd.setCursor(2, 0);
  lcd.print(now.hour());
  lcd.print(":");
  if (now.minute() < 10) lcd.print("0");
  lcd.print(now.minute());
  lcd.print(" Phong Bep   ");
}

void setup() {
  Serial.begin(9600);
  dht.begin();
  pinMode(led1, OUTPUT);
  pinMode(led2, OUTPUT);
  pinMode(LED_WARN_PIN, OUTPUT);
  pinMode(FLAME_SENSOR_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(LED_WARN_PIN, LOW);

  connectWiFi();
  mqttClient.setServer(mqttServer, mqttPort);
  mqttClient.setCallback(callback);

  lcd.init();
  lcd.backlight();
  lcd.setCursor(2, 1); lcd.print("....Khoi dong....");
  lcd.setCursor(2, 2); lcd.print("Sensor Fusion Ready");

  quat.attach(26);
  quat.write(90);

  if (!rtc.begin()) {
    Serial.println("Khong tim thay module RTC!");
  } else {
    if (!rtc.isrunning()) {
      rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
    }
    Serial.println("RTC OK!");
  }
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    if (!mqttClient.connected()) reconnectMQTT();
    mqttClient.loop();
  }

  if (millis() - lastHttpTime >= httpInterval) {
    float temp = dht.readTemperature();
    float humi = dht.readHumidity();
    int raw = analogRead(GAS_SENSOR_PIN);
    float voltage = raw * (3.3 / 4095.0);
    int gas = constrain((int)((voltage - 0.3) * (1000.0 / (2.8 - 0.3))), 0, 1000);
    int flame = (digitalRead(FLAME_SENSOR_PIN) == LOW) ? 1 : 0;

    if (!isnan(temp) && !isnan(humi) && WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      String url = baseURL + "?temp=" + String(temp, 1) + "&humi=" + String(humi, 1) + "&gas=" + String(gas) +
                   "&gas_avg=" + String(currentGasAvg, 1) + "&temp_rate=" + String(currentTempRate, 2) +
                   "&flame=" + String(flame);
      http.begin(url);
      int httpCode = http.GET();
      if (httpCode > 0) {
        Serial.println("HTTP Response: " + http.getString());
      } else {
        Serial.println("HTTP request failed");
      }
      http.end();
    }
    lastHttpTime = millis();
  }

  handleSensorAndPublish();

  if (quatBat && millis() - lastServoMove >= servoInterval) {
    lastServoMove = millis();
    servoGoc += servoHuong ? 3 : -3;
    if (servoGoc >= 120) servoHuong = false;
    if (servoGoc <= 60) servoHuong = true;
    quat.write(servoGoc);
  }
}
