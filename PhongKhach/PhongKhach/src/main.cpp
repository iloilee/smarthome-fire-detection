#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <PubSubClient.h>
#include <Keypad.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ESP32Servo.h>
#include "RTClib.h"
#define PIR_PIN 13  
#define DHTPIN 23
#define DHTTYPE DHT22
#define BUZZER_PIN 14
#define LDR_PIN 34   
#define DOOR_PIN 12
#define DOOR_OPEN 120
#define DOOR_CLOSE 0
#define REM_OPEN 120 
#define REM_CLOSE 60 
RTC_DS1307 rtc;
const float TEMP_THRESHOLD = 45.0;
const float HUMI_THRESHOLD = 80.0;
Servo quat;
Servo rem;
Servo cua;
bool emergencyEvac = false;
bool quatBat = false;
int servoGoc = 0;
bool servoHuong = true; 
unsigned long lastServoMove = 0;
const long servoInterval = 15; 
LiquidCrystal_I2C lcd(0x27, 20, 4);
unsigned long lastLCD = 0;
const long lcdInterval = 1000; // update lcd mỗi 1 giây
const char *ssid = "Wokwi-GUEST";
const char *password = "";
const char *mqttServer = "broker.emqx.io";
const int mqttPort = 1883;
const char *mqttTopic = "ANUBIS_IOT/PHONGKHACH";
const char *mqttEmergencyTopic = "ANUBIS_IOT/EMERGENCY";
const char *mqttID = "c232a507-0ec9-4d91-bafb-c2349a91488e";
// Doi sang http://localhost/webIOT/GetPhongKhach.php neu chay local XAMPP
String baseURL = "https://iot.anubis.id.vn/GetPhongKhach.php";
const int led1 = 27;
const int led2 = 0;
float lastTemp = NAN;
float lastHumi = NAN;
String lastPir = "";
unsigned long lastPublishTime = 0;
const long publishInterval = 3000; // 3 giây publish
bool AutoMode = false; 
DHT dht(DHTPIN, DHTTYPE);
WiFiClient espClient;
PubSubClient mqttClient(espClient);
unsigned long lastHttpTime = 0;
const long httpInterval = 10000;
// ========== Keypad setup ==========
#define row_num 4
#define col_num 4
char keys[row_num][col_num] = {
{'1', '2', '3', 'A'},
{'4', '5', '6', 'B'},
{'7', '8', '9', 'C'},
{'*', '0', '#', 'D'}};
byte row_pins[row_num] = {19, 18, 5, 17};
byte col_pins[col_num] = {16, 4, 2, 15};
Keypad mykeypad = Keypad(makeKeymap(keys), row_pins, col_pins, row_num, col_num);
String inputPassword = "";

void callback(char *topic, byte *message, unsigned int length) {
  String msg;
  for (int i = 0; i < length; i++) {msg += (char)message[i];}
  if (msg == "BATDENPHONGKHACH") {digitalWrite(led1, HIGH);}
  else if (msg == "TATDENPHONGKHACH") {digitalWrite(led1, LOW);}
  else if (msg == "BATMAYLANHPHONGKHACH") {digitalWrite(led2, HIGH);}
  else if (msg == "TATMAYLANHPHONGKHACH") {digitalWrite(led2, LOW);}
  else if (msg == "BATQUATPHONGKHACH") {quatBat = true;}
  else if (msg == "TATQUATPHONGKHACH") {quatBat = false; quat.write(90);}
  else if (msg == "MOREMPHONGKHACH") { rem.write(REM_OPEN);}
  else if (msg == "DONGREMPHONGKHACH") {rem.write(REM_CLOSE);}
  else if (msg == "MOCUAPHONGKHACH") { cua.write(DOOR_OPEN); }
  else if (msg == "DONGCUAPHONGKHACH") { cua.write(DOOR_CLOSE); }
  else if (msg == "EVACUATE") {
    emergencyEvac = true;
    cua.write(DOOR_OPEN);
    rem.write(REM_OPEN);
    digitalWrite(led2, LOW);
    digitalWrite(BUZZER_PIN, HIGH);
  } else if (msg == "CLEAR") {
    emergencyEvac = false;
    digitalWrite(BUZZER_PIN, LOW);
  }
  if(msg == "AutoMode_ON") {AutoMode = true;}
  else if(msg == "AutoMode_OFF") {AutoMode = false;}
}
void connectWiFi(){
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {delay(500); Serial.print(".");}
  Serial.println("\nWiFi connected!");
  Serial.println(WiFi.localIP());
}
void reconnectMQTT(){
  while (!mqttClient.connected())
  {
    Serial.print("Connecting to MQTT...");
    if (mqttClient.connect(mqttID))
    {
      Serial.println("connected!");
      mqttClient.subscribe(mqttTopic);
      mqttClient.subscribe(mqttEmergencyTopic);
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
  String pirStatus = (digitalRead(PIR_PIN) == HIGH) ? "CoNguoi" : "KoCo";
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
    lcd.setCursor(0,3); lcd.print("-Chuyen dong: " + pirStatus + "   ");
  }
  // ==== CẢNH BÁO BẰNG BUZZER (Khong bao dong gia theo do am) ====
  if (emergencyEvac || temp > TEMP_THRESHOLD) {
    digitalWrite(BUZZER_PIN, HIGH);   
    lcd.setCursor(0,1);
    lcd.print("!! SO TAN KHAN !!   ");
    lcd.setCursor(0,2);
    lcd.print("CUA: MO | REM: MO   ");
    lcd.setCursor(0,3);
    lcd.print("MAYLANH: TAT        ");
    Serial.println("!!! CANH BAO KHAN CAP / SO TAN !!!");
  } else {
    digitalWrite(BUZZER_PIN, LOW);
  }
  // Kiểm tra điều kiện publish: thay đổi dữ liệu hoặc hết interval
  if ((temp != lastTemp || humi != lastHumi || pirStatus != lastPir) || millis() - lastPublishTime >= publishInterval) { 
    lastTemp = temp;
    lastHumi = humi;
    lastPir = pirStatus;
    lastPublishTime = millis();
    String payload = "{";
    payload += "\"temp\":" + String(temp,1) + ",";
    payload += "\"humi\":" + String(humi,1) + ",";
    payload += "\"pir\":\"" + pirStatus + "\"";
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
  lcd.print(" Phong Khach   ");
}
void handleLDR() {
  int ldrValue = analogRead(LDR_PIN);  //LDR (0-4095)
  if (ldrValue < 2000) {rem.write(REM_CLOSE);} else {rem.write(REM_OPEN);}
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
      Serial.println("Phan hoi tu server: " + response);
      if (response.indexOf("OK") >= 0)
      {Serial.println("Mat khau dung!");}
      else
      {Serial.println("Mat khau sai!");}
    }
    else
    {Serial.println("HTTP loi khi kiem tra mat khau");} http.end();
  }
  else
  {Serial.println("Khong co ket noi Wifi.");}
}
void setup(){
  Serial.begin(9600);
  dht.begin();
  pinMode(led1, OUTPUT);
  pinMode(led2, OUTPUT);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  pinMode(LDR_PIN, INPUT);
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
  rem.attach(25);       
  rem.write(REM_CLOSE); 
  cua.attach(DOOR_PIN);
  cua.write(DOOR_CLOSE);
  if (!rtc.begin()) {
  Serial.println("Khong tim thay module RTC!");
  } else {
    if (!rtc.isrunning()) {
      Serial.println("RTC chua chay, thiet lap lai thoi gian!");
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
    if (!isnan(temp) && !isnan(humi) && WiFi.status() == WL_CONNECTED)
    {
      HTTPClient http;
      String url = baseURL + "?temp=" + String(temp) + "&humi=" + String(humi); 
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
  char key = mykeypad.getKey();
  if (key)
  {
    if (key == '#')
    {
      if (inputPassword.length() > 0)
      {
        Serial.println("Gui mat khau:" + inputPassword);
        verifyPassword(inputPassword);
      }
      else
      {Serial.println("Chua nhap mat khau");} inputPassword = "";
    }
    else if (key == '*') 
    {
      inputPassword = "";
      Serial.println("Da xoa mat khau");
    }
    else 
    {
      inputPassword += key;
      Serial.println("Nhập:" + inputPassword);
    }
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
  if (AutoMode) {
    handleLDR();
    DateTime now = rtc.now();
    int hour = now.hour();
    if (hour >= 17 && digitalRead(led1) == LOW) {
      digitalWrite(led1, HIGH);
      Serial.println("AutoMode: Sau 17h, bật đèn phòng khách.");
    }
    if (digitalRead(PIR_PIN) == HIGH)
    {
      digitalWrite(led1, HIGH);
      Serial.println("AutoMode: Phát hiện chuyển động, bật đèn phòng khách.");
    }
    else {
      if (hour < 17) {
        digitalWrite(led1, LOW);
      }
    }
  }
}