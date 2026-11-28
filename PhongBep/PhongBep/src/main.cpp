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
#define BUZZER_PIN 14
#define GAS_THRESHOLD 600 
RTC_DS1307 rtc;
const float TEMP_THRESHOLD = 40.0;
const float HUMI_THRESHOLD = 80.0;
Servo quat;
bool quatBat = false;
int servoGoc = 0;
bool servoHuong = true; 
unsigned long lastServoMove = 0;
const long servoInterval = 15; 
LiquidCrystal_I2C lcd(0x27, 20, 4);
unsigned long lastLCD = 0;
const long lcdInterval = 1000; //update lcd mỗi 1 giây
const char *ssid = "Wokwi-GUEST";
const char *password = "";
const char *mqttServer = "broker.emqx.io";
const int mqttPort = 1883;
const char *mqttTopic = "ANUBIS_IOT/PHONGBEP";
const char *mqttID = "bep-1f031b96-28db-4600-bebe-12e4f76a223f";
// Doi sang http://localhost/webIOT/GetPhongBep.php neu chay local XAMPP
String baseURL = "https://iot.anubis.id.vn/GetPhongBep.php";
const int led1 = 27;
const int led2 = 0;
float lastTemp = NAN;
float lastHumi = NAN;
float lastGas = NAN;
unsigned long lastPublishTime = 0;
const long publishInterval = 3000; // 3 giây publish
DHT dht(DHTPIN, DHTTYPE);
WiFiClient espClient;
PubSubClient mqttClient(espClient);
unsigned long lastHttpTime = 0;
const long httpInterval = 10000;

void callback(char *topic, byte *message, unsigned int length)
{
  String msg;
  for (int i = 0; i < length; i++) {msg += (char)message[i];}
  if (msg == "BATDENPHONGBEP") {digitalWrite(led1, HIGH);}
  else if (msg == "TATDENPHONGBEP") {digitalWrite(led1, LOW);}
  else if (msg == "BATMAYLANHPHONGBEP") {digitalWrite(led2, HIGH);}
  else if (msg == "TATMAYLANHPHONGBEP") {digitalWrite(led2, LOW);}
  else if (msg == "BATQUATPHONGBEP") {quatBat = true;}
  else if (msg == "TATQUATPHONGBEP") {quatBat = false; quat.write(90);}
}
void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {delay(500); Serial.print(".");}
  Serial.println("\nWiFi connected!");
  Serial.println(WiFi.localIP());
}

void reconnectMQTT()
{
  while (!mqttClient.connected())
  {
    Serial.print("Connecting to MQTT...");
    if (mqttClient.connect(mqttID))
    {
      Serial.println("connected!");
      mqttClient.subscribe(mqttTopic);
    }
    else
    {
      Serial.print("Failed, rc=");
      Serial.print(mqttClient.state());
      Serial.println(" try again in 5 seconds.");
      delay(5000);
    }
  }
}
void handleSensorAndPublish() {
  float humi = dht.readHumidity();
  float temp = dht.readTemperature();
  int raw = analogRead(GAS_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  int gas = (voltage - 0.3) * (1000.0 / (2.8 - 0.3));
  gas = constrain(gas, 0, 1000);

  if (isnan(temp) || isnan(humi)) {
    Serial.println("Lỗi cảm biến!");
    lcd.clear();
    lcd.setCursor(2,0); lcd.print("LOI CAM BIEN");
    lcd.setCursor(1,1); lcd.print("KIEM TRA CAM BIEN");
    return;
  }
  if (millis() - lastLCD >= lcdInterval) {
    lcd.setCursor(0,1); lcd.print("-Nhiet do: " + String(temp) + " C   ");
    lcd.setCursor(0,2); lcd.print("-Do am:    " + String(humi) + " %   ");
    lcd.setCursor(0,3); lcd.print("-Khi gas:  " + String(gas) + " ppm ");
  }
  // ==== CẢNH BÁO BẰNG BUZZER ====
  if (temp > TEMP_THRESHOLD || humi > HUMI_THRESHOLD || gas > GAS_THRESHOLD) {
    digitalWrite(BUZZER_PIN, HIGH);   
    lcd.setCursor(0,1);
    lcd.print("  !!! CANH BAO !!!  ");
    lcd.setCursor(0,2);
    lcd.print("  !!! CANH BAO !!!  ");
    lcd.setCursor(0,3);
    lcd.print("  !!! CANH BAO !!!  ");
    Serial.println("!!!Cảnh báo nhiệt độ, độ ẩm, khí gas quá cao!!!.");
  } else {
    digitalWrite(BUZZER_PIN, LOW);
  }
  // Kiểm tra điều kiện publish: thay đổi dữ liệu hoặc hết interval
  if ((temp != lastTemp || humi != lastHumi || gas != lastGas) || millis() - lastPublishTime >= publishInterval) { 
    lastTemp = temp;
    lastHumi = humi;
    lastGas = gas;
    lastPublishTime = millis();
    String payload = "{";
    payload += "\"temp\":" + String(temp,1) + ",";
    payload += "\"humi\":" + String(humi,1) + ",";
    payload += "\"gas\":" + String(gas) ;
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
  if (now.minute() < 10)
  lcd.print("0");     
  lcd.print(now.minute());
  lcd.print(" Phong Bep   ");
}
void verifyPassword(String pass){
  if (WiFi.status() == WL_CONNECTED)
  {
    HTTPClient http;
    String url = baseURL + "?pass=" + pass; 
    http.begin(url);
    int httpCode = http.GET();
    if (httpCode > 0)
    {
      String response = http.getString();
      Serial.println("Phản hồi từ server: " + response);
      if (response.indexOf("OK") >= 0)
      {Serial.println("Mật khẩu đúng!");}
      else
      {Serial.println("Mật khẩu sai!");}
    }
    else
    {Serial.println("HTTP lỗi khi kiểm tra mật khẩu");} http.end();
  }
  else
  {Serial.println("Không có kết nối WiFi.");}
}
void setup()
{
  Serial.begin(9600);
  dht.begin();
  pinMode(led1, OUTPUT);
  pinMode(led2, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  connectWiFi();
  mqttClient.setServer(mqttServer, mqttPort);
  mqttClient.setCallback(callback);
  lcd.init();       
  lcd.backlight();     
  lcd.setCursor(2, 1);
  lcd.print("....Khoi dong....");
  lcd.setCursor(2, 2);
  lcd.print("....Khoi dong....");
  quat.attach(26);   
  quat.write(90);
  if (!rtc.begin()) {
  Serial.println("Không tìm thấy module RTC!");
  } else {
    if (!rtc.isrunning()) {
      Serial.println("RTC chưa chạy, thiết lập lại thời gian...");
      rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
    }
    Serial.println("RTC OK!");
  }
}

void loop()
{
  if (!mqttClient.connected()) {reconnectMQTT();} 
  mqttClient.loop();
  if (millis() - lastHttpTime >= httpInterval)
  {
    float temp = dht.readTemperature();
    float humi = dht.readHumidity();
    int raw = analogRead(GAS_SENSOR_PIN);
    float voltage = raw * (3.3 / 4095.0);
    int gas = (voltage - 0.3) * (1000.0 / (2.8 - 0.3));
    gas = constrain(gas, 0, 1000);
    if (!isnan(temp) && !isnan(humi) && WiFi.status() == WL_CONNECTED)
    {
      HTTPClient http;
      String url = baseURL + "?temp=" + String(temp) + "&humi=" + String(humi) + "&gas=" + String(gas);

      http.begin(url);
      int httpCode = http.GET();
      if (httpCode > 0)
      {String payload = http.getString(); Serial.println("HTTP Response: " + payload);}
      else 
      {Serial.println("HTTP request failed");}
      http.end();
    }
    else {Serial.println("Sensor error or WiFi disconnected");}
    lastHttpTime = millis();
  }
  handleSensorAndPublish();
  if (quatBat && millis() - lastServoMove >= servoInterval) {
    lastServoMove = millis();
    if (servoHuong) {servoGoc+=3;}
    else {servoGoc-=3;}
    if (servoGoc >= 120) servoHuong = false;
    if (servoGoc <= 60) servoHuong = true;
    quat.write(servoGoc);
  }
}
